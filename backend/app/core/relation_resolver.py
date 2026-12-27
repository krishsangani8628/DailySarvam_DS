# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Duplicate detection and explicit item relation analysis (Section 24.3 Stage 4)."""

import re
from dataclasses import dataclass

from ..modules.intake.schemas import DecomposedItemDraft


@dataclass(frozen=True)
class DetectedRelation:
    relation_type: str
    source_index: int
    target_index: int
    confidence: float
    explanation: str
    confirmation_state: str = "RELATED_UNCONFIRMED"


def _tokens(text: str) -> set[str]:
    return set(re.findall(r"[\w\u0A80-\u0AFF\u0900-\u097F]{2,}", (text or "").lower()))


def deduplicate_draft_items(items: list[DecomposedItemDraft]) -> tuple[list[DecomposedItemDraft], int]:
    """Merge obvious duplicate mentions of the exact same issue while preserving all source spans."""
    merged: list[DecomposedItemDraft] = []
    dup_count = 0
    for item in items:
        item_tokens = _tokens(item.problem_description)
        matched_idx: int | None = None
        for idx, existing in enumerate(merged):
            if existing.category != item.category:
                continue
            if existing.location_alias_hint != item.location_alias_hint:
                continue
            ex_tokens = _tokens(existing.problem_description)
            if not item_tokens or not ex_tokens:
                continue
            overlap = len(item_tokens & ex_tokens) / max(1, min(len(item_tokens), len(ex_tokens)))
            if overlap >= 0.75:
                matched_idx = idx
                break
        if matched_idx is not None:
            dup_count += 1
            merged[matched_idx].source_text_spans.extend(item.source_text_spans)
        else:
            merged.append(item)
    return merged, dup_count


def analyze_relations(items: list[DecomposedItemDraft]) -> list[DetectedRelation]:
    """Link possibly related symptoms (e.g. pipe leak + damp/ceiling) WITHOUT asserting causal proof."""
    relations: list[DetectedRelation] = []
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            a, b = items[i], items[j]
            cats = {a.category, b.category}
            if cats == {"PLUMBING", "INSPECTION_WATERPROOFING"}:
                relations.append(
                    DetectedRelation(
                        relation_type="POSSIBLY_CAUSALLY_RELATED",
                        source_index=i,
                        target_index=j,
                        confidence=0.65,
                        explanation="Dampness/ceiling damage may be related to plumbing leak; technician inspection required.",
                        confirmation_state="RELATED_UNCONFIRMED",
                    )
                )
            if a.location_alias_hint and b.location_alias_hint and a.location_alias_hint == b.location_alias_hint:
                relations.append(
                    DetectedRelation(
                        relation_type="SAME_LOCATION",
                        source_index=i,
                        target_index=j,
                        confidence=0.9,
                        explanation=f"Both refer to {a.location_alias_hint}.",
                        confirmation_state="USER_STATED",
                    )
                )
            if a.preferred_date and b.preferred_date and a.preferred_date == b.preferred_date:
                if a.time_window and b.time_window and a.time_window == b.time_window and a.category != b.category:
                    relations.append(
                        DetectedRelation(
                            relation_type="SCHEDULE_CONFLICT",
                            source_index=i,
                            target_index=j,
                            confidence=0.8,
                            explanation=f"Overlapping time window {a.time_window} on {a.preferred_date}.",
                            confirmation_state="NEEDS_USER_CHOICE",
                        )
                    )
    return relations

