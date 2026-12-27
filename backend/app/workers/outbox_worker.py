# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Outbox worker — reliably bridges Neon PostgreSQL outbox events to background workers."""

from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.operations import BackgroundJob, OutboxEvent


async def drain_pending_outbox(session: AsyncSession, *, limit: int = 50) -> list[dict[str, Any]]:
    rows = (
        await session.execute(
            select(OutboxEvent)
            .where(OutboxEvent.status == "PENDING")
            .order_by(OutboxEvent.created_at)
            .limit(limit)
        )
    ).scalars().all()

    dispatched: list[dict[str, Any]] = []
    for ev in rows:
        job = BackgroundJob(
            workspace_id=ev.workspace_id,
            job_type=ev.event_type,
            payload_json={"aggregate_type": ev.aggregate_type, "aggregate_id": ev.aggregate_id, **ev.payload_json},
            status="QUEUED",
        )
        session.add(job)
        ev.status = "DISPATCHED"
        dispatched.append({"outbox_id": ev.id, "job_type": ev.event_type})
    await session.commit()
    return dispatched

