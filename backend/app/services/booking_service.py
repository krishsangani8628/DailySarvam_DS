# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Booking orchestration service requiring explicit approval and provider confirmation."""

from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.errors import NotFoundError
from ..core.permissions import ActorContext, assert_action_authorized, assert_workspace_access
from ..db.models.service import Booking
from ..modules.booking.adapter import SandboxBookingAdapter
from ..schemas.bookings import Approval, BookingRequest, TimeWindow


async def preview_booking(
    session: AsyncSession,
    *,
    actor: ActorContext,
    option_id: str,
    provider_name: str,
    req: BookingRequest,
) -> dict[str, Any]:
    adapter = SandboxBookingAdapter()
    q = await adapter.quote(option_id, req)
    bk = Booking(
        workspace_id=actor.workspace_id,
        provider_adapter=adapter.name,
        category=req.category,
        provider_name=provider_name,
        slot_start=req.window.start,
        slot_end=req.window.end,
        timezone=req.window.timezone,
        visit_fee_inr=q.visit_fee_inr,
        total_inr=q.total_inr,
        taxes_inr=q.taxes_inr,
        deposit_inr=q.deposit_inr,
        cancellation_rules=q.cancellation_rules,
        status="PREVIEW",
    )
    session.add(bk)
    await session.commit()
    return {
        "booking_id": bk.id,
        "status": bk.status,
        "total_inr": bk.total_inr,
        "cancellation_rules": bk.cancellation_rules,
    }


async def approve_and_execute_booking(
    session: AsyncSession,
    *,
    actor: ActorContext,
    booking_id: str,
    approved: bool,
) -> dict[str, Any]:
    bk = (await session.execute(select(Booking).where(Booking.id == booking_id))).scalar_one_or_none()
    if bk is None:
        raise NotFoundError("Booking", booking_id)
    assert_workspace_access(actor, bk.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=bk.workspace_id,
        action_type="create_booking",
        approved=approved,
    )
    adapter = SandboxBookingAdapter()
    res = await adapter.create_booking(
        bk.id,
        Approval(approved=True, actor_id=actor.actor_id, scope=f"booking:{bk.id}"),
    )
    if res.confirmed and res.provider_booking_id:
        bk.provider_booking_ref = res.provider_booking_id
        bk.status = "CONFIRMED"
    else:
        bk.status = res.status
    await session.commit()
    return {
        "booking_id": bk.id,
        "status": bk.status,
        "provider_booking_ref": bk.provider_booking_ref,
        "evidence": res.evidence,
    }


async def cancel_booking(
    session: AsyncSession,
    *,
    actor: ActorContext,
    booking_id: str,
    approved: bool,
) -> dict[str, Any]:
    bk = (await session.execute(select(Booking).where(Booking.id == booking_id))).scalar_one_or_none()
    if bk is None:
        raise NotFoundError("Booking", booking_id)
    assert_workspace_access(actor, bk.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=bk.workspace_id,
        action_type="cancel_paid_service",
        approved=approved,
    )
    bk.status = "CANCELLED"
    await session.commit()
    return {"booking_id": bk.id, "status": bk.status}


async def reschedule_booking(
    session: AsyncSession,
    *,
    actor: ActorContext,
    booking_id: str,
    new_slot: TimeWindow,
    approved: bool,
) -> dict[str, Any]:
    bk = (await session.execute(select(Booking).where(Booking.id == booking_id))).scalar_one_or_none()
    if bk is None:
        raise NotFoundError("Booking", booking_id)
    assert_workspace_access(actor, bk.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=bk.workspace_id,
        action_type="request_appointment",
        approved=approved,
    )
    bk.slot_start = new_slot.start
    bk.slot_end = new_slot.end
    bk.timezone = new_slot.timezone
    await session.commit()
    return {"booking_id": bk.id, "status": bk.status, "slot_start": bk.slot_start.isoformat()}

