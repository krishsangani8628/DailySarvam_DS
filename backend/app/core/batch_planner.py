# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Transparent batch prioritisation, concurrency grouping, and schedule-conflict checks."""

from typing import Any

from ..db.models.intake import ExecutionPlan, ExecutionPlanStep, IntakeItem, IntakeItemRelation

ACTION_TO_ADAPTER: dict[str, tuple[str, str, str, bool]] = {
    "HOME_SERVICE": ("service_discovery", "discover_vendors", "R0", False),
    "FAMILY_COMMITMENT": ("commitments", "schedule_commitment", "R1", False),
    "MEDICAL_DOCUMENT": ("medical", "prepare_document_analysis", "R1", False),
    "CONSUMER_COMPLAINT": ("complaints", "prepare_complaint_draft", "R1", False),
    "GENERAL_REQUEST": ("general", "prepare_action_plan", "R1", False),
}


def compute_priority(item: IntakeItem) -> tuple[int, str]:
    """Safety risk > deadline/time > delay consequence > readiness > user score."""
    if item.safety_flags_json:
        return 100, f"Safety hazard flagged: {', '.join(item.safety_flags_json)}"
    if item.preferred_date:
        return 85, f"Time-sensitive deadline ({item.preferred_date})"
    if item.urgency == "high":
        return 75, "High urgency issue"
    if not (item.unknown_fields_json or []):
        return max(item.priority_score, 65), "All required details present (ready)"
    return min(item.priority_score, 55), "Awaiting missing details"


def build_execution_plan(
    *,
    workspace_id: str,
    batch_id: str,
    batch_version: int,
    items: list[IntakeItem],
    relations: list[IntakeItemRelation],
) -> tuple[ExecutionPlan, list[ExecutionPlanStep]]:
    scored: list[tuple[int, IntakeItem]] = []
    for item in items:
        if item.status == "CANCELLED":
            continue
        score, reason = compute_priority(item)
        item.priority_score = score
        item.priority_reason = reason
        scored.append((score, item))

    scored.sort(key=lambda pair: (-pair[0], pair[1].sequence_index))

    ready_group: list[str] = []
    clarify_group: list[str] = []
    emergency_group: list[str] = []
    steps: list[ExecutionPlanStep] = []

    for _score, item in scored:
        if item.safety_flags_json:
            emergency_group.append(item.id)
        elif item.status in {"READY", "EXECUTING", "COMPLETED"} or not (item.unknown_fields_json or []):
            if item.status == "DRAFT":
                item.status = "READY"
            ready_group.append(item.id)
        else:
            clarify_group.append(item.id)

        adapter, action, risk_class, approval_req = ACTION_TO_ADAPTER.get(
            item.action_type, ("general", "prepare_action_plan", "R1", False)
        )
        steps.append(
            ExecutionPlanStep(
                workspace_id=workspace_id,
                plan_id="pending",
                item_id=item.id,
                adapter=adapter,
                action=action,
                approval_required=approval_req,
                risk_class=risk_class,
                idempotency_key=f"batch:{batch_id}:v{batch_version}:item:{item.id}:{action}",
                state="READY" if item.id in ready_group else ("EMERGENCY_TRIAGE" if item.id in emergency_group else "BLOCKED_CLARIFICATION"),
            )
        )

    conflicts = [
        {"type": r.relation_type, "source_item_id": r.source_item_id, "target_item_id": r.target_item_id, "explanation": r.explanation}
        for r in relations
        if r.relation_type in {"SCHEDULE_CONFLICT", "DEPENDENT_ON"}
    ]

    ordered_groups: list[dict[str, Any]] = []
    if emergency_group:
        ordered_groups.append({"group": "safety_triage_first", "concurrency": "immediate", "item_ids": emergency_group})
    if ready_group:
        ordered_groups.append({"group": "ready_parallel_discovery", "concurrency": "bounded_parallel", "item_ids": ready_group})
    if clarify_group:
        ordered_groups.append({"group": "awaiting_clarification", "concurrency": "blocked_until_answered", "item_ids": clarify_group})

    plan = ExecutionPlan(
        workspace_id=workspace_id,
        batch_id=batch_id,
        batch_version=batch_version,
        ordered_groups_json=ordered_groups,
        dependencies_json=conflicts,
        plan_state="ACTIVE",
    )
    return plan, steps

