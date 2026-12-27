# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Follow-up, document, browser, batch, and reconciliation workers."""

from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.documents import DocumentJob
from ..db.models.intake import IntakeBatch, IntakeItem
from ..db.models.operations import BackgroundJob, Followup


async def process_due_followups(session: AsyncSession, *, now: datetime | None = None) -> list[dict[str, Any]]:
    ref = now or datetime.now(timezone.utc)
    rows = (
        await session.execute(
            select(Followup).where(Followup.status == "DUE", Followup.due_at <= ref)
        )
    ).scalars().all()
    results: list[dict[str, Any]] = []
    for f in rows:
        if f.retry_count >= f.max_retries:
            f.status = "ESCALATED"
        else:
            f.retry_count += 1
            f.last_checked_state = "CHECKED_BY_WORKER"
            f.status = "EXECUTED"
        results.append({"followup_id": f.id, "status": f.status, "retry_count": f.retry_count})
    await session.commit()
    return results


async def recover_interrupted_batches(session: AsyncSession) -> list[str]:
    """Reconcile any batches left in EXECUTING/DRAFT state safely on worker restart."""
    rows = (
        await session.execute(
            select(IntakeItem).where(IntakeItem.status == "EXECUTING")
        )
    ).scalars().all()
    recovered: list[str] = []
    for it in rows:
        # Ensure idempotent recovery record without re-triggering external side effects
        it.evidence_summary_json = {**(it.evidence_summary_json or {}), "reconciled": True}
        recovered.append(it.id)
    await session.commit()
    return recovered


async def list_dead_letter_jobs(session: AsyncSession) -> list[BackgroundJob]:
    rows = (await session.execute(select(BackgroundJob).where(BackgroundJob.status == "DEAD_LETTER"))).scalars().all()
    return list(rows)


async def poll_pending_document_jobs(session: AsyncSession) -> list[str]:
    jobs = (await session.execute(select(DocumentJob).where(DocumentJob.status == "QUEUED"))).scalars().all()
    return [j.id for j in jobs]


async def dispatch_ready_batch_items(session: AsyncSession, *, batch_id: str) -> list[str]:
    batch = (await session.execute(select(IntakeBatch).where(IntakeBatch.id == batch_id))).scalar_one_or_none()
    if batch is None:
        return []
    ready = (
        await session.execute(
            select(IntakeItem).where(IntakeItem.batch_id == batch_id, IntakeItem.status == "READY")
        )
    ).scalars().all()
    dispatched = []
    for it in ready:
        it.status = "EXECUTING"
        dispatched.append(it.id)
    await session.commit()
    return dispatched

