# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Jurisdiction-aware complaint & government portal routes (Section 6.7 & 7.8)."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.errors import ApprovalRequiredError
from ...core.observability import new_id
from ...core.permissions import ActorContext, assert_action_authorized, assert_workspace_access
from ...db.models.execution import Complaint, ComplaintEvent
from ...dependencies import db_session_dep, require_actor

router = APIRouter(prefix="/complaints", tags=["complaints"])

PORTAL_REGISTRY: dict[str, dict[str, str]] = {
    "isp_support": {"name": "ISP Customer Grievance Portal", "channel": "api_or_playwright"},
    "consumer_grievance": {"name": "National Consumer Helpline (NCH)", "channel": "portal_handoff"},
    "rbi_banking": {"name": "RBI CMS Ombudsman", "channel": "portal_handoff"},
    "municipal_civic": {"name": "Municipal Civic Grievance", "channel": "portal_adapter"},
    "cybercrime": {"name": "Cyber Crime Reporting Portal", "channel": "portal_handoff"},
}


class ComplaintCreateIn(BaseModel):
    jurisdiction: str = Field(default="consumer_grievance", max_length=64)
    subject: str = Field(min_length=3, max_length=240)
    description: str = Field(min_length=5, max_length=5000)


class ComplaintApproveIn(BaseModel):
    declaration_approved: bool = False


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_complaint(
    body: ComplaintCreateIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    portal = PORTAL_REGISTRY.get(body.jurisdiction, PORTAL_REGISTRY["consumer_grievance"])
    c = Complaint(
        workspace_id=actor.workspace_id,
        jurisdiction=body.jurisdiction,
        portal_adapter=portal["name"],
        subject=body.subject,
        description=body.description,
        status="DRAFT",
    )
    session.add(c)
    await session.flush()
    session.add(ComplaintEvent(complaint_id=c.id, event_type="CREATED", payload_json={"portal": portal["name"]}))
    await session.commit()
    return {"complaint_id": c.id, "portal_adapter": c.portal_adapter, "status": c.status}


@router.post("/{complaint_id}/prepare")
async def prepare_complaint(
    complaint_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    c = (await session.execute(select(Complaint).where(Complaint.id == complaint_id))).scalar_one_or_none()
    if c is None:
        raise HTTPException(status_code=404, detail="COMPLAINT_NOT_FOUND")
    assert_workspace_access(actor, c.workspace_id)
    c.status = "VALIDATED_DRAFT"
    await session.commit()
    return {"complaint_id": c.id, "status": c.status, "declaration_required": True}


@router.post("/{complaint_id}/approve")
async def approve_complaint(
    complaint_id: str,
    body: ComplaintApproveIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    c = (await session.execute(select(Complaint).where(Complaint.id == complaint_id))).scalar_one_or_none()
    if c is None:
        raise HTTPException(status_code=404, detail="COMPLAINT_NOT_FOUND")
    assert_workspace_access(actor, c.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=c.workspace_id,
        action_type="submit_complaint",
        approved=body.declaration_approved,
    )
    c.declaration_approved = True
    c.status = "APPROVED"
    await session.commit()
    return {"complaint_id": c.id, "status": c.status}


@router.post("/{complaint_id}/submit")
async def submit_complaint(
    complaint_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    c = (await session.execute(select(Complaint).where(Complaint.id == complaint_id))).scalar_one_or_none()
    if c is None:
        raise HTTPException(status_code=404, detail="COMPLAINT_NOT_FOUND")
    assert_workspace_access(actor, c.workspace_id)
    if not c.declaration_approved:
        raise ApprovalRequiredError("R2", "submit_complaint")
    c.status = "PREPARED_FOR_PORTAL_SUBMISSION"
    c.ticket_reference = new_id("CMP_DRAFT")
    session.add(
        ComplaintEvent(
            complaint_id=c.id,
            event_type="PREPARED",
            payload_json={"note": "Live external portal submission requires live portal adapter/OTP handoff"},
        )
    )
    await session.commit()
    return {"complaint_id": c.id, "status": c.status, "reference": c.ticket_reference}


@router.get("/{complaint_id}/status")
async def complaint_status(
    complaint_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    c = (await session.execute(select(Complaint).where(Complaint.id == complaint_id))).scalar_one_or_none()
    if c is None:
        raise HTTPException(status_code=404, detail="COMPLAINT_NOT_FOUND")
    assert_workspace_access(actor, c.workspace_id)
    return {"complaint_id": c.id, "status": c.status, "ticket_reference": c.ticket_reference}


@router.post("/{complaint_id}/escalate")
async def escalate_complaint(
    complaint_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    c = (await session.execute(select(Complaint).where(Complaint.id == complaint_id))).scalar_one_or_none()
    if c is None:
        raise HTTPException(status_code=404, detail="COMPLAINT_NOT_FOUND")
    assert_workspace_access(actor, c.workspace_id)
    c.status = "ESCALATION_PREPARED"
    await session.commit()
    return {"complaint_id": c.id, "status": c.status}

