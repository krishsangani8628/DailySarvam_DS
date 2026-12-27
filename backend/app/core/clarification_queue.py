# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Ranked missing-detail clarification queue (asks one focused question at a time)."""

from ..db.models.intake import ClarificationQueue, IntakeItem

FIELD_PRIORITY: dict[str, tuple[int, str]] = {
    "safety_confirmation": (100, "Is everyone safe right now, and has the main power/gas supply been turned off?"),
    "location": (90, "Which place is '{title}' for (e.g. Home, Office, Warehouse, School)?"),
    "work_details": (80, "What exact work is needed for '{title}'?"),
    "meeting_datetime": (75, "What date and time is '{title}' scheduled for?"),
    "budget_max": (60, "What is your maximum budget in ₹ for '{title}'?"),
}


def build_clarifications_for_item(
    *,
    batch_id: str,
    item: IntakeItem,
) -> list[ClarificationQueue]:
    entries: list[ClarificationQueue] = []
    for field in item.unknown_fields_json or []:
        prio, template = FIELD_PRIORITY.get(field, (40, f"Please share {field} for '{{title}}'."))
        entries.append(
            ClarificationQueue(
                workspace_id=item.workspace_id,
                batch_id=batch_id,
                item_id=item.id,
                field_name=field,
                reason=f"Missing required detail '{field}'",
                priority=prio + (20 if item.urgency in {"emergency", "high"} else 0),
                question_text=template.format(title=item.title),
            )
        )
    return entries


def pick_next_clarification(queue_rows: list[ClarificationQueue]) -> ClarificationQueue | None:
    unanswered = [q for q in queue_rows if q.answered_at is None]
    if not unanswered:
        return None
    unanswered.sort(key=lambda q: (-q.priority, q.created_at))
    return unanswered[0]

