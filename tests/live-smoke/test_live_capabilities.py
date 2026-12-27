# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Truthful capability smoke check (marks BLOCKED accurately when external creds absent)."""

from backend.app.config import get_settings


def test_live_capability_matrix_never_claims_unconfigured_integrations():
    readiness = get_settings().feature_readiness()
    assert "neon_postgres" in readiness
    assert "upstash_redis" in readiness
    assert "sarvam_voice_outbound" in readiness
    if not readiness["neon_postgres"]["configured"]:
        assert readiness["neon_postgres"]["status"].startswith("BLOCKED")
    if not readiness["upstash_redis"]["configured"]:
        assert readiness["upstash_redis"]["status"].startswith("BLOCKED")

