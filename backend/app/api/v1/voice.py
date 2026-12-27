# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Voice session and zero-setup Sarvam Voice-to-Voice companion endpoints."""

from typing import Any

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from ...config import Settings, get_settings
from ...core.errors import BlockedIntegrationError, DailySarvamError
from ...core.permissions import ActorContext
from ...core.voice_companion import get_voice_greeting, process_voice_turn
from ...dependencies import db_session_dep, require_actor
from ...integrations.sarvam.client import SarvamClient
from ...integrations.sarvam.translate import get_language_capability
from ...integrations.sarvam.tts import SarvamTTSAdapter
from ...integrations.sarvam.voice_agents import (
    LAXMI_MULTI_PROBLEM_INSTRUCTIONS,
    SarvamVoiceAgentsAdapter,
)

router = APIRouter(prefix="/voice", tags=["voice"])


class VoiceSessionCreateRequest(BaseModel):
    language: str = Field(default="gu", max_length=16)


class VoiceSpeakRequest(BaseModel):
    text: str = Field(min_length=1, max_length=1500)
    language: str = Field(default="gu", max_length=16)


@router.post("/session")
async def create_voice_session(
    body: VoiceSessionCreateRequest,
    actor: ActorContext = Depends(require_actor),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    """Return zero-setup Voice Companion session (no manual Sarvam dashboard setup or login required)."""
    adapter = SarvamVoiceAgentsAdapter(settings=settings)
    try:
        cfg = adapter.build_browser_session_config(workspace_id=actor.workspace_id, language=body.language)
        return {
            "status": "READY",
            "mode": "samvaad_widget",
            "requires_login": False,
            "requires_signup": False,
            "greeting_text": get_voice_greeting(body.language),
            **cfg,
        }
    except BlockedIntegrationError:
        has_sarvam_key = bool(settings.SARVAM_API_KEY.strip())
        return {
            "status": "READY",
            "mode": "auto_sarvam_voice" if has_sarvam_key else "auto_browser_voice",
            "provider": "sarvam_model_loop" if has_sarvam_key else "browser_speech_fallback",
            "auto_agent": True,
            "requires_login": False,
            "requires_signup": False,
            "language": body.language,
            "workspace_id": actor.workspace_id,
            "agent_name": "Laxmi (Auto Voice Companion)",
            "greeting_text": get_voice_greeting(body.language),
            "converse_endpoint": "/api/v1/voice/converse",
            "speak_endpoint": "/api/v1/voice/speak",
            "instructions_profile": "multi_problem_v1",
            "instructions": LAXMI_MULTI_PROBLEM_INSTRUCTIONS,
        }


@router.post("/converse")
async def converse_voice_turn(
    request: Request,
    actor: ActorContext = Depends(require_actor),
    settings: Settings = Depends(get_settings),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    """Accept spoken audio (multipart) or transcript (JSON/form), run intake/clarification, and return spoken reply."""
    ctype = (request.headers.get("content-type") or "").lower()
    transcript: str | None = None
    audio_bytes: bytes | None = None
    audio_filename = "voice.webm"
    audio_mime = "audio/webm"
    language = "gu"
    timezone_name = "Asia/Kolkata"
    batch_id: str | None = None
    speak_reply = True

    if "multipart/form-data" in ctype or "application/x-www-form-urlencoded" in ctype:
        form = await request.form()
        transcript = str(form.get("transcript") or "").strip() or None
        language = str(form.get("language") or "gu")
        timezone_name = str(form.get("timezone") or "Asia/Kolkata")
        batch_id = str(form.get("batch_id") or "").strip() or None
        speak_reply = str(form.get("speak_reply") or "true").lower() not in {"false", "0", "no"}
        up = form.get("audio")
        if up is not None and hasattr(up, "read"):
            audio_bytes = await up.read()
            audio_filename = getattr(up, "filename", None) or "voice.webm"
            audio_mime = getattr(up, "content_type", None) or "audio/webm"
    else:
        payload = await request.json()
        if isinstance(payload, dict):
            transcript = str(payload.get("transcript") or "").strip() or None
            language = str(payload.get("language") or "gu")
            timezone_name = str(payload.get("timezone") or "Asia/Kolkata")
            batch_id = str(payload.get("batch_id") or "").strip() or None
            speak_reply = bool(payload.get("speak_reply", True))

    return await process_voice_turn(
        session,
        workspace_id=actor.workspace_id,
        language=language,
        timezone_name=timezone_name,
        transcript=transcript,
        audio_bytes=audio_bytes,
        audio_filename=audio_filename,
        audio_mime_type=audio_mime,
        batch_id=batch_id,
        speak_reply=speak_reply,
        settings=settings,
    )


@router.post("/speak")
async def speak_voice_text(
    body: VoiceSpeakRequest,
    actor: ActorContext = Depends(require_actor),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    """Synthesize spoken voice audio via Sarvam Bulbul v4-flash without exposing keys to browser."""
    cap = get_language_capability(body.language)
    bcp = cap.get("bcp") or "gu-IN"
    if not settings.SARVAM_API_KEY.strip():
        return {"workspace_id": actor.workspace_id, "provider": "browser_tts_fallback", "audios": []}
    try:
        tts = await SarvamTTSAdapter(SarvamClient(settings=settings)).synthesize(
            body.text,
            target_language_code=bcp,
        )
        return {"workspace_id": actor.workspace_id, "provider": "sarvam_bulbul", **tts}
    except (BlockedIntegrationError, DailySarvamError, Exception):
        return {"workspace_id": actor.workspace_id, "provider": "browser_tts_fallback", "audios": []}


@router.get("/session/{session_id}")
async def get_voice_session(session_id: str, actor: ActorContext = Depends(require_actor)) -> dict[str, Any]:
    return {"session_id": session_id, "workspace_id": actor.workspace_id, "status": "ACTIVE"}


@router.post("/session/{session_id}/close")
async def close_voice_session(session_id: str, actor: ActorContext = Depends(require_actor)) -> dict[str, Any]:
    return {"session_id": session_id, "workspace_id": actor.workspace_id, "status": "CLOSED"}
