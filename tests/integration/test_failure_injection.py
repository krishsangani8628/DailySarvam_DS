# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 7 failure-injection & resilience tests (Section 16.4 & Section 24.14)."""

import asyncio

from backend.app.config import Settings
from backend.app.core.errors import BlockedIntegrationError
from backend.app.core.idempotency import claim_idempotency_key
from backend.app.db.session import db_manager
from backend.app.integrations.sarvam.client import SarvamClient


async def test_failure_injection_concurrent_claim_missing_sarvam_and_expired_token(app_client):
    # 1. Expired / tampered guest session rejected cleanly
    bad = await app_client.get("/api/v1/guest/sessions/current", headers={"Authorization": "Bearer tampered.token"})
    assert bad.status_code == 401

    # 2. Missing SARVAM_API_KEY triggers BlockedIntegrationError without crashing app
    client = SarvamClient(settings=Settings(_env_file=None, SARVAM_API_KEY=""))
    try:
        client.model_headers()
        assert False, "Expected BlockedIntegrationError"
    except BlockedIntegrationError as exc:
        assert exc.code == "INTEGRATION_BLOCKED"

    # 3. Scenario 16: concurrent idempotency claim allows only one winner
    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "en"})
    ws_id = gs.json()["workspace_id"]
    assert db_manager.session_factory is not None

    async def try_claim():
        async with db_manager.session_factory() as s:
            try:
                is_new, _ = await claim_idempotency_key(
                    s, workspace_id=ws_id, action_type="dispatch", key="item_1", request_hash="h1"
                )
                await s.commit()
                return is_new
            except Exception:
                await s.rollback()
                return False

    r1, r2 = await asyncio.gather(try_claim(), try_claim())
    assert [r1, r2].count(True) == 1

