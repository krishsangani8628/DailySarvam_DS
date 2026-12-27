# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Capture-to-batch orchestrator (Section 24.8) — never calls external providers directly."""

import os
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import get_settings
from ..db.models.identity import Location
from ..db.models.intake import (
    BatchEvent,
    IntakeBatch,
    IntakeItem,
    IntakeItemRelation,
)
from ..integrations.sarvam.chat import SarvamChatAdapter
from ..integrations.sarvam.client import SarvamClient
from ..integrations.sarvam.translate import get_language_capability
from .batch_planner import build_execution_plan
from .batch_reconciler import recompute_item_readiness, summarize_batch_counts
from .clarification_queue import build_clarifications_for_item
from .problem_decomposer import decompose_with_sarvam_or_fallback
from .relation_resolver import analyze_relations, deduplicate_draft_items


async def _load_workspace_location_map(session: AsyncSession, workspace_id: str) -> dict[str, Location]:
    rows = (
        await session.execute(select(Location).where(Location.workspace_id == workspace_id))
    ).scalars().all()
    mapping: dict[str, Location] = {}
    for loc in rows:
        mapping[loc.alias.lower()] = loc
        mapping[loc.location_type.lower()] = loc
    return mapping


async def create_and_decompose_batch(
    session: AsyncSession,
    *,
    workspace_id: str,
    original_message: str,
    language: str = "gu",
    timezone: str = "Asia/Kolkata",
    conversation_id: str | None = None,
    transcription_provider: str | None = None,
    model_version: str | None = None,
    transcription_confidence: float | None = None,
    auto_decompose: bool = True,
) -> dict[str, Any]:
    lang_cap = get_language_capability(language)
    batch = IntakeBatch(
        workspace_id=workspace_id,
        conversation_id=conversation_id,
        original_message=original_message,
        detected_language=language,
        code_switching_detected=any(ord(c) > 127 for c in original_message) and any("a" <= c.lower() <= "z" for c in original_message),
        transcription_provider=transcription_provider,
        model_version=model_version,
        transcription_confidence=transcription_confidence,
        batch_state="DRAFT",
    )
    session.add(batch)
    await session.flush()

    session.add(
        BatchEvent(
            workspace_id=workspace_id,
            batch_id=batch.id,
            event_type="BATCH_CAPTURED",
            payload_json={"language": language, "capability_status": lang_cap["status"]},
        )
    )

    if not auto_decompose:
        await session.commit()
        return {"batch_id": batch.id, "language_capability": lang_cap, "items": []}

    return await decompose_existing_batch(session, batch=batch, text=original_message, language=language, timezone=timezone)


async def decompose_existing_batch(
    session: AsyncSession,
    *,
    batch: IntakeBatch,
    text: str,
    language: str = "gu",
    timezone: str = "Asia/Kolkata",
    append_mode: bool = False,
    chat_adapter: SarvamChatAdapter | None = None,
) -> dict[str, Any]:
    active_adapter = chat_adapter
    if active_adapter is None and "PYTEST_VERSION" not in os.environ:
        settings = get_settings()
        if settings.SARVAM_API_KEY.strip():
            active_adapter = SarvamChatAdapter(SarvamClient(settings=settings))
    drafts, provider_used = await decompose_with_sarvam_or_fallback(
        text,
        language=language,
        timezone=timezone,
        chat_adapter=active_adapter,
    )
    deduped, dup_merged_count = deduplicate_draft_items(drafts)
    relations_raw = analyze_relations(deduped)
    loc_map = await _load_workspace_location_map(session, batch.workspace_id)

    existing_items = (
        await session.execute(
            select(IntakeItem).where(IntakeItem.batch_id == batch.id).order_by(IntakeItem.sequence_index)
        )
    ).scalars().all()
    next_seq = (existing_items[-1].sequence_index + 1) if existing_items else 1

    created_items: list[IntakeItem] = []
    for draft in deduped:
        loc_obj = loc_map.get((draft.location_alias_hint or "").lower()) if draft.location_alias_hint else None
        unknowns = list(draft.unknown_fields)
        if loc_obj is not None and "location" in unknowns:
            unknowns = [u for u in unknowns if u != "location"]

        item = IntakeItem(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            sequence_index=next_seq,
            title=draft.title,
            problem_description=draft.problem_description,
            requested_outcome=draft.requested_outcome,
            category=draft.category,
            subcategory=draft.subcategory,
            action_type=draft.action_type,
            symptoms_json=draft.symptoms,
            assets_json=draft.assets,
            people_json=draft.people,
            mentioned_services_json=draft.mentioned_services,
            location_ref=loc_obj.id if loc_obj else None,
            location_alias_hint=draft.location_alias_hint,
            urgency=draft.urgency,
            safety_flags_json=draft.safety_flags,
            budget_min_paise=draft.budget_min_paise,
            budget_max_paise=draft.budget_max_paise,
            experience_min_years=draft.experience_min_years,
            radius_km=draft.radius_km,
            preferred_date=draft.preferred_date,
            original_date_phrase=draft.original_date_phrase,
            time_window=draft.time_window,
            mandatory_constraints_json=draft.mandatory_constraints,
            preferences_json=draft.preferences,
            unknown_fields_json=unknowns,
            source_text_spans_json=draft.source_text_spans,
            extraction_status=provider_used,
        )
        await recompute_item_readiness(item)
        session.add(item)
        await session.flush()
        created_items.append(item)
        next_seq += 1

        for clar in build_clarifications_for_item(batch_id=batch.id, item=item):
            session.add(clar)

    rel_records: list[IntakeItemRelation] = []
    for rel in relations_raw:
        if rel.source_index < len(created_items) and rel.target_index < len(created_items):
            rec = IntakeItemRelation(
                workspace_id=batch.workspace_id,
                batch_id=batch.id,
                relation_type=rel.relation_type,
                source_item_id=created_items[rel.source_index].id,
                target_item_id=created_items[rel.target_index].id,
                confidence=rel.confidence,
                explanation=rel.explanation,
                confirmation_state=rel.confirmation_state,
            )
            session.add(rec)
            rel_records.append(rec)

    all_items = [*existing_items, *created_items]
    all_rels = (
        await session.execute(select(IntakeItemRelation).where(IntakeItemRelation.batch_id == batch.id))
    ).scalars().all()
    if not all_rels:
        all_rels = rel_records

    if append_mode:
        batch.version += 1
    batch.batch_state = "ORGANISED"
    counts = summarize_batch_counts(all_items)
    batch.summary_text = (
        f"Found {counts['total']} item(s): {counts['ready']} ready, "
        f"{counts['needs_clarification']} awaiting details, {counts['needs_triage']} urgent triage."
    )

    plan, steps = build_execution_plan(
        workspace_id=batch.workspace_id,
        batch_id=batch.id,
        batch_version=batch.version,
        items=all_items,
        relations=list(all_rels),
    )
    session.add(plan)
    await session.flush()
    for step in steps:
        step.plan_id = plan.id
        session.add(step)

    session.add(
        BatchEvent(
            workspace_id=batch.workspace_id,
            batch_id=batch.id,
            event_type="BATCH_APPENDED" if append_mode else "BATCH_DECOMPOSED",
            payload_json={
                "items_added": len(created_items),
                "duplicates_merged": dup_merged_count,
                "batch_version": batch.version,
                "provider": provider_used,
            },
        )
    )
    await session.commit()
    return {
        "batch_id": batch.id,
        "version": batch.version,
        "batch_state": batch.batch_state,
        "summary": batch.summary_text,
        "counts": counts,
        "duplicates_merged": dup_merged_count,
        "plan_id": plan.id,
        "language_capability": get_language_capability(batch.detected_language),
    }
