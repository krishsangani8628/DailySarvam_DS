# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Instant Outbound API adapter (Section 5.1.B) — worker-only, never browser-called."""

from typing import Any

from ...core.errors import BlockedIntegrationError
from .client import SarvamClient


class SarvamOutboundCallsAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    def build_outbound_url(self) -> str:
        s = self.client.settings
        org_id = s.effective_sarvam_org_id.strip()
        ws_id = s.effective_sarvam_workspace_id.strip()
        if not org_id or not ws_id:
            raise BlockedIntegrationError("sarvam_voice_outbound", "SARVAM_ORG_ID / SARVAM_WORKSPACE_ID not configured")
        return f"{self.client.voice_base}/outbounds/v1/orgs/{org_id}/workspaces/{ws_id}/outbounds"

    async def initiate_outbound_call(
        self,
        *,
        user_phone_number: str,
        call_attempt_id: str,
        context_variables: dict[str, Any],
    ) -> dict[str, Any]:
        s = self.client.settings
        if not s.ENABLE_LIVE_OUTBOUND_CALLS:
            raise BlockedIntegrationError("sarvam_voice_outbound", "ENABLE_LIVE_OUTBOUND_CALLS is false")
        if not all([
            s.effective_voice_app_id.strip(),
            s.effective_connection_id.strip(),
            s.effective_agent_phone.strip(),
        ]):
            raise BlockedIntegrationError("sarvam_voice_outbound", "Voice agent app_id, connection_id, or agent_phone_number missing")

        url = self.build_outbound_url()
        webhook_url = f"{s.PUBLIC_BASE_URL.rstrip('/')}/api/v1/webhooks/sarvam/voice"
        payload = {
            "app_config": {
                "app_id": s.effective_voice_app_id,
                "app_version": s.effective_voice_app_version or "1",
                "connection_config": {"connection_id": s.effective_connection_id},
                "agent_phone_number": s.effective_agent_phone,
            },
            "user_config": {
                "user_phone_number": user_phone_number,
                "custom_variables": {**context_variables, "call_attempt_id": call_attempt_id},
            },
            "webhook_config": {"webhook_url": webhook_url},
        }
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.voice_headers(),
            json_body=payload,
            timeout_s=20.0,
            idempotent_read=False,
        )

