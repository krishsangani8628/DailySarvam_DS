# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch and item event append helpers."""

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from ...db.models.intake import BatchEvent


async def append_batch_event(
    session: AsyncSession,
    *,
    workspace_id: str,
    batch_id: str,
    event_type: str,
    payload: dict[str, Any],
    item_id: str | None = None,
) -> BatchEvent:
    evt = BatchEvent(
        workspace_id=workspace_id,
        batch_id=batch_id,
        item_id=item_id,
        event_type=event_type,
        payload_json=payload,
    )
    session.add(evt)
    await session.flush()
    return evt

