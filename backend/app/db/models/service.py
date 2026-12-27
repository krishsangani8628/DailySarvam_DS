# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Vendor discovery, sequential outbound calling, quotes, and booking ORM models."""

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
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import TimestampMixin, WorkspaceOwnedMixin, uuid_str


class Vendor(Base, TimestampMixin):
    __tablename__ = "vendors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    business_name: Mapped[str] = mapped_column(String(180), nullable=False)
    service_categories_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    coarse_area: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    city: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    phone_e164: Mapped[str | None] = mapped_column(String(32), nullable=True)
    phone_last4: Mapped[str | None] = mapped_column(String(8), nullable=True)
    claimed_experience_years: Mapped[float | None] = mapped_column(Float, nullable=True)
    rating: Mapped[float | None] = mapped_column(Float, nullable=True)
    review_count: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_test: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    suppressed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class VendorSource(Base, TimestampMixin):
    __tablename__ = "vendor_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id"), nullable=False, index=True)
    source_type: Mapped[str] = mapped_column(String(48), nullable=False)
    source_url_or_id: Mapped[str] = mapped_column(String(500), nullable=False)
    searched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    permissions_note: Mapped[str] = mapped_column(String(160), default="PUBLIC_LISTING", nullable=False)
    raw_provenance_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class ServiceRequest(Base, WorkspaceOwnedMixin):
    __tablename__ = "service_requests"
    __table_args__ = (Index("ix_srv_req_ws_status", "workspace_id", "status", "created_at"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=True)
    intake_item_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    service_category: Mapped[str] = mapped_column(String(64), nullable=False)
    problem_symptoms: Mapped[str] = mapped_column(Text, nullable=False)
    min_experience_years: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    budget_min_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    budget_max_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    hard_cap_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    search_radius_km: Mapped[float] = mapped_column(Float, default=10.0, nullable=False)
    coarse_location: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    location_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("locations.id"), nullable=True)
    preferred_window: Mapped[str | None] = mapped_column(String(120), nullable=True)
    mandatory_scope_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    preferences_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    address_visibility_policy: Mapped[str] = mapped_column(String(32), default="HIDDEN_UNTIL_BOOKING", nullable=False)
    call_permission_granted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    preferred_call_language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="DRAFT", nullable=False)


class VendorCandidate(Base, WorkspaceOwnedMixin):
    __tablename__ = "vendor_candidates"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    service_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("service_requests.id"), nullable=False, index=True)
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id"), nullable=False)
    distance_km: Mapped[float | None] = mapped_column(Float, nullable=True)
    rank_order: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    soft_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    gate_status: Mapped[str] = mapped_column(String(24), default="PENDING", nullable=False)
    gate_reasons_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="DISCOVERED", nullable=False)


class VendorCandidateEvidence(Base, TimestampMixin):
    __tablename__ = "vendor_candidate_evidence"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    candidate_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendor_candidates.id"), nullable=False, index=True)
    source_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendor_sources.id"), nullable=False)
    evidence_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class CallAttempt(Base, WorkspaceOwnedMixin):
    """Sequential call attempt with DB-enforced single active call guard per request & workspace."""
    __tablename__ = "call_attempts"
    __table_args__ = (
        Index("ix_call_attempts_provider_attempt", "provider", "provider_attempt_id"),
        Index(
            "uq_active_call_per_service_request",
            "service_request_id",
            unique=True,
            postgresql_where=text("status IN ('QUEUED', 'INITIATING', 'RINGING', 'CONNECTED')"),
            sqlite_where=text("status IN ('QUEUED', 'INITIATING', 'RINGING', 'CONNECTED')"),
        ),
        Index(
            "uq_active_call_per_workspace",
            "workspace_id",
            unique=True,
            postgresql_where=text("status IN ('QUEUED', 'INITIATING', 'RINGING', 'CONNECTED')"),
            sqlite_where=text("status IN ('QUEUED', 'INITIATING', 'RINGING', 'CONNECTED')"),
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    service_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("service_requests.id"), nullable=False, index=True)
    candidate_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendor_candidates.id"), nullable=False)
    provider: Mapped[str] = mapped_column(String(32), default="sarvam_voice_agents", nullable=False)
    provider_attempt_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    interaction_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    idempotency_key: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="QUEUED", nullable=False)
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    answers_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class CallEvent(Base, TimestampMixin):
    __tablename__ = "call_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    call_attempt_id: Mapped[str] = mapped_column(String(36), ForeignKey("call_attempts.id"), nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(48), nullable=False)
    payload_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class CallTranscript(Base, TimestampMixin):
    """Stores original-language transcript separately from Sarvam webhook English translation (en_text)."""
    __tablename__ = "call_transcripts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    call_attempt_id: Mapped[str] = mapped_column(String(36), ForeignKey("call_attempts.id"), nullable=False, index=True)
    source: Mapped[str] = mapped_column(String(48), nullable=False)  # sarvam_saaras_batch / webhook_en_translation
    original_language: Mapped[str] = mapped_column(String(16), nullable=False)
    original_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    english_translation_text: Mapped[str | None] = mapped_column(Text, nullable=True)


class CallRecording(Base, TimestampMixin):
    __tablename__ = "call_recordings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    call_attempt_id: Mapped[str] = mapped_column(String(36), ForeignKey("call_attempts.id"), nullable=False, index=True)
    storage_object_key: Mapped[str] = mapped_column(String(255), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(64), default="audio/wav", nullable=False)
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)


class VendorQuote(Base, WorkspaceOwnedMixin):
    __tablename__ = "vendor_quotes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    service_request_id: Mapped[str] = mapped_column(String(36), ForeignKey("service_requests.id"), nullable=False, index=True)
    candidate_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendor_candidates.id"), nullable=False)
    call_attempt_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("call_attempts.id"), nullable=True)
    visit_fee_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    labour_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    materials_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    travel_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    tax_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    additional_charges_inr: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    all_in_total_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    availability_slot: Mapped[str | None] = mapped_column(String(120), nullable=True)
    claimed_experience_years: Mapped[float | None] = mapped_column(Float, nullable=True)
    terms_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    gate_evaluation_status: Mapped[str] = mapped_column(String(32), default="PENDING", nullable=False)
    gate_failures_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)


class Booking(Base, WorkspaceOwnedMixin):
    __tablename__ = "bookings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    action_request_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("action_requests.id"), nullable=True)
    service_request_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("service_requests.id"), nullable=True)
    provider_adapter: Mapped[str] = mapped_column(String(64), nullable=False)
    provider_booking_ref: Mapped[str | None] = mapped_column(String(160), nullable=True)
    category: Mapped[str] = mapped_column(String(48), nullable=False)
    provider_name: Mapped[str] = mapped_column(String(180), nullable=False)
    slot_start: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    slot_end: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    timezone: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)
    visit_fee_inr: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    total_inr: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    taxes_inr: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    deposit_inr: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    cancellation_rules: Mapped[str] = mapped_column(Text, default="", nullable=False)
    exact_address_released: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PREVIEW", nullable=False)  # PREVIEW/APPROVED/CONFIRMED/CANCELLED

