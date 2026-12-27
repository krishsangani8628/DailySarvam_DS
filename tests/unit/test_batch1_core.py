# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 1 verification: config, vault, guest sessions, risk policy, DB invariants, Alembic, health."""

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from backend.app.config import Settings
from backend.app.core.errors import ApprovalRequiredError, ConflictError, PermissionDeniedError
from backend.app.core.logging import sanitize_log_data
from backend.app.core.permissions import ActorContext, assert_workspace_access
from backend.app.core.risk_policy import RiskClass, enforce_risk_gate
from backend.app.core.security import SecretVault, sign_guest_session, verify_guest_session
from backend.app.core.state_machine import assert_service_transition
from backend.app.db.models import CallAttempt, ServiceRequest, Vendor, VendorCandidate, Workspace
from backend.app.db.session import db_manager


def test_settings_feature_readiness_handles_missing_optional_creds():
    s = Settings(_env_file=None, DATABASE_URL="", UPSTASH_REDIS_REST_URL="", SARVAM_API_KEY="")
    r = s.feature_readiness()
    assert r["neon_postgres"]["configured"] is False
    assert r["upstash_redis"]["configured"] is False
    assert r["sarvam_models"]["configured"] is False
    assert r["real_payments"]["status"] == "DISABLED_POLICY"


def test_secret_vault_encrypt_decrypt_roundtrip():
    vault = SecretVault("test-master-key-32-chars-minimum")
    ct = vault.encrypt_json({"flat": "402-B", "gate_code": "8819"})
    assert "402-B" not in ct
    assert vault.decrypt_json(ct) == {"flat": "402-B", "gate_code": "8819"}


def test_log_sanitization_scrubs_secrets_and_phones():
    scrubbed = sanitize_log_data({
        "authorization": "Bearer abc",
        "exact_address": "12 MG Road",
        "msg": "Call vendor +91 9876543210 asap",
    })
    assert scrubbed["authorization"] == "[REDACTED]"
    assert scrubbed["exact_address"] == "[REDACTED]"
    assert "9876543210" not in scrubbed["msg"]


def test_policy_gates_enforce_explicit_approvals_for_r2_to_r4():
    assert enforce_risk_gate(action_type="public_search", approved=False) == RiskClass.R0
    with pytest.raises(ApprovalRequiredError):
        enforce_risk_gate(action_type="create_booking", approved=False)
    with pytest.raises(ApprovalRequiredError):
        enforce_risk_gate(action_type="disclose_exact_address", approved=True, approval_scope="general", required_scope="location:loc1:booking:b1")
    assert enforce_risk_gate(action_type="disclose_exact_address", approved=True, approval_scope="location:loc1:booking:b1", required_scope="location:loc1:booking:b1") == RiskClass.R4


def test_workspace_isolation_and_state_machine():
    actor = ActorContext(actor_id="guest:1", workspace_id="ws-a", is_guest=True)
    with pytest.raises(PermissionDeniedError):
        assert_workspace_access(actor, "ws-b")
    assert_service_transition("DRAFT", "READY")
    with pytest.raises(ConflictError):
        assert_service_transition("BOOKED", "CALLING")


def test_guest_session_sign_and_verify():
    tok, _ = sign_guest_session(session_id="gs1", workspace_id="ws1", signing_secret="s3cr3t", ttl_hours=1)
    claims = verify_guest_session(tok, "s3cr3t")
    assert claims is not None
    assert claims["sid"] == "gs1"
    assert claims["wid"] == "ws1"
    assert verify_guest_session(tok, "wrong") is None


def test_alembic_initial_migration_runs_cleanly(tmp_path):
    db_path = tmp_path / "alembic_test.db"
    cfg = Config("alembic.ini")
    cfg.set_main_option("sqlalchemy.url", f"sqlite:///{db_path.as_posix()}")
    command.upgrade(cfg, "head")
    assert db_path.exists() and db_path.stat().st_size > 0


async def test_health_guest_session_and_conversation_flow(app_client):
    live = await app_client.get("/health/live")
    assert live.status_code == 200
    assert live.json()["status"] == "alive"

    ready = await app_client.get("/health/ready")
    assert ready.status_code == 200
    assert ready.json()["features"]["neon_postgres"]["connected"] is True

    pub = await app_client.get("/api/v1/config/public")
    assert pub.status_code == 200
    assert pub.json()["themes"] == ["celestial"]

    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    assert gs.status_code == 201
    token = gs.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    me = await app_client.get("/api/v1/guest/sessions/current", headers=headers)
    assert me.status_code == 200
    assert me.json()["workspace_id"] == gs.json()["workspace_id"]

    conv = await app_client.post("/api/v1/conversations", json={"primary_language": "gu"}, headers=headers)
    assert conv.status_code == 201
    cid = conv.json()["id"]

    msg = await app_client.post(f"/api/v1/conversations/{cid}/messages", json={"original_text": "પાઇપ લીક છે"}, headers=headers)
    assert msg.status_code == 201

    rev = await app_client.delete("/api/v1/guest/sessions/current", headers=headers)
    assert rev.status_code == 200
    denied = await app_client.get("/api/v1/guest/sessions/current", headers=headers)
    assert denied.status_code == 401


async def test_db_enforces_single_active_call_per_workspace_and_request(app_client):
    assert db_manager.session_factory is not None
    async with db_manager.session_factory() as session:
        ws = Workspace(kind="PERSONAL", name="Test WS", is_guest=True)
        v1 = Vendor(business_name="V1", is_test=True)
        v2 = Vendor(business_name="V2", is_test=True)
        session.add_all([ws, v1, v2])
        await session.flush()
        sr = ServiceRequest(workspace_id=ws.id, service_category="plumbing", problem_symptoms="Leak")
        session.add(sr)
        await session.flush()
        c1 = VendorCandidate(workspace_id=ws.id, service_request_id=sr.id, vendor_id=v1.id, rank_order=1)
        c2 = VendorCandidate(workspace_id=ws.id, service_request_id=sr.id, vendor_id=v2.id, rank_order=2)
        session.add_all([c1, c2])
        await session.flush()

        a1 = CallAttempt(workspace_id=ws.id, service_request_id=sr.id, candidate_id=c1.id, idempotency_key="k1", status="RINGING")
        session.add(a1)
        await session.commit()
        a1_id = a1.id
        sr_id = sr.id
        ws_id = ws.id
        c2_id = c2.id

        # Second active call in same request/workspace must fail at DB constraint level
        a2 = CallAttempt(workspace_id=ws_id, service_request_id=sr_id, candidate_id=c2_id, idempotency_key="k2", status="QUEUED")
        session.add(a2)
        with pytest.raises(IntegrityError):
            await session.commit()
        await session.rollback()

        # Once a1 becomes COMPLETED, a2 succeeds
        row = (await session.execute(select(CallAttempt).where(CallAttempt.id == a1_id))).scalar_one()
        row.status = "COMPLETED"
        await session.commit()
        session.add(CallAttempt(workspace_id=ws_id, service_request_id=sr_id, candidate_id=c2_id, idempotency_key="k3", status="QUEUED"))
        await session.commit()
