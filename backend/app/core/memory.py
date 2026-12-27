# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Provenance-aware memory retrieval and lifecycle (Section 6.2)."""

from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.conversation import MemoryEvent, MemoryItem

VALID_SOURCE_TYPES = {
    "USER_CONFIRMED",
    "USER_STATED",
    "THIRD_PARTY_CLAIM",
    "EXTERNALLY_VERIFIED",
    "AI_INFERENCE",
}


async def create_memory_item(
    session: AsyncSession,
    *,
    workspace_id: str,
    actor_id: str,
    category: str,
    key: str,
    value_json: dict[str, Any],
    source_type: str = "USER_STATED",
    source_ref: str | None = None,
    sensitivity: str = "INTERNAL",
) -> MemoryItem:
    st = source_type if source_type in VALID_SOURCE_TYPES else "USER_STATED"
    item = MemoryItem(
        workspace_id=workspace_id,
        owner_actor_id=actor_id,
        category=category,
        key=key,
        value_json=value_json,
        source_type=st,
        source_ref=source_ref,
        sensitivity=sensitivity,
        confirmed_at=datetime.now(timezone.utc) if st == "USER_CONFIRMED" else None,
    )
    session.add(item)
    await session.flush()
    session.add(
        MemoryEvent(
            workspace_id=workspace_id,
            memory_item_id=item.id,
            event_type="created",
            diff_json={"category": category, "key": key, "source_type": st},
        )
    )
    await session.commit()
    return item


async def search_memory(
    session: AsyncSession,
    *,
    workspace_id: str,
    query: str,
    category: str | None = None,
) -> list[MemoryItem]:
    stmt = select(MemoryItem).where(
        MemoryItem.workspace_id == workspace_id,
        MemoryItem.is_deleted.is_(False),
    )
    if category:
        stmt = stmt.where(MemoryItem.category == category)
    rows = (await session.execute(stmt)).scalars().all()
    q_low = (query or "").strip().lower()
    if not q_low:
        return list(rows)
    return [
        r
        for r in rows
        if q_low in r.key.lower() or q_low in r.category.lower() or q_low in str(r.value_json).lower()
    ]

