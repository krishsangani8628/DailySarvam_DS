# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Optional Managed Agents adapter — strictly gated by ENABLE_MANAGED_AGENTS; Neon remains truth."""

from typing import Any

from ...core.errors import BlockedIntegrationError
from .client import SarvamClient


class SarvamManagedAgentsAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def run_delegated_task(self, *, agent_id: str, prompt: str) -> dict[str, Any]:
        if not self.client.settings.ENABLE_MANAGED_AGENTS:
            raise BlockedIntegrationError("sarvam_managed_agents", "ENABLE_MANAGED_AGENTS is false")
        url = f"{self.client.api_base}/managed-agents/v1/agents/{agent_id}/sessions"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={"input": prompt},
            timeout_s=25.0,
        )

