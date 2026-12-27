# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""FastAPI dependencies for DB sessions, actor resolution, and vault access."""

from collections.abc import AsyncIterator

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .config import Settings, get_settings
from .core.permissions import ActorContext
from .core.security import SecretVault, generate_ephemeral_secret, hash_token, verify_guest_session
from .db.models.identity import GuestSession
from .db.session import get_db_session

_RUNTIME_EPHEMERAL_SIGNING: str = ""
_RUNTIME_EPHEMERAL_ENCRYPTION: str = ""


def get_signing_secret(settings: Settings = Depends(get_settings)) -> str:
    global _RUNTIME_EPHEMERAL_SIGNING
    if settings.GUEST_SESSION_SIGNING_SECRET.strip():
        return settings.GUEST_SESSION_SIGNING_SECRET.strip()
    if not _RUNTIME_EPHEMERAL_SIGNING:
        _RUNTIME_EPHEMERAL_SIGNING = generate_ephemeral_secret()
    return _RUNTIME_EPHEMERAL_SIGNING


def get_vault(settings: Settings = Depends(get_settings)) -> SecretVault:
    global _RUNTIME_EPHEMERAL_ENCRYPTION
    key = settings.APP_ENCRYPTION_KEY.strip()
    if not key:
        if not _RUNTIME_EPHEMERAL_ENCRYPTION:
            _RUNTIME_EPHEMERAL_ENCRYPTION = generate_ephemeral_secret()
        key = _RUNTIME_EPHEMERAL_ENCRYPTION
    return SecretVault(key)


async def db_session_dep() -> AsyncIterator[AsyncSession]:
    async for session in get_db_session():
        yield session


async def require_actor(
    authorization: str | None = Header(default=None),
    x_guest_token: str | None = Header(default=None),
    signing_secret: str = Depends(get_signing_secret),
    session: AsyncSession = Depends(db_session_dep),
) -> ActorContext:
    """Verify guest session token (Authorization: Bearer or X-Guest-Token)."""
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    elif x_guest_token:
        token = x_guest_token.strip()

    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="UNAUTHENTICATED")

    payload = verify_guest_session(token, signing_secret)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="INVALID_OR_EXPIRED_SESSION")

    gs = (
        await session.execute(select(GuestSession).where(GuestSession.id == payload["sid"]))
    ).scalar_one_or_none()
    if gs is None or gs.revoked_at is not None or gs.token_hash != hash_token(token):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="SESSION_REVOKED")

    return ActorContext(
        actor_id=f"guest:{gs.id}",
        workspace_id=gs.workspace_id,
        is_guest=True,
        role="owner",
        guest_session_id=gs.id,
    )

