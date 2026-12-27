# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Public config, guest sessions, and conversation endpoints."""

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...config import Settings, get_settings
from ...core.permissions import ActorContext, assert_workspace_access
from ...core.security import hash_token, sign_guest_session
from ...db.models.conversation import Conversation, ConversationMessage
from ...db.models.identity import GuestSession, Workspace
from ...dependencies import db_session_dep, get_signing_secret, require_actor

router = APIRouter(tags=["sessions"])


class GuestSessionCreateRequest(BaseModel):
    preferred_language: str = Field(default="gu", max_length=16)
    workspace_kind: str = Field(default="PERSONAL", pattern="^(PERSONAL|FAMILY|BUSINESS|ORGANISATION)$")
    workspace_name: str = Field(default="My Workspace", max_length=120)


class ConversationCreateRequest(BaseModel):
    channel: str = Field(default="web_voice", max_length=32)
    primary_language: str = Field(default="gu", max_length=16)


class ConversationMessageCreateRequest(BaseModel):
    role: str = Field(default="user", pattern="^(user|assistant|system)$")
    original_text: str = Field(min_length=1, max_length=10000)
    detected_language: str | None = Field(default=None, max_length=16)


@router.get("/config/public")
async def get_public_config(settings: Settings = Depends(get_settings)) -> dict[str, Any]:
    """Return strictly public non-secret runtime configuration."""
    return {
        "app_name": settings.APP_NAME,
        "default_language": settings.DEFAULT_LANG,
        "quota_per_day": settings.QUOTA_PER_DAY,
        "supported_languages": ["gu", "hi", "mr", "bn", "pa", "or", "ta", "te", "kn", "ml", "en"],
        "themes": ["celestial"],
        "features": {
            "voice_agent_widget": bool(settings.SARVAM_VOICE_SESSION_CONFIG_ID.strip()),
            "auto_voice_companion": True,
            "zero_login_guest_mode": True,
            "medical_module": settings.ENABLE_MEDICAL_MODULE,
            "live_outbound_calls": settings.ENABLE_LIVE_OUTBOUND_CALLS,
            "live_browser_submissions": settings.ENABLE_LIVE_BROWSER_SUBMISSIONS,
            "real_payments": False,
        },
    }


@router.post("/guest/sessions", status_code=status.HTTP_201_CREATED)
async def create_guest_session(
    body: GuestSessionCreateRequest,
    settings: Settings = Depends(get_settings),
    signing_secret: str = Depends(get_signing_secret),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    ws = Workspace(kind=body.workspace_kind, name=body.workspace_name, is_guest=True)
    session.add(ws)
    await session.flush()

    gs = GuestSession(
        workspace_id=ws.id,
        token_hash="pending",
        preferred_language=body.preferred_language,
        expires_at=datetime.now(timezone.utc),
    )
    session.add(gs)
    await session.flush()

    token, expires_at = sign_guest_session(
        session_id=gs.id,
        workspace_id=ws.id,
        signing_secret=signing_secret,
        ttl_hours=settings.GUEST_SESSION_TTL_HOURS,
    )
    gs.token_hash = hash_token(token)
    gs.expires_at = expires_at
    await session.commit()

    return {
        "guest_session_id": gs.id,
        "workspace_id": ws.id,
        "workspace_kind": ws.kind,
        "preferred_language": gs.preferred_language,
        "access_token": token,
        "expires_at": expires_at.isoformat(),
    }


@router.get("/guest/sessions/current")
async def get_current_guest_session(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    gs = (
        await session.execute(select(GuestSession).where(GuestSession.id == actor.guest_session_id))
    ).scalar_one_or_none()
    if gs is None:
        raise HTTPException(status_code=404, detail="SESSION_NOT_FOUND")
    return {
        "guest_session_id": gs.id,
        "workspace_id": gs.workspace_id,
        "preferred_language": gs.preferred_language,
        "expires_at": gs.expires_at.isoformat(),
    }


@router.delete("/guest/sessions/current")
async def revoke_current_guest_session(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    gs = (
        await session.execute(select(GuestSession).where(GuestSession.id == actor.guest_session_id))
    ).scalar_one_or_none()
    if gs is not None:
        gs.revoked_at = datetime.now(timezone.utc)
        await session.commit()
    return {"status": "revoked"}


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
async def create_conversation(
    body: ConversationCreateRequest,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    conv = Conversation(
        workspace_id=actor.workspace_id,
        channel=body.channel,
        primary_language=body.primary_language,
    )
    session.add(conv)
    await session.commit()
    return {
        "id": conv.id,
        "workspace_id": conv.workspace_id,
        "channel": conv.channel,
        "primary_language": conv.primary_language,
        "status": conv.status,
    }


@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    conv = (
        await session.execute(select(Conversation).where(Conversation.id == conversation_id))
    ).scalar_one_or_none()
    if conv is None:
        raise HTTPException(status_code=404, detail="CONVERSATION_NOT_FOUND")
    assert_workspace_access(actor, conv.workspace_id)
    msgs = (
        await session.execute(
            select(ConversationMessage)
            .where(ConversationMessage.conversation_id == conv.id)
            .order_by(ConversationMessage.created_at)
        )
    ).scalars().all()
    return {
        "id": conv.id,
        "workspace_id": conv.workspace_id,
        "channel": conv.channel,
        "primary_language": conv.primary_language,
        "status": conv.status,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "original_text": m.original_text,
                "detected_language": m.detected_language,
                "created_at": m.created_at.isoformat(),
            }
            for m in msgs
        ],
    }


@router.post("/conversations/{conversation_id}/messages", status_code=status.HTTP_201_CREATED)
async def add_conversation_message(
    conversation_id: str,
    body: ConversationMessageCreateRequest,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    conv = (
        await session.execute(select(Conversation).where(Conversation.id == conversation_id))
    ).scalar_one_or_none()
    if conv is None:
        raise HTTPException(status_code=404, detail="CONVERSATION_NOT_FOUND")
    assert_workspace_access(actor, conv.workspace_id)
    msg = ConversationMessage(
        workspace_id=actor.workspace_id,
        conversation_id=conv.id,
        role=body.role,
        original_text=body.original_text,
        detected_language=body.detected_language or conv.primary_language,
    )
    session.add(msg)
    await session.commit()
    return {"id": msg.id, "conversation_id": conv.id, "role": msg.role, "created_at": msg.created_at.isoformat()}

