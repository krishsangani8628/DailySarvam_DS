# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 4 verification: vendor discovery, sequential calling lock, booking gates, Playwright adapter."""

import threading
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer


async def _headers(app_client):
    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    return {"Authorization": f"Bearer {gs.json()['access_token']}"}


async def test_vendor_discovery_sequential_call_invariant_and_booking_flow(app_client):
    h = await _headers(app_client)

    # Blocked without live search provider unless include_synthetic_demo=True
    blocked = await app_client.post(
        "/api/v1/services/discover",
        json={"service_category": "plumbing", "problem_symptoms": "Leak", "coarse_location": "Satellite"},
        headers=h,
    )
    assert blocked.status_code == 503

    disc = await app_client.post(
        "/api/v1/services/discover",
        json={
            "service_category": "plumbing",
            "problem_symptoms": "Pipe leaking",
            "min_experience_years": 5,
            "search_radius_km": 10,
            "coarse_location": "Satellite, Ahmedabad",
            "include_synthetic_demo": True,
        },
        headers=h,
    )
    assert disc.status_code == 200
    sr_id = disc.json()["service_request_id"]
    cands = disc.json()["candidates"]
    # Candidate with 2 years experience must fail deterministic gate
    shah = next(c for c in cands if "Shah" in c["business_name"])
    assert shah["gate_status"] == "FAIL" and "EXPERIENCE_BELOW_MIN" in shah["gate_reasons"]

    # Outbound call blocked without explicit approval
    no_ok = await app_client.post(f"/api/v1/services/{sr_id}/start-next-call", json={"approved": False}, headers=h)
    assert no_ok.status_code == 409

    # Approved call starts first eligible vendor
    call1 = await app_client.post(f"/api/v1/services/{sr_id}/start-next-call", json={"approved": True}, headers=h)
    assert call1.status_code == 200 and call1.json()["status"] == "QUEUED"

    # Parallel second call in same request/workspace MUST fail
    call2 = await app_client.post(f"/api/v1/services/{sr_id}/start-next-call", json={"approved": True}, headers=h)
    assert call2.status_code == 409 and "ACTIVE_CALL_IN_PROGRESS" in call2.text

    # Booking preview -> unapproved execute fails -> approved execute returns confirmed ref
    t0 = datetime.now(timezone.utc) + timedelta(days=1)
    prev = await app_client.post(
        "/api/v1/bookings/preview",
        json={
            "option_id": "sbx_plumbing_1",
            "provider_name": "Shree Ganesh Plumbing (DEMO_ONLY)",
            "request": {
                "category": "plumbing",
                "coarse_location": "Satellite",
                "window": {"start": t0.isoformat(), "end": (t0 + timedelta(hours=2)).isoformat()},
            },
        },
        headers=h,
    )
    assert prev.status_code == 200
    bk_id = prev.json()["booking_id"]

    denied_bk = await app_client.post(f"/api/v1/bookings/{bk_id}/execute", json={"approved": False}, headers=h)
    assert denied_bk.status_code == 409

    ok_bk = await app_client.post(f"/api/v1/bookings/{bk_id}/execute", json={"approved": True}, headers=h)
    assert ok_bk.status_code == 200 and ok_bk.json()["status"] == "CONFIRMED"
    assert ok_bk.json()["provider_booking_ref"].startswith("SBXBK_")


async def test_playwright_adapter_executes_against_local_portal_and_halts_on_captcha(app_client):
    h = await _headers(app_client)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_args):
            return
        def do_GET(self):
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            if "/captcha" in self.path:
                self.wfile.write(b"<html><body><h1>Verify you are human</h1><div class='g-recaptcha'></div></body></html>")
            else:
                self.wfile.write(
                    b"<html><body><form method='post' action='/submit'>"
                    b"<input name='issue' id='issue' />"
                    b"<button type='submit'>Submit</button></form></body></html>"
                )
        def do_POST(self):
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            self.wfile.write(b"<html><body><div data-ticket-ref>TKT-2026-881</div></body></html>")

    srv = HTTPServer(("127.0.0.1", 0), Handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    try:
        # 1. Valid local portal run -> verified ticket ref
        plan = await app_client.post(
            "/api/v1/web-actions/plan",
            json={"target_url": f"http://127.0.0.1:{port}/form", "form_data": {"#issue": "Internet down"}},
            headers=h,
        )
        run_id = plan.json()["run_id"]
        await app_client.post(f"/api/v1/web-actions/{run_id}/approve", json={"approved": True}, headers=h)
        exec_res = await app_client.post(f"/api/v1/web-actions/{run_id}/execute", headers=h)
        assert exec_res.status_code == 200
        assert exec_res.json()["status"] == "VERIFIED"
        assert exec_res.json()["confirmation_ref"] == "TKT-2026-881"

        # 2. CAPTCHA-gated portal -> halted cleanly without bypassing
        cap_plan = await app_client.post(
            "/api/v1/web-actions/plan",
            json={"target_url": f"http://127.0.0.1:{port}/captcha", "form_data": {"#issue": "x"}},
            headers=h,
        )
        cap_id = cap_plan.json()["run_id"]
        await app_client.post(f"/api/v1/web-actions/{cap_id}/approve", json={"approved": True}, headers=h)
        cap_res = await app_client.post(f"/api/v1/web-actions/{cap_id}/execute", headers=h)
        assert cap_res.json()["status"] == "BLOCKED_HANDOFF"
        assert cap_res.json()["blocked_reason"] == "OTP_OR_CAPTCHA_GATE_DETECTED"
    finally:
        srv.shutdown()
        srv.server_close()
