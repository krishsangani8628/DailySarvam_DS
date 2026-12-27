# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Database repository helpers for Section 24 intake batches and items."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...db.models.intake import BatchEvent, IntakeBatch, IntakeItem, IntakeItemRelation


async def fetch_batch_bundle(session: AsyncSession, *, batch_id: str) -> tuple[IntakeBatch | None, list[IntakeItem], list[IntakeItemRelation], list[BatchEvent]]:
    batch = (await session.execute(select(IntakeBatch).where(IntakeBatch.id == batch_id))).scalar_one_or_none()
    if batch is None:
        return None, [], [], []
    items = (
        await session.execute(
            select(IntakeItem).where(IntakeItem.batch_id == batch_id).order_by(IntakeItem.sequence_index)
        )
    ).scalars().all()
    rels = (
        await session.execute(
            select(IntakeItemRelation).where(IntakeItemRelation.batch_id == batch_id)
        )
    ).scalars().all()
    evts = (
        await session.execute(
            select(BatchEvent).where(BatchEvent.batch_id == batch_id).order_by(BatchEvent.created_at)
        )
    ).scalars().all()
    return batch, list(items), list(rels), list(evts)
