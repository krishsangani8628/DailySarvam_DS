# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sequential vendor calling service — enforces one active call per request & workspace."""

from typing import Any

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.errors import ConflictError, NotFoundError
from ..core.observability import new_id
from ..core.outbox import enqueue_outbox_event
from ..core.permissions import ActorContext, assert_action_authorized, assert_workspace_access
from ..db.models.service import CallAttempt, ServiceRequest, VendorCandidate


async def start_next_vendor_call(
    session: AsyncSession,
    *,
    actor: ActorContext,
    service_request_id: str,
    approved: bool,
    idempotency_key: str | None = None,
) -> dict[str, Any]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == service_request_id))).scalar_one_or_none()
    if sr is None:
        raise NotFoundError("ServiceRequest", service_request_id)
    assert_workspace_access(actor, sr.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=sr.workspace_id,
        action_type="outbound_vendor_call",
        approved=approved or sr.call_permission_granted,
    )

    nxt = (
        await session.execute(
            select(VendorCandidate)
            .where(
                VendorCandidate.service_request_id == sr.id,
                VendorCandidate.gate_status == "PASS",
                VendorCandidate.status == "QUEUED",
            )
            .order_by(VendorCandidate.rank_order)
        )
    ).scalars().first()
    if nxt is None:
        sr.status = "EXHAUSTED"
        await session.commit()
        return {"service_request_id": sr.id, "status": "EXHAUSTED", "call_attempt_id": None}

    attempt = CallAttempt(
        workspace_id=sr.workspace_id,
        service_request_id=sr.id,
        candidate_id=nxt.id,
        idempotency_key=idempotency_key or new_id("call"),
        status="QUEUED",
    )
    session.add(attempt)
    nxt.status = "CALL_QUEUED"
    sr.status = "CALL_QUEUED"

    try:
        await session.flush()
        await enqueue_outbox_event(
            session,
            workspace_id=sr.workspace_id,
            event_type="call.start_requested",
            aggregate_type="call_attempt",
            aggregate_id=attempt.id,
            payload={"service_request_id": sr.id, "candidate_id": nxt.id},
        )
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        raise ConflictError(
            "ACTIVE_CALL_IN_PROGRESS",
            "Only one active vendor call is permitted per request and workspace.",
        ) from exc

    return {"service_request_id": sr.id, "candidate_id": nxt.id, "call_attempt_id": attempt.id, "status": attempt.status}
