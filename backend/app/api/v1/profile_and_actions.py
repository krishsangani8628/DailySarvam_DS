# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Profile, memory, requests, router/actions, and approvals endpoints (Section 7.3, 7.4, 7.11)."""

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.action_router import route_intent
from ...core.memory import create_memory_item, search_memory
from ...core.orchestrator import create_action_request_plan
from ...core.permissions import ActorContext, assert_workspace_access
from ...db.models.conversation import MemoryItem
from ...db.models.execution import ActionApproval, ActionRequest, ActionStep
from ...db.models.identity import UserProfile
from ...dependencies import db_session_dep, require_actor

profile_router = APIRouter(tags=["profile-memory"])
actions_router = APIRouter(tags=["actions-approvals"])


class ProfilePatchIn(BaseModel):
    full_name: str | None = Field(default=None, max_length=160)
    preferred_language: str | None = Field(default=None, max_length=16)
    coarse_city: str | None = Field(default=None, max_length=120)
    default_radius_km: float | None = Field(default=None, ge=1, le=50)


class MemoryCreateIn(BaseModel):
    category: str = Field(max_length=48)
    key: str = Field(max_length=120)
    value_json: dict[str, Any] = Field(default_factory=dict)
    source_type: str = Field(default="USER_STATED", max_length=32)
    source_ref: str | None = None


class MemorySearchIn(BaseModel):
    query: str = ""
    category: str | None = None


class RouterClassifyIn(BaseModel):
    text: str = Field(min_length=1)
    intent_hint: str | None = None


class ActionPlanIn(BaseModel):
    intent: str
    action_type: str = "prepare_action_plan"
    input_payload: dict[str, Any] = Field(default_factory=dict)


class ApprovalDecisionIn(BaseModel):
    decision: str = Field(pattern="^(APPROVED|REJECTED)$")


@profile_router.get("/profile")
async def get_profile(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    prof = (
        await session.execute(select(UserProfile).where(UserProfile.workspace_id == actor.workspace_id))
    ).scalar_one_or_none()
    if prof is None:
        prof = UserProfile(workspace_id=actor.workspace_id)
        session.add(prof)
        await session.commit()
    return {
        "id": prof.id,
        "full_name": prof.full_name,
        "preferred_language": prof.preferred_language,
        "coarse_city": prof.coarse_city,
        "default_radius_km": prof.default_radius_km,
        "vendor_contact_policy": prof.vendor_contact_policy,
    }


@profile_router.patch("/profile")
async def patch_profile(
    body: ProfilePatchIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    prof = (
        await session.execute(select(UserProfile).where(UserProfile.workspace_id == actor.workspace_id))
    ).scalar_one_or_none()
    if prof is None:
        prof = UserProfile(workspace_id=actor.workspace_id)
        session.add(prof)
    for k in ("full_name", "preferred_language", "coarse_city", "default_radius_km"):
        v = getattr(body, k)
        if v is not None:
            setattr(prof, k, v)
    await session.commit()
    return {"status": "UPDATED", "preferred_language": prof.preferred_language}


@profile_router.get("/memory")
async def list_memory(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = await search_memory(session, workspace_id=actor.workspace_id, query="")
    return [{"id": r.id, "category": r.category, "key": r.key, "value": r.value_json, "source_type": r.source_type} for r in rows]


@profile_router.post("/memory", status_code=status.HTTP_201_CREATED)
async def add_memory(
    body: MemoryCreateIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    item = await create_memory_item(
        session,
        workspace_id=actor.workspace_id,
        actor_id=actor.actor_id,
        category=body.category,
        key=body.key,
        value_json=body.value_json,
        source_type=body.source_type,
        source_ref=body.source_ref,
    )
    return {"id": item.id, "source_type": item.source_type}


@profile_router.post("/memory/search")
async def query_memory(
    body: MemorySearchIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = await search_memory(session, workspace_id=actor.workspace_id, query=body.query, category=body.category)
    return [{"id": r.id, "category": r.category, "key": r.key, "value": r.value_json, "source_type": r.source_type} for r in rows]


@profile_router.delete("/memory/{memory_id}")
async def delete_memory(
    memory_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    row = (await session.execute(select(MemoryItem).where(MemoryItem.id == memory_id))).scalar_one_or_none()
    if row is None:
        raise HTTPException(status_code=404, detail="MEMORY_NOT_FOUND")
    assert_workspace_access(actor, row.workspace_id)
    row.is_deleted = True
    await session.commit()
    return {"status": "DELETED"}


@actions_router.post("/router/classify")
async def classify_route(body: RouterClassifyIn, actor: ActorContext = Depends(require_actor)) -> dict[str, Any]:
    return {"workspace_id": actor.workspace_id, **route_intent(body.intent_hint or "GENERAL_REQUEST")}


@actions_router.post("/actions/plan", status_code=status.HTTP_201_CREATED)
async def plan_action(
    body: ActionPlanIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    req = await create_action_request_plan(
        session,
        workspace_id=actor.workspace_id,
        intent=body.intent,
        action_type=body.action_type,
        input_payload=body.input_payload,
    )
    return {"action_id": req.id, "status": req.status, "risk_class": req.risk_class}


@actions_router.get("/actions/{action_id}")
async def get_action(
    action_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    req = (await session.execute(select(ActionRequest).where(ActionRequest.id == action_id))).scalar_one_or_none()
    if req is None:
        raise HTTPException(status_code=404, detail="ACTION_NOT_FOUND")
    assert_workspace_access(actor, req.workspace_id)
    steps = (await session.execute(select(ActionStep).where(ActionStep.action_request_id == req.id))).scalars().all()
    return {
        "id": req.id,
        "intent": req.intent,
        "risk_class": req.risk_class,
        "status": req.status,
        "steps": [{"id": s.id, "adapter": s.adapter_name, "status": s.status} for s in steps],
    }


@actions_router.get("/approvals/pending")
async def list_pending_approvals(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = (
        await session.execute(
            select(ActionApproval).where(
                ActionApproval.workspace_id == actor.workspace_id,
                ActionApproval.status == "PENDING",
            )
        )
    ).scalars().all()
    return [{"id": r.id, "action_request_id": r.action_request_id, "risk_class": r.risk_class, "scope": r.scope, "summary": r.summary} for r in rows]


@actions_router.post("/approvals/{approval_id}/decision")
async def decide_approval(
    approval_id: str,
    body: ApprovalDecisionIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    app = (await session.execute(select(ActionApproval).where(ActionApproval.id == approval_id))).scalar_one_or_none()
    if app is None:
        raise HTTPException(status_code=404, detail="APPROVAL_NOT_FOUND")
    assert_workspace_access(actor, app.workspace_id)
    app.status = body.decision
    app.decided_by = actor.actor_id
    app.decided_at = datetime.now(timezone.utc)
    req = (await session.execute(select(ActionRequest).where(ActionRequest.id == app.action_request_id))).scalar_one_or_none()
    if req is not None:
        req.status = "READY" if body.decision == "APPROVED" else "CANCELLED"
    await session.commit()
    return {"approval_id": app.id, "status": app.status}

