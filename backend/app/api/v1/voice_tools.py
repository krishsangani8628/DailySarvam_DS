# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""HTTPS API Tools called by Sarvam Voice Agents (Section 5.1.C & 24.11).

No tool here may bypass max budget, release exact address, submit payment, or confirm booking.
"""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.permissions import ActorContext, assert_workspace_access
from ...db.models.service import CallAttempt, ServiceRequest, VendorCandidate, VendorQuote
from ...dependencies import db_session_dep, require_actor

router = APIRouter(prefix="/voice-tools", tags=["voice-tools"])


class RequestContextToolIn(BaseModel):
    service_request_id: str


class VendorBriefToolIn(BaseModel):
    service_request_id: str
    candidate_id: str


class SaveVendorAnswerToolIn(BaseModel):
    call_attempt_id: str
    answers: dict[str, Any]


class SaveQuoteToolIn(BaseModel):
    service_request_id: str
    candidate_id: str
    call_attempt_id: str | None = None
    visit_fee_inr: int | None = Field(default=None, ge=0)
    labour_inr: int | None = Field(default=None, ge=0)
    materials_inr: int | None = Field(default=None, ge=0)
    travel_inr: int | None = Field(default=None, ge=0)
    tax_inr: int | None = Field(default=None, ge=0)
    additional_charges_inr: int = Field(default=0, ge=0)
    availability_slot: str | None = None
    claimed_experience_years: float | None = Field(default=None, ge=0)
    terms_text: str | None = None


class CheckRequirementsToolIn(BaseModel):
    service_request_id: str
    quote_id: str


class ProposeBookingToolIn(BaseModel):
    service_request_id: str
    candidate_id: str
    note: str = ""


class RecordFollowupToolIn(BaseModel):
    subject: str
    due_iso: str | None = None


class HandoffToolIn(BaseModel):
    reason: str
    next_steps: list[str] = Field(default_factory=list)


@router.post("/get-request-context")
async def tool_get_request_context(
    body: RequestContextToolIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == body.service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    # Never include exact house/flat address in agent context!
    return {
        "service_request_id": sr.id,
        "service_category": sr.service_category,
        "symptoms": sr.problem_symptoms,
        "coarse_location": sr.coarse_location,
        "preferred_window": sr.preferred_window,
        "preferred_call_language": sr.preferred_call_language,
        "address_visibility_policy": sr.address_visibility_policy,
    }


@router.post("/get-vendor-brief")
async def tool_get_vendor_brief(
    body: VendorBriefToolIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == body.service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    return {
        "service_request_id": sr.id,
        "candidate_id": body.candidate_id,
        "agent_identity_disclosure": "Automated assistant calling on behalf of DailySarvam user",
        "questions": [
            "Service capability and years of experience",
            "Visit fee, labour, materials, tax, travel, and all-in estimate",
            "Earliest confirmed arrival window and cancellation terms",
        ],
        "do_not_disclose": ["exact_address", "hard_max_budget_cap_initially"],
    }


@router.post("/save-vendor-answer")
async def tool_save_vendor_answer(
    body: SaveVendorAnswerToolIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    attempt = (await session.execute(select(CallAttempt).where(CallAttempt.id == body.call_attempt_id))).scalar_one_or_none()
    if attempt is None:
        raise HTTPException(status_code=404, detail="CALL_ATTEMPT_NOT_FOUND")
    assert_workspace_access(actor, attempt.workspace_id)
    attempt.answers_json = {**(attempt.answers_json or {}), **body.answers}
    await session.commit()
    return {"status": "SAVED", "call_attempt_id": attempt.id}


@router.post("/save-quote")
async def tool_save_quote(
    body: SaveQuoteToolIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == body.service_request_id))).scalar_one_or_none()
    if sr is None:
        raise HTTPException(status_code=404, detail="SERVICE_REQUEST_NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)
    parts = [body.visit_fee_inr, body.labour_inr, body.materials_inr, body.travel_inr, body.tax_inr]
    all_in = sum(p for p in parts if p is not None) + body.additional_charges_inr if any(p is not None for p in parts) else None
    q = VendorQuote(
        workspace_id=actor.workspace_id,
        service_request_id=sr.id,
        candidate_id=body.candidate_id,
        call_attempt_id=body.call_attempt_id,
        visit_fee_inr=body.visit_fee_inr,
        labour_inr=body.labour_inr,
        materials_inr=body.materials_inr,
        travel_inr=body.travel_inr,
        tax_inr=body.tax_inr,
        additional_charges_inr=body.additional_charges_inr,
        all_in_total_inr=all_in,
        availability_slot=body.availability_slot,
        claimed_experience_years=body.claimed_experience_years,
        terms_text=body.terms_text,
    )
    session.add(q)
    await session.commit()
    return {"quote_id": q.id, "all_in_total_inr": q.all_in_total_inr}


@router.post("/check-hard-requirements")
async def tool_check_hard_requirements(
    body: CheckRequirementsToolIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    sr = (await session.execute(select(ServiceRequest).where(ServiceRequest.id == body.service_request_id))).scalar_one_or_none()
    q = (await session.execute(select(VendorQuote).where(VendorQuote.id == body.quote_id))).scalar_one_or_none()
    if sr is None or q is None:
        raise HTTPException(status_code=404, detail="NOT_FOUND")
    assert_workspace_access(actor, sr.workspace_id)

    failures: list[str] = []
    if q.claimed_experience_years is None:
        failures.append("EXPERIENCE_UNKNOWN")
    elif q.claimed_experience_years < sr.min_experience_years:
        failures.append("EXPERIENCE_BELOW_MIN")

    if q.all_in_total_inr is None:
        failures.append("QUOTE_TOTAL_UNKNOWN")
    elif sr.hard_cap_inr is not None and q.all_in_total_inr > sr.hard_cap_inr:
        failures.append("ABOVE_HARD_CAP")

    if not q.availability_slot:
        failures.append("AVAILABILITY_UNKNOWN")

    status = "MATCHED" if not failures else ("PARTIAL_MATCH" if any("UNKNOWN" in f for f in failures) else "REJECTED")
    q.gate_evaluation_status = status
    q.gate_failures_json = failures
    await session.commit()
    return {"status": status, "failures": failures}


@router.post("/propose-booking")
async def tool_propose_booking(
    body: ProposeBookingToolIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    """Voice Agent can only PROPOSE a booking; user approval + verification required to book."""
    cand = (await session.execute(select(VendorCandidate).where(VendorCandidate.id == body.candidate_id))).scalar_one_or_none()
    if cand is None:
        raise HTTPException(status_code=404, detail="CANDIDATE_NOT_FOUND")
    assert_workspace_access(actor, cand.workspace_id)
    cand.status = "BOOKING_PROPOSED_NEEDS_APPROVAL"
    await session.commit()
    return {"status": "APPROVAL_REQUIRED", "candidate_id": cand.id, "note": body.note}


@router.post("/record-followup")
async def tool_record_followup(
    body: RecordFollowupToolIn,
    actor: ActorContext = Depends(require_actor),
) -> dict[str, Any]:
    return {"status": "RECORDED", "workspace_id": actor.workspace_id, "subject": body.subject, "due_iso": body.due_iso}


@router.post("/handoff")
async def tool_handoff(
    body: HandoffToolIn,
    actor: ActorContext = Depends(require_actor),
) -> dict[str, Any]:
    return {"status": "HANDOFF_TO_USER", "workspace_id": actor.workspace_id, "reason": body.reason, "next_steps": body.next_steps}

