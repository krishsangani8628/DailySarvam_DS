# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Incremental conversation reconciliation (Section 24.6): update/add/split/merge/cancel without resetting completed work."""

from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.intake import BatchEvent, IntakeBatch, IntakeItem, IntakeItemRelation
from .errors import ConflictError, NotFoundError


async def apply_item_cancellation(
    session: AsyncSession,
    *,
    batch: IntakeBatch,
    item: IntakeItem,
    reason: str = "Cancelled by user",
) -> IntakeItem:
    item.status = "CANCELLED"
    batch.version += 1
    session.add(
        BatchEvent(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            item_id=item.id,
            event_type="CANCEL_ITEM",
            payload_json={"reason": reason, "batch_version": batch.version},
        )
    )
    await session.flush()
    return item


async def merge_items(
    session: AsyncSession,
    *,
    batch: IntakeBatch,
    source_item: IntakeItem,
    target_item: IntakeItem,
) -> IntakeItem:
    if source_item.id == target_item.id:
        raise ConflictError("SAME_ITEM", "Cannot merge an item into itself.")
    target_item.source_text_spans_json = [
        *(target_item.source_text_spans_json or []),
        *(source_item.source_text_spans_json or []),
    ]
    source_item.status = "CANCELLED"
    session.add(
        IntakeItemRelation(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            relation_type="SAME_ISSUE_DUPLICATE",
            source_item_id=source_item.id,
            target_item_id=target_item.id,
            confidence=1.0,
            explanation="Merged as same issue by user",
            confirmation_state="USER_CONFIRMED",
        )
    )
    batch.version += 1
    session.add(
        BatchEvent(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            item_id=target_item.id,
            event_type="LINK_ITEMS",
            payload_json={"merged_from": source_item.id, "batch_version": batch.version},
        )
    )
    await session.flush()
    return target_item


async def recompute_item_readiness(item: IntakeItem) -> None:
    """Recalculate item readiness only; never disturb already COMPLETED/EXECUTING items."""
    if item.status in {"COMPLETED", "EXECUTING", "CANCELLED"}:
        return
    if item.safety_flags_json:
        item.status = "NEEDS_TRIAGE"
        return
    if not (item.unknown_fields_json or []):
        item.clarification_status = "COMPLETE"
        item.status = "READY"
    else:
        item.clarification_status = "NEEDS_CLARIFICATION"
        item.status = "NEEDS_CLARIFICATION"


async def verify_batch_optimistic_version(batch: IntakeBatch, expected_version: int | None) -> None:
    if expected_version is not None and batch.version != expected_version:
        raise ConflictError(
            "BATCH_VERSION_CONFLICT",
            f"Expected batch version {expected_version}, current is {batch.version}",
        )


async def get_batch_or_404(session: AsyncSession, batch_id: str) -> IntakeBatch:
    batch = (await session.execute(select(IntakeBatch).where(IntakeBatch.id == batch_id))).scalar_one_or_none()
    if batch is None:
        raise NotFoundError("IntakeBatch", batch_id)
    return batch


async def get_item_or_404(session: AsyncSession, item_id: str) -> IntakeItem:
    item = (await session.execute(select(IntakeItem).where(IntakeItem.id == item_id))).scalar_one_or_none()
    if item is None:
        raise NotFoundError("IntakeItem", item_id)
    return item


def summarize_batch_counts(items: list[IntakeItem]) -> dict[str, Any]:
    counts: dict[str, int] = {
        "total": len(items),
        "ready": 0,
        "needs_clarification": 0,
        "needs_triage": 0,
        "executing": 0,
        "completed": 0,
        "cancelled": 0,
    }
    for it in items:
        st = (it.status or "").upper()
        if st == "READY":
            counts["ready"] += 1
        elif st == "NEEDS_CLARIFICATION":
            counts["needs_clarification"] += 1
        elif st == "NEEDS_TRIAGE":
            counts["needs_triage"] += 1
        elif st == "EXECUTING":
            counts["executing"] += 1
        elif st == "COMPLETED":
            counts["completed"] += 1
        elif st == "CANCELLED":
            counts["cancelled"] += 1
    return counts

