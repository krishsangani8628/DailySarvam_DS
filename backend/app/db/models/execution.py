# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Action execution, approvals, browser runs, complaints, and evidence ORM models."""

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import TimestampMixin, WorkspaceOwnedMixin, uuid_str


class ActionRequest(Base, WorkspaceOwnedMixin):
    __tablename__ = "action_requests"
    __table_args__ = (Index("ix_action_req_ws_status_created", "workspace_id", "status", "created_at"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    conversation_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    intake_item_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    intent: Mapped[str] = mapped_column(String(48), nullable=False)
    risk_class: Mapped[str] = mapped_column(String(8), default="R1", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PREPARING", nullable=False)
    input_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    result_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    correlation_id: Mapped[str] = mapped_column(String(64), nullable=False)


class ActionPlan(Base, WorkspaceOwnedMixin):
    __tablename__ = "action_plans"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=False, index=True)
    steps_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    proposed_by: Mapped[str] = mapped_column(String(32), default="sarvam-105b", nullable=False)
    validated: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class ActionStep(Base, WorkspaceOwnedMixin):
    __tablename__ = "action_steps"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=False, index=True)
    step_order: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    adapter_name: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PREPARING", nullable=False)
    input_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    provider_ref: Mapped[str | None] = mapped_column(String(160), nullable=True)
    output_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    evidence_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class ActionApproval(Base, WorkspaceOwnedMixin):
    __tablename__ = "action_approvals"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=False, index=True)
    risk_class: Mapped[str] = mapped_column(String(8), nullable=False)
    scope: Mapped[str] = mapped_column(String(120), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="PENDING", nullable=False)  # PENDING/APPROVED/REJECTED
    decided_by: Mapped[str | None] = mapped_column(String(64), nullable=True)
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class ActionEvent(Base, WorkspaceOwnedMixin):
    __tablename__ = "action_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(48), nullable=False)
    payload_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class ActionEvidence(Base, WorkspaceOwnedMixin):
    __tablename__ = "action_evidence"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=False, index=True)
    evidence_type: Mapped[str] = mapped_column(String(48), nullable=False)
    provider_ref: Mapped[str | None] = mapped_column(String(160), nullable=True)
    object_key: Mapped[str | None] = mapped_column(String(255), nullable=True)
    payload_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class WebRun(Base, WorkspaceOwnedMixin):
    __tablename__ = "web_runs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=True)
    adapter_name: Mapped[str] = mapped_column(String(64), nullable=False)
    target_url: Mapped[str] = mapped_column(String(500), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PLANNED", nullable=False)
    preview_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    result_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    screenshot_key: Mapped[str | None] = mapped_column(String(255), nullable=True)
    trace_key: Mapped[str | None] = mapped_column(String(255), nullable=True)


class WebRunStep(Base, TimestampMixin):
    __tablename__ = "web_run_steps"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    web_run_id: Mapped[str] = mapped_column(String(36), ForeignKey("web_runs.id"), nullable=False, index=True)
    phase: Mapped[str] = mapped_column(String(48), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    detail_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class WebSession(Base, WorkspaceOwnedMixin):
    __tablename__ = "web_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    provider: Mapped[str] = mapped_column(String(64), nullable=False)
    encrypted_cookie_ref: Mapped[str] = mapped_column(Text, nullable=False)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Complaint(Base, WorkspaceOwnedMixin):
    __tablename__ = "complaints"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=True)
    jurisdiction: Mapped[str] = mapped_column(String(64), nullable=False)
    portal_adapter: Mapped[str] = mapped_column(String(64), nullable=False)
    subject: Mapped[str] = mapped_column(String(240), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    declaration_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="DRAFT", nullable=False)
    ticket_reference: Mapped[str | None] = mapped_column(String(120), nullable=True)


class ComplaintEvent(Base, TimestampMixin):
    __tablename__ = "complaint_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    complaint_id: Mapped[str] = mapped_column(String(36), ForeignKey("complaints.id"), nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(48), nullable=False)
    payload_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

