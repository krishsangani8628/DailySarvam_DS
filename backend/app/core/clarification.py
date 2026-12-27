# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Clarification helper wrappers."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.intake import ClarificationQueue


async def list_pending_clarifications(session: AsyncSession, *, batch_id: str) -> list[ClarificationQueue]:
    rows = (
        await session.execute(
            select(ClarificationQueue)
            .where(ClarificationQueue.batch_id == batch_id, ClarificationQueue.answered_at.is_(None))
            .order_by(ClarificationQueue.priority.desc(), ClarificationQueue.created_at)
        )
    ).scalars().all()
    return list(rows)

