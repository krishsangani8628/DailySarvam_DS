# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""DailySarvam — vendor screening (Python serverless function on Vercel).

POST /api/vendor_search
  Authorization: Bearer <supabase JWT>       (required, verified against Supabase Auth)
  Body: {"request": {...}, "vendors": [...]}
  Returns: {"candidates": [{vendor_id, rank, score, gate_status, gate_reasons, status}]}

Same rules as js/service-engine.js (hard gates + soft ranking, docs/architecture/docs/04).
Stdlib only — no requirements.txt needed. The browser falls back to the JS version
when this function is not deployed.
"""

import json
import math
import os
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler

MAX_BODY = 1_000_000  # 1 MB
MAX_VENDORS = 200

RANK_WEIGHTS = {
    "reputation": 0.20,
    "experience": 0.15,
    "price": 0.20,
    "arrival": 0.20,
    "clarity": 0.15,
    "responsiveness": 0.10,
}


def clamp01(x):
    return max(0.0, min(1.0, x))


def hard_gates(vendor, request):
    """Deterministic gates. An unknown mandatory value never passes."""
    reasons = []
    types = vendor.get("service_types") or []
    if request.get("service_type") not in types:
        reasons.append("SERVICE_MISMATCH")
    if vendor.get("suppressed"):
        reasons.append("SUPPRESSED")
    distance = vendor.get("distance_km")
    if distance is None or float(distance) > float(request.get("radius_km", 10)):
        reasons.append("OUT_OF_RADIUS")
    if float(vendor.get("experience_years") or 0) < float(request.get("min_experience_years") or 0):
        reasons.append("EXPERIENCE_BELOW_MIN")
    return (len(reasons) == 0, reasons)


def score_vendor(vendor, request):
    rating = 0.0 if vendor.get("rating") is None else clamp01((float(vendor["rating"]) - 3) / 2)
    reviews_raw = vendor.get("review_count")
    reviews = 0.0 if reviews_raw is None else clamp01(math.log10(float(reviews_raw) + 1) / 2)
    reputation = (rating + reviews) / 2

    min_exp = float(request.get("min_experience_years") or 0)
    experience = clamp01((float(vendor.get("experience_years") or 0) - min_exp) / 10)

    radius = max(1.0, float(request.get("radius_km") or 10))
    arrival = clamp01(1 - (float(vendor.get("distance_km") or 0) / radius))

    score = (
        RANK_WEIGHTS["reputation"] * reputation
        + RANK_WEIGHTS["experience"] * experience
        + (RANK_WEIGHTS["arrival"] + RANK_WEIGHTS["responsiveness"]) * arrival
        + RANK_WEIGHTS["price"] * 0.5
        + RANK_WEIGHTS["clarity"] * 0.5
    )
    return round(score * 100) / 100


def screen_candidates(request, vendors):
    rows = []
    for vendor in vendors[:MAX_VENDORS]:
        ok, reasons = hard_gates(vendor, request)
        rows.append({
            "vendor_id": vendor.get("id"),
            "gate_status": "PASS" if ok else "FAIL",
            "gate_reasons": reasons,
            "score": score_vendor(vendor, request) if ok else 0,
            "status": "QUEUED" if ok else "SKIPPED",
        })
    rows.sort(key=lambda r: (-r["score"], str(r["vendor_id"])))
    for i, row in enumerate(rows, start=1):
        row["rank"] = i
    return rows


def verify_user(token):
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_ANON_KEY")
    if not url or not key or not token:
        return False
    req = urllib.request.Request(
        url.rstrip("/") + "/auth/v1/user",
        headers={"apikey": key, "Authorization": "Bearer " + token},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as res:
            return res.status == 200
    except Exception:
        return False


class handler(BaseHTTPRequestHandler):
    def _send(self, status, body):
        payload = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        self._send(200, {"ok": True, "service": "vendor_search", "method": "POST"})

    def do_POST(self):
        auth = self.headers.get("Authorization", "")
        token = auth[7:].strip() if auth.startswith("Bearer ") else ""
        if not token:
            return self._send(401, {"error": "UNAUTHENTICATED"})

        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return self._send(413, {"error": "PAYLOAD_TOO_LARGE"})

        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return self._send(400, {"error": "BAD_JSON"})

        request = body.get("request") or {}
        vendors = body.get("vendors") or []
        if not isinstance(request, dict) or not isinstance(vendors, list) or not vendors:
            return self._send(400, {"error": "BAD_REQUEST"})

        if not verify_user(token):
            return self._send(401, {"error": "UNAUTHENTICATED"})

        try:
            return self._send(200, {"candidates": screen_candidates(request, vendors)})
        except Exception:
            return self._send(400, {"error": "BAD_REQUEST"})
