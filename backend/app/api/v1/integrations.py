# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Integrations status and connect/disconnect endpoints."""

from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...config import Settings, get_settings
from ...core.permissions import ActorContext
from ...db.models.operations import IntegrationConnection
from ...dependencies import db_session_dep, require_actor
from ...integrations.sarvam.translate import VERIFIED_LANGUAGE_MATRIX

router = APIRouter(prefix="/integrations", tags=["integrations"])


@router.get("")
async def list_integrations(
    actor: ActorContext = Depends(require_actor),
    settings: Settings = Depends(get_settings),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    conns = (
        await session.execute(
            select(IntegrationConnection).where(IntegrationConnection.workspace_id == actor.workspace_id)
        )
    ).scalars().all()
    return {
        "features": settings.feature_readiness(),
        "language_capabilities": VERIFIED_LANGUAGE_MATRIX,
        "workspace_connections": [
            {"provider": c.provider, "status": c.status} for c in conns
        ],
    }


@router.post("/{provider}/connect")
async def connect_provider(
    provider: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    conn = IntegrationConnection(workspace_id=actor.workspace_id, provider=provider, status="CONNECTED")
    session.add(conn)
    await session.commit()
    return {"provider": provider, "status": "CONNECTED"}


@router.delete("/{provider}/disconnect")
async def disconnect_provider(
    provider: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    conns = (
        await session.execute(
            select(IntegrationConnection).where(
                IntegrationConnection.workspace_id == actor.workspace_id,
                IntegrationConnection.provider == provider,
            )
        )
    ).scalars().all()
    for c in conns:
        c.status = "DISCONNECTED"
    await session.commit()
    return {"provider": provider, "status": "DISCONNECTED"}

