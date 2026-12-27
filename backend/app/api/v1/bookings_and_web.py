# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Bookings and Playwright web automation endpoints (Sections 7.6 and 7.7)."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...config import Settings, get_settings
from ...core.permissions import ActorContext, assert_action_authorized, assert_workspace_access
from ...db.models.execution import WebRun
from ...db.models.service import Booking
from ...dependencies import db_session_dep, require_actor
from ...modules.booking.adapter import SandboxBookingAdapter
from ...modules.browser_automation.base import BasePlaywrightAdapter, WebAutomationTask
from ...schemas.bookings import BookingApproveIn, BookingRequest, BookingRescheduleIn
from ...services.booking_service import (
    approve_and_execute_booking,
    cancel_booking,
    preview_booking,
    reschedule_booking,
)

bookings_router = APIRouter(prefix="/bookings", tags=["bookings"])
web_actions_router = APIRouter(prefix="/web-actions", tags=["web-actions"])


class BookingPreviewIn(BaseModel):
    option_id: str
    provider_name: str
    request: BookingRequest


class WebActionPlanIn(BaseModel):
    adapter_name: str = "generic_form_adapter"
    target_url: str = Field(min_length=1, max_length=500)
    form_data: dict[str, str] = Field(default_factory=dict)


class WebActionApproveIn(BaseModel):
    approved: bool = False


@bookings_router.post("/search")
async def search_bookings(
    body: BookingRequest,
    actor: ActorContext = Depends(require_actor),
) -> list[dict[str, Any]]:
    opts = await SandboxBookingAdapter().search(body)
    return [o.model_dump() for o in opts]


@bookings_router.get("/{booking_id}/availability")
async def booking_availability(
    booking_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    bk = (await session.execute(select(Booking).where(Booking.id == booking_id))).scalar_one_or_none()
    if bk is None:
        raise HTTPException(status_code=404, detail="BOOKING_NOT_FOUND")
    assert_workspace_access(actor, bk.workspace_id)
    return {"booking_id": bk.id, "available": True, "status": bk.status}


@bookings_router.post("/preview")
async def create_booking_preview(
    body: BookingPreviewIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await preview_booking(
        session,
        actor=actor,
        option_id=body.option_id,
        provider_name=body.provider_name,
        req=body.request,
    )


@bookings_router.post("/{booking_id}/approve")
async def approve_booking(
    booking_id: str,
    body: BookingApproveIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await approve_and_execute_booking(session, actor=actor, booking_id=booking_id, approved=body.approved)


@bookings_router.post("/{booking_id}/execute")
async def execute_booking(
    booking_id: str,
    body: BookingApproveIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await approve_and_execute_booking(session, actor=actor, booking_id=booking_id, approved=body.approved)


@bookings_router.get("/{booking_id}")
async def get_booking(
    booking_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    bk = (await session.execute(select(Booking).where(Booking.id == booking_id))).scalar_one_or_none()
    if bk is None:
        raise HTTPException(status_code=404, detail="BOOKING_NOT_FOUND")
    assert_workspace_access(actor, bk.workspace_id)
    return {
        "id": bk.id,
        "provider_name": bk.provider_name,
        "provider_booking_ref": bk.provider_booking_ref,
        "status": bk.status,
        "total_inr": bk.total_inr,
        "cancellation_rules": bk.cancellation_rules,
    }


@bookings_router.post("/{booking_id}/cancel")
async def cancel_booking_route(
    booking_id: str,
    body: BookingApproveIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await cancel_booking(session, actor=actor, booking_id=booking_id, approved=body.approved)


@bookings_router.post("/{booking_id}/reschedule")
async def reschedule_booking_route(
    booking_id: str,
    body: BookingRescheduleIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await reschedule_booking(
        session,
        actor=actor,
        booking_id=booking_id,
        new_slot=body.new_slot,
        approved=body.approved,
    )


@web_actions_router.post("/plan")
async def plan_web_action(
    body: WebActionPlanIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    run = WebRun(
        workspace_id=actor.workspace_id,
        adapter_name=body.adapter_name,
        target_url=body.target_url,
        status="PLANNED",
        preview_json={"form_data": body.form_data},
    )
    session.add(run)
    await session.commit()
    return {"run_id": run.id, "status": run.status}


@web_actions_router.post("/{run_id}/approve")
async def approve_web_action(
    run_id: str,
    body: WebActionApproveIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    run = (await session.execute(select(WebRun).where(WebRun.id == run_id))).scalar_one_or_none()
    if run is None:
        raise HTTPException(status_code=404, detail="WEB_RUN_NOT_FOUND")
    assert_workspace_access(actor, run.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=run.workspace_id,
        action_type="browser_submit",
        approved=body.approved,
    )
    run.status = "APPROVED"
    await session.commit()
    return {"run_id": run.id, "status": run.status}


@web_actions_router.post("/{run_id}/execute")
async def execute_web_action(
    run_id: str,
    actor: ActorContext = Depends(require_actor),
    settings: Settings = Depends(get_settings),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    run = (await session.execute(select(WebRun).where(WebRun.id == run_id))).scalar_one_or_none()
    if run is None:
        raise HTTPException(status_code=404, detail="WEB_RUN_NOT_FOUND")
    assert_workspace_access(actor, run.workspace_id)
    is_local_test = run.target_url.startswith(("http://127.0.0.1", "http://localhost"))
    if not settings.ENABLE_LIVE_BROWSER_SUBMISSIONS and not is_local_test:
        run.status = "BLOCKED_GATE_DISABLED"
        await session.commit()
        return {"run_id": run.id, "status": run.status}

    task = WebAutomationTask(
        run_id=run.id,
        target_url=run.target_url,
        form_data=run.preview_json.get("form_data", {}),
        approved=(run.status == "APPROVED"),
    )
    outcome = await BasePlaywrightAdapter().run(task)
    run.status = outcome.status
    run.result_json = {"confirmation_ref": outcome.confirmation_ref, **outcome.evidence}
    await session.commit()
    return {
        "run_id": run.id,
        "status": run.status,
        "confirmation_ref": outcome.confirmation_ref,
        "blocked_reason": outcome.blocked_reason,
    }


@web_actions_router.get("/{run_id}/evidence")
async def get_web_evidence(
    run_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    run = (await session.execute(select(WebRun).where(WebRun.id == run_id))).scalar_one_or_none()
    if run is None:
        raise HTTPException(status_code=404, detail="WEB_RUN_NOT_FOUND")
    assert_workspace_access(actor, run.workspace_id)
    return {"run_id": run.id, "status": run.status, "evidence": run.result_json}
