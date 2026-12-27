# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Transactional outbox helper so DB state changes atomically schedule worker work."""

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.operations import OutboxEvent


async def enqueue_outbox_event(
    session: AsyncSession,
    *,
    workspace_id: str,
    event_type: str,
    aggregate_type: str,
    aggregate_id: str,
    payload: dict[str, Any],
) -> OutboxEvent:
    event = OutboxEvent(
        workspace_id=workspace_id,
        event_type=event_type,
        aggregate_type=aggregate_type,
        aggregate_id=aggregate_id,
        payload_json=payload,
        status="PENDING",
    )
    session.add(event)
    await session.flush()
    return event

