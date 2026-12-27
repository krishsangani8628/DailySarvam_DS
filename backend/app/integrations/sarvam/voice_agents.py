# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Voice Agents (Samvaad) website session/widget config and API tool contracts."""

from typing import Any

from ...config import Settings, get_settings
from ...core.errors import BlockedIntegrationError

LAXMI_MULTI_PROBLEM_INSTRUCTIONS = (
    "You may receive one problem or many problems in one message. Listen to the complete description "
    "without forcing the user to split it. Acknowledge that you will organise the issues. Use the backend "
    "to create or update one intake batch with separate work items. Preserve each problem's location, "
    "people, time, budget, urgency and source. Do not assume different problems share the same address, "
    "budget, vendor, cause or appointment time. Check memory for current user-approved information, but "
    "do not treat memory as new permission. Ask one important missing question at a time. Start work on "
    "independent ready items while other items await clarification. For vendor calls, call one vendor at "
    "a time per service item and follow all backend hard gates. Never say a job is booked, submitted or "
    "completed without verified evidence. If the user adds or corrects something later, update the existing "
    "batch without restarting or repeating completed actions."
)


class SarvamVoiceAgentsAdapter:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def build_browser_session_config(self, *, workspace_id: str, language: str = "gu") -> dict[str, Any]:
        """Return safe non-secret widget config; workspace API keys never reach browser."""
        cfg_id = self.settings.SARVAM_VOICE_SESSION_CONFIG_ID.strip()
        app_id = self.settings.effective_voice_app_id.strip()
        if not cfg_id and not app_id:
            raise BlockedIntegrationError(
                "sarvam_voice_agents",
                "SARVAM_VOICE_SESSION_CONFIG_ID / SARVAM_VOICE_AGENT_APP_ID not configured",
            )
        return {
            "provider": "sarvam_voice_agents",
            "app_id": app_id,
            "session_config_id": cfg_id,
            "language": language,
            "workspace_id": workspace_id,
            "agent_name": "Laxmi",
            "instructions_profile": "multi_problem_v1",
            "api_tools_base": f"{self.settings.PUBLIC_BASE_URL.rstrip('/')}/api/v1/voice-tools",
        }

