# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""DB-enforced idempotency helpers for state-changing actions and webhooks."""

from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.operations import IdempotencyKey


async def claim_idempotency_key(
    session: AsyncSession,
    *,
    workspace_id: str,
    action_type: str,
    key: str,
    request_hash: str,
) -> tuple[bool, dict[str, Any] | None]:
    """Return (is_new, existing_response). Never double-executes an external action."""
    stmt = select(IdempotencyKey).where(
        IdempotencyKey.workspace_id == workspace_id,
        IdempotencyKey.action_type == action_type,
        IdempotencyKey.idempotency_key == key,
    )
    existing = (await session.execute(stmt)).scalar_one_or_none()
    if existing is not None:
        return False, existing.response_json or {"status": existing.status}

    record = IdempotencyKey(
        workspace_id=workspace_id,
        action_type=action_type,
        idempotency_key=key,
        request_hash=request_hash,
        status="IN_PROGRESS",
    )
    session.add(record)
    await session.flush()
    return True, None


async def finalize_idempotency_key(
    session: AsyncSession,
    *,
    workspace_id: str,
    action_type: str,
    key: str,
    status: str,
    response_json: dict[str, Any],
) -> None:
    stmt = select(IdempotencyKey).where(
        IdempotencyKey.workspace_id == workspace_id,
        IdempotencyKey.action_type == action_type,
        IdempotencyKey.idempotency_key == key,
    )
    rec = (await session.execute(stmt)).scalar_one_or_none()
    if rec is not None:
        rec.status = status
        rec.response_json = response_json
        await session.flush()

