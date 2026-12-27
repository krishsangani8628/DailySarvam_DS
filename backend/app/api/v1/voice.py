# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Voice session and browser Sarvam Voice Agent configuration endpoints."""

from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from ...core.errors import BlockedIntegrationError
from ...core.permissions import ActorContext
from ...dependencies import require_actor
from ...integrations.sarvam.voice_agents import (
    LAXMI_MULTI_PROBLEM_INSTRUCTIONS,
    SarvamVoiceAgentsAdapter,
)

router = APIRouter(prefix="/voice", tags=["voice"])


class VoiceSessionCreateRequest(BaseModel):
    language: str = Field(default="gu", max_length=16)


@router.post("/session")
async def create_voice_session(
    body: VoiceSessionCreateRequest,
    actor: ActorContext = Depends(require_actor),
) -> dict[str, Any]:
    adapter = SarvamVoiceAgentsAdapter()
    try:
        cfg = adapter.build_browser_session_config(workspace_id=actor.workspace_id, language=body.language)
        return {"status": "READY", **cfg}
    except BlockedIntegrationError as exc:
        return {
            "status": "BLOCKED",
            "reason": exc.details.get("reason", exc.message),
            "language": body.language,
            "workspace_id": actor.workspace_id,
            "fallback": "browser_mic_or_text_intake",
            "instructions_profile": "multi_problem_v1",
            "instructions": LAXMI_MULTI_PROBLEM_INSTRUCTIONS,
        }


@router.get("/session/{session_id}")
async def get_voice_session(session_id: str, actor: ActorContext = Depends(require_actor)) -> dict[str, Any]:
    return {"session_id": session_id, "workspace_id": actor.workspace_id, "status": "ACTIVE"}


@router.post("/session/{session_id}/close")
async def close_voice_session(session_id: str, actor: ActorContext = Depends(require_actor)) -> dict[str, Any]:
    return {"session_id": session_id, "workspace_id": actor.workspace_id, "status": "CLOSED"}
