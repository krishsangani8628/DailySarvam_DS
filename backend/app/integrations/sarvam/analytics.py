# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Analytics API adapter for post-call transcripts, recordings, and traces."""

from typing import Any

from ...core.errors import BlockedIntegrationError
from .client import SarvamClient


class SarvamAnalyticsAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def get_interaction(self, interaction_id: str) -> dict[str, Any]:
        s = self.client.settings
        org_id = s.effective_sarvam_org_id.strip()
        ws_id = s.effective_sarvam_workspace_id.strip()
        if not org_id or not ws_id:
            raise BlockedIntegrationError("sarvam_analytics", "SARVAM_ORG_ID / SARVAM_WORKSPACE_ID not configured")
        url = f"{self.client.voice_base}/analytics/v1/orgs/{org_id}/workspaces/{ws_id}/interactions/{interaction_id}"
        return await self.client.request_json(
            "GET",
            url,
            headers=self.client.voice_headers(),
            timeout_s=20.0,
            idempotent_read=True,
        )

