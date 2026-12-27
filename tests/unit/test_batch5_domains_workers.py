# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 5 verification: complaints, medical unit/provenance safety, family/business/finance, workers."""

from datetime import datetime, timedelta, timezone

from backend.app.db.models.service import CallAttempt, ServiceRequest, Vendor, VendorCandidate
from backend.app.db.session import db_manager
from backend.app.workers.call_worker import process_queued_call_attempt
from backend.app.workers.domain_workers import process_due_followups
from backend.app.workers.outbox_worker import drain_pending_outbox


async def _headers(app_client):
    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    return {"Authorization": f"Bearer {gs.json()['access_token']}"}, gs.json()["workspace_id"]


async def test_complaint_workflow_requires_declaration_approval(app_client):
    h, _ = await _headers(app_client)
    c = await app_client.post(
        "/api/v1/complaints",
        json={"jurisdiction": "isp_support", "subject": "Fiber internet down 3 days", "description": "No connectivity since Friday."},
        headers=h,
    )
    cid = c.json()["complaint_id"]
    await app_client.post(f"/api/v1/complaints/{cid}/prepare", headers=h)

    no_sub = await app_client.post(f"/api/v1/complaints/{cid}/submit", headers=h)
    assert no_sub.status_code == 409

    await app_client.post(f"/api/v1/complaints/{cid}/approve", json={"declaration_approved": True}, headers=h)
    ok_sub = await app_client.post(f"/api/v1/complaints/{cid}/submit", headers=h)
    assert ok_sub.status_code == 200 and ok_sub.json()["reference"].startswith("CMP_DRAFT")


async def test_medical_comparison_flags_incompatible_units_and_never_diagnoses(app_client):
    h, _ = await _headers(app_client)
    d1 = (await app_client.post("/api/v1/documents/upload", json={"filename": "lab_jan.pdf", "is_sensitive_medical": True}, headers=h)).json()["document_id"]
    d2 = (await app_client.post("/api/v1/documents/upload", json={"filename": "lab_dec.pdf", "is_sensitive_medical": True}, headers=h)).json()["document_id"]

    r1 = await app_client.post(
        "/api/v1/medical/reports",
        json={
            "document_id": d1,
            "report_date": "2026-01-10",
            "observations": [
                {"page_number": 1, "raw_label": "HbA1c", "observed_date": "2026-01-10", "numeric_value": 6.8, "raw_value": "6.8", "unit": "%"},
                {"page_number": 2, "raw_label": "Calcium", "observed_date": "2026-01-10", "numeric_value": 9.2, "raw_value": "9.2", "unit": "mg/dL"},
            ],
        },
        headers=h,
    )
    r2 = await app_client.post(
        "/api/v1/medical/reports",
        json={
            "document_id": d2,
            "report_date": "2026-12-10",
            "observations": [
                {"page_number": 1, "raw_label": "HbA1c", "observed_date": "2026-12-10", "numeric_value": 6.2, "raw_value": "6.2", "unit": "%"},
                {"page_number": 2, "raw_label": "Calcium", "observed_date": "2026-12-10", "numeric_value": 2.3, "raw_value": "2.3", "unit": "mmol/L"},
            ],
        },
        headers=h,
    )
    comp = await app_client.post(
        "/api/v1/medical/reports/compare",
        json={"report_ids": [r1.json()["report_id"], r2.json()["report_id"]]},
        headers=h,
    )
    assert comp.status_code == 200
    body = comp.json()
    assert len(body["comparisons"]) == 1 and body["comparisons"][0]["test_code"] == "HBA1C"
    assert body["comparisons"][0]["delta"] == -0.6
    assert len(body["incompatible_flags"]) == 1 and body["incompatible_flags"][0]["test_code"] == "CALCIUM"
    assert "does not provide a medical diagnosis" in body["disclaimer"].lower()


async def test_family_business_finance_savings_evidence_and_workers(app_client):
    h, ws_id = await _headers(app_client)
    t = await app_client.post("/api/v1/family/tasks", json={"title": "School fee receipt", "assigned_member": "Mother"}, headers=h)
    assert t.status_code == 201

    sup = (await app_client.post("/api/v1/business/suppliers", json={"name": "Patel Traders"}, headers=h)).json()["supplier_id"]
    rfq = (await app_client.post("/api/v1/business/rfq", json={"title": "Copper pipes 10m"}, headers=h)).json()["rfq_id"]
    sq = (await app_client.post("/api/v1/business/quotes", json={"rfq_id": rfq, "supplier_id": sup, "total_paise": 250000}, headers=h)).json()["quote_id"]
    po = (await app_client.post("/api/v1/business/orders/prepare", json={"supplier_quote_id": sq, "total_paise": 250000}, headers=h)).json()["order_id"]
    assert (await app_client.post(f"/api/v1/business/orders/{po}/approve", json={"approved": False}, headers=h)).status_code == 409
    assert (await app_client.post(f"/api/v1/business/orders/{po}/approve", json={"approved": True}, headers=h)).json()["status"] == "APPROVED"

    # Expense alone != saving; saving needs baseline + actual + evidence_ref
    await app_client.post("/api/v1/finance/expenses", json={"title": "Milk", "category": "groceries", "amount_paise": 6000}, headers=h)
    sg_no_ev = await app_client.post("/api/v1/finance/budgets", json={"title": "No evidence", "target_paise": 50000, "baseline_paise": 20000, "actual_paid_paise": 15000}, headers=h)
    assert sg_no_ev.json()["verified_saved_paise"] == 0
    sg_ev = await app_client.post("/api/v1/finance/budgets", json={"title": "Plumber negotiated", "target_paise": 50000, "baseline_paise": 250000, "actual_paid_paise": 180000, "evidence_ref": "quote:q1"}, headers=h)
    assert sg_ev.json()["verified_saved_paise"] == 70000

    # Commitment creates follow-up that persists and executes in worker
    past_due = datetime.now(timezone.utc) - timedelta(hours=1)
    await app_client.post("/api/v1/commitments", json={"what": "Vendor arrival check", "promised_by": "Ganesh Plumbing", "owner": "guest", "due_at": past_due.isoformat()}, headers=h)

    assert db_manager.session_factory is not None
    async with db_manager.session_factory() as session:
        due_res = await process_due_followups(session)
        assert len(due_res) == 1 and due_res[0]["status"] == "EXECUTED"
        await drain_pending_outbox(session)

        # Call worker cleanly marks BLOCKED when outbound flag/phone is missing
        v = Vendor(business_name="Test V", is_test=True)
        session.add(v)
        await session.flush()
        sr = ServiceRequest(workspace_id=ws_id, service_category="plumbing", problem_symptoms="Leak")
        session.add(sr)
        await session.flush()
        c = VendorCandidate(workspace_id=ws_id, service_request_id=sr.id, vendor_id=v.id)
        session.add(c)
        await session.flush()
        ca = CallAttempt(workspace_id=ws_id, service_request_id=sr.id, candidate_id=c.id, idempotency_key="w1", status="QUEUED")
        session.add(ca)
        await session.commit()
        cw_res = await process_queued_call_attempt(session, attempt_id=ca.id)
        assert cw_res["status"] == "BLOCKED"

