# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Section 24 multi-problem intake batch, items, relations, execution plans, and clarification models."""

from datetime import datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import WorkspaceOwnedMixin, uuid_str


class IntakeBatch(Base, WorkspaceOwnedMixin):
    __tablename__ = "intake_batches"
    __table_args__ = (Index("ix_intake_batches_ws_state", "workspace_id", "batch_state", "created_at"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    conversation_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("conversations.id"), nullable=True)
    original_message: Mapped[str] = mapped_column(Text, nullable=False)
    detected_language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)
    language_segments_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    code_switching_detected: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    transcription_provider: Mapped[str | None] = mapped_column(String(32), nullable=True)
    model_version: Mapped[str | None] = mapped_column(String(64), nullable=True)
    transcription_confidence: Mapped[float | None] = mapped_column(Float, nullable=True)
    batch_state: Mapped[str] = mapped_column(String(32), default="DRAFT", nullable=False)
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    summary_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    summary_confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class IntakeItem(Base, WorkspaceOwnedMixin):
    __tablename__ = "intake_items"
    __table_args__ = (
        UniqueConstraint("batch_id", "sequence_index", name="uq_intake_batch_seq"),
        Index("ix_intake_items_ws_status_prio", "workspace_id", "status", "priority_score"),
        Index("ix_intake_items_batch_status", "batch_id", "status"),
        Index("ix_intake_items_loc_status", "location_ref", "status"),
        Index("ix_intake_items_due_status", "due_at", "status"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    batch_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_batches.id"), nullable=False)
    sequence_index: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    problem_description: Mapped[str] = mapped_column(Text, nullable=False)
    requested_outcome: Mapped[str] = mapped_column(Text, default="", nullable=False)
    category: Mapped[str] = mapped_column(String(48), default="GENERAL_REQUEST", nullable=False)
    subcategory: Mapped[str | None] = mapped_column(String(64), nullable=True)
    action_type: Mapped[str] = mapped_column(String(48), default="GENERAL_REQUEST", nullable=False)
    symptoms_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    assets_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    people_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    mentioned_services_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    location_ref: Mapped[str | None] = mapped_column(String(36), ForeignKey("locations.id"), nullable=True)
    location_alias_hint: Mapped[str | None] = mapped_column(String(80), nullable=True)
    urgency: Mapped[str] = mapped_column(String(24), default="normal", nullable=False)
    priority_score: Mapped[int] = mapped_column(Integer, default=50, nullable=False)
    priority_reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
    safety_flags_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    impact: Mapped[str | None] = mapped_column(String(120), nullable=True)
    budget_min_paise: Mapped[int | None] = mapped_column(Integer, nullable=True)
    budget_max_paise: Mapped[int | None] = mapped_column(Integer, nullable=True)
    currency: Mapped[str] = mapped_column(String(8), default="INR", nullable=False)
    experience_min_years: Mapped[int | None] = mapped_column(Integer, nullable=True)
    radius_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    preferred_date: Mapped[str | None] = mapped_column(String(40), nullable=True)
    original_date_phrase: Mapped[str | None] = mapped_column(String(80), nullable=True)
    time_window: Mapped[str | None] = mapped_column(String(80), nullable=True)
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    mandatory_constraints_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    preferences_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    dependencies_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    related_item_ids_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    unknown_fields_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    clarification_status: Mapped[str] = mapped_column(String(32), default="COMPLETE", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="DRAFT", nullable=False)
    source_message_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    source_text_spans_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    source_audio_time_spans_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    extraction_status: Mapped[str] = mapped_column(String(32), default="EXTRACTED", nullable=False)
    user_confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    action_request_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    evidence_summary_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class IntakeItemRelation(Base, WorkspaceOwnedMixin):
    __tablename__ = "intake_item_relations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    batch_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_batches.id"), nullable=False, index=True)
    relation_type: Mapped[str] = mapped_column(String(48), nullable=False)  # SAME_ISSUE_DUPLICATE, POSSIBLY_CAUSALLY_RELATED, SAME_LOCATION, SAME_ASSET, DEPENDENT_ON, SCHEDULE_CONFLICT, UNRELATED
    source_item_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_items.id"), nullable=False)
    target_item_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_items.id"), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, default=0.5, nullable=False)
    explanation: Mapped[str] = mapped_column(Text, default="", nullable=False)
    confirmation_state: Mapped[str] = mapped_column(String(32), default="RELATED_UNCONFIRMED", nullable=False)


class ExecutionPlan(Base, WorkspaceOwnedMixin):
    __tablename__ = "execution_plans"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    batch_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_batches.id"), nullable=False, index=True)
    batch_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    ordered_groups_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    dependencies_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    plan_state: Mapped[str] = mapped_column(String(32), default="ACTIVE", nullable=False)


class ExecutionPlanStep(Base, WorkspaceOwnedMixin):
    __tablename__ = "execution_plan_steps"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    plan_id: Mapped[str] = mapped_column(String(36), ForeignKey("execution_plans.id"), nullable=False, index=True)
    item_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_items.id"), nullable=False, index=True)
    adapter: Mapped[str] = mapped_column(String(64), nullable=False)
    action: Mapped[str] = mapped_column(String(64), nullable=False)
    prerequisite_step_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    approval_required: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    risk_class: Mapped[str] = mapped_column(String(8), default="R0", nullable=False)
    idempotency_key: Mapped[str] = mapped_column(String(120), nullable=False)
    state: Mapped[str] = mapped_column(String(32), default="PENDING", nullable=False)


class ClarificationQueue(Base, WorkspaceOwnedMixin):
    __tablename__ = "clarification_queue"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    batch_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_batches.id"), nullable=False, index=True)
    item_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_items.id"), nullable=False, index=True)
    field_name: Mapped[str] = mapped_column(String(64), nullable=False)
    reason: Mapped[str] = mapped_column(String(255), nullable=False)
    priority: Mapped[int] = mapped_column(Integer, default=50, nullable=False)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    answer_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    asked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    answered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class BatchEvent(Base, WorkspaceOwnedMixin):
    __tablename__ = "batch_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    batch_id: Mapped[str] = mapped_column(String(36), ForeignKey("intake_batches.id"), nullable=False, index=True)
    item_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("intake_items.id"), nullable=True)
    event_type: Mapped[str] = mapped_column(String(48), nullable=False)
    payload_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
