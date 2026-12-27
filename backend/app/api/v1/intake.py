# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Section 24.9 multi-problem intake batch and item API endpoints."""

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.batch_planner import build_execution_plan
from ...core.batch_reconciler import (
    apply_item_cancellation,
    get_batch_or_404,
    get_item_or_404,
    merge_items,
    recompute_item_readiness,
    summarize_batch_counts,
    verify_batch_optimistic_version,
)
from ...core.clarification_queue import pick_next_clarification
from ...core.intake_orchestrator import create_and_decompose_batch, decompose_existing_batch
from ...core.outbox import enqueue_outbox_event
from ...core.permissions import ActorContext, assert_workspace_access
from ...db.models.intake import (
    BatchEvent,
    ClarificationQueue,
    ExecutionPlan,
    ExecutionPlanStep,
    IntakeItem,
)
from ...dependencies import db_session_dep, require_actor
from ...modules.intake.repository import fetch_batch_bundle
from ...modules.intake.schemas import (
    BatchAppendMessageIn,
    BatchConfirmIn,
    BatchCreateIn,
    ClarificationAnswerIn,
    IntakeItemCreateIn,
    IntakeItemPatchIn,
    ItemMergeIn,
    ItemPrioritiseIn,
    ItemSplitIn,
)

router = APIRouter(prefix="/intake", tags=["intake"])


def _serialize_item(it: IntakeItem) -> dict[str, Any]:
    """Serialize IntakeItem without ever exposing private_location_secrets."""
    return {
        "id": it.id,
        "batch_id": it.batch_id,
        "sequence_index": it.sequence_index,
        "title": it.title,
        "problem_description": it.problem_description,
        "requested_outcome": it.requested_outcome,
        "category": it.category,
        "action_type": it.action_type,
        "symptoms": it.symptoms_json,
        "assets": it.assets_json,
        "location_ref": it.location_ref,
        "location_alias_hint": it.location_alias_hint,
        "urgency": it.urgency,
        "priority_score": it.priority_score,
        "priority_reason": it.priority_reason,
        "safety_flags": it.safety_flags_json,
        "budget_min_paise": it.budget_min_paise,
        "budget_max_paise": it.budget_max_paise,
        "currency": it.currency,
        "experience_min_years": it.experience_min_years,
        "preferred_date": it.preferred_date,
        "original_date_phrase": it.original_date_phrase,
        "time_window": it.time_window,
        "unknown_fields": it.unknown_fields_json,
        "clarification_status": it.clarification_status,
        "status": it.status,
        "source_text_spans": it.source_text_spans_json,
        "extraction_status": it.extraction_status,
    }


@router.post("/batches", status_code=status.HTTP_201_CREATED)
async def create_intake_batch(
    body: BatchCreateIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await create_and_decompose_batch(
        session,
        workspace_id=actor.workspace_id,
        original_message=body.original_message,
        language=body.language,
        timezone=body.timezone,
        conversation_id=body.conversation_id,
        transcription_provider=body.transcription_provider,
        model_version=body.model_version,
        transcription_confidence=body.transcription_confidence,
        auto_decompose=body.auto_decompose,
    )


@router.get("/batches/{batch_id}")
async def get_intake_batch(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch, items, rels, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    return {
        "id": batch.id,
        "workspace_id": batch.workspace_id,
        "original_message": batch.original_message,
        "detected_language": batch.detected_language,
        "code_switching_detected": batch.code_switching_detected,
        "batch_state": batch.batch_state,
        "version": batch.version,
        "summary": batch.summary_text,
        "items": [_serialize_item(it) for it in items],
        "relations": [
            {
                "id": r.id,
                "relation_type": r.relation_type,
                "source_item_id": r.source_item_id,
                "target_item_id": r.target_item_id,
                "explanation": r.explanation,
                "confirmation_state": r.confirmation_state,
            }
            for r in rels
        ],
    }


@router.patch("/batches/{batch_id}")
async def patch_intake_batch(
    batch_id: str,
    body: BatchConfirmIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch = await get_batch_or_404(session, batch_id)
    assert_workspace_access(actor, batch.workspace_id)
    if body.notes:
        batch.summary_text = body.notes
    batch.version += 1
    await session.commit()
    return {"batch_id": batch.id, "version": batch.version, "summary": batch.summary_text}


@router.post("/batches/{batch_id}/append-message")
async def append_message_to_batch(
    batch_id: str,
    body: BatchAppendMessageIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch = await get_batch_or_404(session, batch_id)
    assert_workspace_access(actor, batch.workspace_id)
    await verify_batch_optimistic_version(batch, body.expected_version)
    return await decompose_existing_batch(
        session,
        batch=batch,
        text=body.message,
        language=body.language,
        append_mode=True,
    )


@router.post("/batches/{batch_id}/decompose")
async def decompose_batch(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch = await get_batch_or_404(session, batch_id)
    assert_workspace_access(actor, batch.workspace_id)
    return await decompose_existing_batch(
        session, batch=batch, text=batch.original_message, language=batch.detected_language
    )


@router.post("/batches/{batch_id}/confirm-summary")
async def confirm_batch_summary(
    batch_id: str,
    body: BatchConfirmIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch = await get_batch_or_404(session, batch_id)
    assert_workspace_access(actor, batch.workspace_id)
    batch.summary_confirmed_at = datetime.now(timezone.utc) if body.approved else None
    batch.batch_state = "CONFIRMED" if body.approved else "DRAFT"
    batch.version += 1
    session.add(
        BatchEvent(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            event_type="CONFIRM_BATCH",
            payload_json={"approved": body.approved, "version": batch.version},
        )
    )
    await session.commit()
    return {"batch_id": batch.id, "batch_state": batch.batch_state, "version": batch.version}


@router.get("/batches/{batch_id}/items")
async def list_batch_items(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch, items, _, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    return {"batch_id": batch.id, "items": [_serialize_item(it) for it in items]}


@router.post("/batches/{batch_id}/items", status_code=status.HTTP_201_CREATED)
async def add_batch_item(
    batch_id: str,
    body: IntakeItemCreateIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch, items, _, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    next_seq = (items[-1].sequence_index + 1) if items else 1
    it = IntakeItem(
        workspace_id=batch.workspace_id,
        batch_id=batch.id,
        sequence_index=next_seq,
        title=body.title,
        problem_description=body.problem_description,
        requested_outcome=body.requested_outcome,
        category=body.category,
        action_type=body.action_type,
        location_alias_hint=body.location_alias_hint,
        budget_max_paise=body.budget_max_paise,
        experience_min_years=body.experience_min_years,
        preferred_date=body.preferred_date,
        time_window=body.time_window,
    )
    await recompute_item_readiness(it)
    session.add(it)
    batch.version += 1
    await session.commit()
    return _serialize_item(it)


@router.patch("/items/{item_id}")
async def patch_item(
    item_id: str,
    body: IntakeItemPatchIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    it = await get_item_or_404(session, item_id)
    assert_workspace_access(actor, it.workspace_id)
    batch = await get_batch_or_404(session, it.batch_id)
    await verify_batch_optimistic_version(batch, body.expected_batch_version)

    for fld in ("title", "problem_description", "category", "location_ref", "location_alias_hint", "budget_min_paise", "budget_max_paise", "experience_min_years", "preferred_date", "time_window"):
        val = getattr(body, fld)
        if val is not None:
            setattr(it, fld, val)
    if body.location_ref or body.location_alias_hint:
        it.unknown_fields_json = [u for u in (it.unknown_fields_json or []) if u != "location"]
    if body.budget_max_paise is not None:
        it.unknown_fields_json = [u for u in (it.unknown_fields_json or []) if u != "budget_max"]
    await recompute_item_readiness(it)
    batch.version += 1
    session.add(
        BatchEvent(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            item_id=it.id,
            event_type="UPDATE_ITEM",
            payload_json={"batch_version": batch.version},
        )
    )
    await session.commit()
    return _serialize_item(it)


@router.post("/items/{item_id}/split")
async def split_item(
    item_id: str,
    body: ItemSplitIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    it = await get_item_or_404(session, item_id)
    assert_workspace_access(actor, it.workspace_id)
    batch, items, _, _ = await fetch_batch_bundle(session, batch_id=it.batch_id)
    assert batch is not None
    next_seq = (items[-1].sequence_index + 1) if items else 1
    it.status = "CANCELLED"
    created: list[dict[str, Any]] = []
    for part in body.parts:
        child = IntakeItem(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            sequence_index=next_seq,
            title=part.title,
            problem_description=part.problem_description,
            category=part.category,
            action_type=part.action_type,
            location_alias_hint=part.location_alias_hint,
        )
        await recompute_item_readiness(child)
        session.add(child)
        await session.flush()
        created.append(_serialize_item(child))
        next_seq += 1
    batch.version += 1
    await session.commit()
    return {"split_from": item_id, "created": created, "batch_version": batch.version}


@router.post("/items/{item_id}/merge")
async def merge_item(
    item_id: str,
    body: ItemMergeIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    src = await get_item_or_404(session, item_id)
    tgt = await get_item_or_404(session, body.target_item_id)
    assert_workspace_access(actor, src.workspace_id)
    assert_workspace_access(actor, tgt.workspace_id)
    batch = await get_batch_or_404(session, src.batch_id)
    merged = await merge_items(session, batch=batch, source_item=src, target_item=tgt)
    await session.commit()
    return {"merged_into": _serialize_item(merged), "batch_version": batch.version}


@router.post("/items/{item_id}/cancel")
async def cancel_item(
    item_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    it = await get_item_or_404(session, item_id)
    assert_workspace_access(actor, it.workspace_id)
    batch = await get_batch_or_404(session, it.batch_id)
    await apply_item_cancellation(session, batch=batch, item=it)
    await session.commit()
    return {"item_id": it.id, "status": it.status, "batch_version": batch.version}


@router.post("/items/{item_id}/prioritise")
async def prioritise_item(
    item_id: str,
    body: ItemPrioritiseIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    it = await get_item_or_404(session, item_id)
    assert_workspace_access(actor, it.workspace_id)
    if not it.safety_flags_json:
        it.priority_score = body.priority_score
        it.priority_reason = body.reason
    batch = await get_batch_or_404(session, it.batch_id)
    batch.version += 1
    await session.commit()
    return _serialize_item(it)


@router.get("/batches/{batch_id}/clarifications/next")
async def get_next_clarification(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch = await get_batch_or_404(session, batch_id)
    assert_workspace_access(actor, batch.workspace_id)
    rows = (
        await session.execute(select(ClarificationQueue).where(ClarificationQueue.batch_id == batch_id))
    ).scalars().all()
    nxt = pick_next_clarification(list(rows))
    if nxt is None:
        return {"pending": False, "question": None}
    if nxt.asked_at is None:
        nxt.asked_at = datetime.now(timezone.utc)
        await session.commit()
    return {
        "pending": True,
        "clarification_id": nxt.id,
        "item_id": nxt.item_id,
        "field_name": nxt.field_name,
        "priority": nxt.priority,
        "question_text": nxt.question_text,
    }


@router.post("/items/{item_id}/clarifications/answer")
async def answer_clarification(
    item_id: str,
    body: ClarificationAnswerIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    it = await get_item_or_404(session, item_id)
    assert_workspace_access(actor, it.workspace_id)
    clars = (
        await session.execute(
            select(ClarificationQueue).where(
                ClarificationQueue.item_id == it.id,
                ClarificationQueue.field_name == body.field_name,
                ClarificationQueue.answered_at.is_(None),
            )
        )
    ).scalars().all()
    for c in clars:
        c.answer_text = body.answer_text
        c.answered_at = datetime.now(timezone.utc)

    if body.location_ref:
        it.location_ref = body.location_ref
    elif body.field_name == "location":
        it.location_alias_hint = body.answer_text
    if body.budget_max_paise is not None:
        it.budget_max_paise = body.budget_max_paise
    if body.preferred_date:
        it.preferred_date = body.preferred_date
    if body.time_window:
        it.time_window = body.time_window

    it.unknown_fields_json = [u for u in (it.unknown_fields_json or []) if u != body.field_name]
    await recompute_item_readiness(it)
    batch = await get_batch_or_404(session, it.batch_id)
    batch.version += 1
    await session.commit()
    return _serialize_item(it)


@router.post("/batches/{batch_id}/plan")
async def generate_batch_plan(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch, items, rels, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    plan, steps = build_execution_plan(
        workspace_id=batch.workspace_id,
        batch_id=batch.id,
        batch_version=batch.version,
        items=items,
        relations=rels,
    )
    session.add(plan)
    await session.flush()
    for s in steps:
        s.plan_id = plan.id
        session.add(s)
    await session.commit()
    return {"plan_id": plan.id, "batch_version": plan.batch_version, "groups": plan.ordered_groups_json}


@router.get("/batches/{batch_id}/plan")
async def get_batch_plan(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch = await get_batch_or_404(session, batch_id)
    assert_workspace_access(actor, batch.workspace_id)
    plan = (
        await session.execute(
            select(ExecutionPlan).where(ExecutionPlan.batch_id == batch_id).order_by(ExecutionPlan.created_at.desc())
        )
    ).scalars().first()
    if plan is None:
        raise HTTPException(status_code=404, detail="PLAN_NOT_FOUND")
    steps = (
        await session.execute(select(ExecutionPlanStep).where(ExecutionPlanStep.plan_id == plan.id))
    ).scalars().all()
    return {
        "plan_id": plan.id,
        "batch_version": plan.batch_version,
        "groups": plan.ordered_groups_json,
        "conflicts": plan.dependencies_json,
        "steps": [{"id": s.id, "item_id": s.item_id, "adapter": s.adapter, "action": s.action, "state": s.state} for s in steps],
    }


@router.post("/batches/{batch_id}/execute-ready")
async def execute_ready_items(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    """Dispatch ONLY ready items; clarification-pending items remain unblocked independently."""
    batch, items, _, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    dispatched: list[str] = []
    for it in items:
        if it.status == "READY":
            it.status = "EXECUTING"
            await enqueue_outbox_event(
                session,
                workspace_id=batch.workspace_id,
                event_type="intake.item_ready_dispatch",
                aggregate_type="intake_item",
                aggregate_id=it.id,
                payload={"batch_id": batch.id, "action_type": it.action_type, "category": it.category},
            )
            dispatched.append(it.id)
    await session.commit()
    return {"batch_id": batch.id, "dispatched_item_ids": dispatched, "counts": summarize_batch_counts(items)}


@router.get("/batches/{batch_id}/progress")
async def get_batch_progress(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch, items, _, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    return {
        "batch_id": batch.id,
        "version": batch.version,
        "counts": summarize_batch_counts(items),
        "items": [{"id": it.id, "title": it.title, "status": it.status, "location": it.location_alias_hint} for it in items],
    }


@router.get("/batches/{batch_id}/summary")
async def get_batch_summary(
    batch_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    batch, items, rels, _ = await fetch_batch_bundle(session, batch_id=batch_id)
    if batch is None:
        raise HTTPException(status_code=404, detail="BATCH_NOT_FOUND")
    assert_workspace_access(actor, batch.workspace_id)
    grouped: dict[str, list[dict[str, Any]]] = {}
    for it in items:
        if it.status == "CANCELLED":
            continue
        site = it.location_alias_hint or "Unassigned Site"
        grouped.setdefault(site, []).append(_serialize_item(it))
    return {
        "batch_id": batch.id,
        "summary": batch.summary_text,
        "counts": summarize_batch_counts(items),
        "grouped_by_site": grouped,
        "relation_count": len(rels),
    }

