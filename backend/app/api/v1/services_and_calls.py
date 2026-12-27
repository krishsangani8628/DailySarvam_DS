# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Services, vendor discovery, sequential calling, and call inspection endpoints (Section 7.5)."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.permissions import ActorContext, assert_workspace_access
from ...db.models.service import (
    CallAttempt,
    CallRecording,
    CallTranscript,
    ServiceRequest,
    Vendor,
    VendorCandidate,
    VendorQuote,
)
from ...dependencies import db_session_dep, require_actor
from ...schemas.services import ServiceDiscoverIn, StartNextCallIn
from ...services.sequential_call_service import start_next_vendor_call
from ...services.vendor_discovery_service import discover_vendor_candidates

services_router = APIRouter(prefix="/services", tags=["services"])
calls_router = APIRouter(prefix="/calls", tags=["calls"])


@services_router.post("/discover")
async def discover_services(
    body: ServiceDiscoverIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await discover_vendor_candidates(session, actor=actor, data=body)


@services_router.get("/{service_request_id}/candidates")
async def get_candidates(
    service_request_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    cands = (
        await session.execute(
            select(VendorCandidate, Vendor)
            .join(Vendor, VendorCandidate.vendor_id == Vendor.id)
            .where(VendorCandidate.service_request_id == sr.id)
            .order_by(VendorCandidate.rank_order)
        )
    ).all()
    return [
        {
            "candidate_id": c.id,
            "business_name": v.business_name,
            "coarse_area": v.coarse_area,
            "distance_km": c.distance_km,
            "gate_status": c.gate_status,
            "gate_reasons": c.gate_reasons_json,
            "soft_score": c.soft_score,
            "status": c.status,
            "is_test": v.is_test,
        }
        for c, v in cands
    ]


@services_router.post("/{service_request_id}/start-next-call")
async def start_next_call(
    service_request_id: str,
    body: StartNextCallIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await start_next_vendor_call(
        session,
        actor=actor,
        service_request_id=service_request_id,
        approved=body.approved,
        idempotency_key=body.idempotency_key,
    )


@services_router.post("/{service_request_id}/pause")
async def pause_service(
    service_request_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    sr.status = "PAUSED"
    await session.commit()
    return {"status": sr.status}


@services_router.post("/{service_request_id}/resume")
async def resume_service(
    service_request_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    sr.status = "CANDIDATES_READY"
    await session.commit()
    return {"status": sr.status}


@services_router.get("/{service_request_id}/progress")
async def service_progress(
    service_request_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    attempts = (
        await session.execute(select(CallAttempt).where(CallAttempt.service_request_id == sr.id))
    ).scalars().all()
    return {
        "service_request_id": sr.id,
        "status": sr.status,
        "call_attempts": [{"id": a.id, "candidate_id": a.candidate_id, "status": a.status} for a in attempts],
    }


@services_router.get("/{service_request_id}/comparison")
async def service_comparison(
    service_request_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    quotes = (
        await session.execute(select(VendorQuote).where(VendorQuote.service_request_id == sr.id))
    ).scalars().all()
    return [
        {
            "quote_id": q.id,
            "candidate_id": q.candidate_id,
            "visit_fee_inr": q.visit_fee_inr,
            "labour_inr": q.labour_inr,
            "materials_inr": q.materials_inr,
            "travel_inr": q.travel_inr,
            "tax_inr": q.tax_inr,
            "all_in_total_inr": q.all_in_total_inr,
            "gate_evaluation_status": q.gate_evaluation_status,
            "gate_failures": q.gate_failures_json,
        }
        for q in quotes
    ]


@calls_router.get("/{call_id}")
async def get_call(
    call_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    ca = (await session.execute(select(CallAttempt).where(CallAttempt.id == call_id))).scalar_one_or_none()
    if ca is None:
        raise HTTPException(status_code=404, detail="CALL_NOT_FOUND")
    assert_workspace_access(actor, ca.workspace_id)
    return {
        "id": ca.id,
        "service_request_id": ca.service_request_id,
        "status": ca.status,
        "provider_attempt_id": ca.provider_attempt_id,
        "duration_seconds": ca.duration_seconds,
    }


@calls_router.get("/{call_id}/transcript")
async def get_call_transcript(
    call_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    ca = (await session.execute(select(CallAttempt).where(CallAttempt.id == call_id))).scalar_one_or_none()
    if ca is None:
        raise HTTPException(status_code=404, detail="CALL_NOT_FOUND")
    assert_workspace_access(actor, ca.workspace_id)
    rows = (await session.execute(select(CallTranscript).where(CallTranscript.call_attempt_id == ca.id))).scalars().all()
    return [
        {
            "source": r.source,
            "original_language": r.original_language,
            "original_text": r.original_text,
            "english_translation_text": r.english_translation_text,
        }
        for r in rows
    ]


@calls_router.get("/{call_id}/recording")
async def get_call_recording(
    call_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    ca = (await session.execute(select(CallAttempt).where(CallAttempt.id == call_id))).scalar_one_or_none()
    if ca is None:
        raise HTTPException(status_code=404, detail="CALL_NOT_FOUND")
    assert_workspace_access(actor, ca.workspace_id)
    rows = (await session.execute(select(CallRecording).where(CallRecording.call_attempt_id == ca.id))).scalars().all()
    return [{"storage_object_key": r.storage_object_key, "mime_type": r.mime_type} for r in rows]

