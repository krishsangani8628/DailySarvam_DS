# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Documents, Document AI async jobs, and evidence-aware Medical ORM models."""

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import WorkspaceOwnedMixin, uuid_str


class Document(Base, WorkspaceOwnedMixin):
    __tablename__ = "documents"
    __table_args__ = (Index("ix_documents_ws_created", "workspace_id", "created_at"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    owner_actor_id: Mapped[str] = mapped_column(String(64), nullable=False)
    filename: Mapped[str] = mapped_column(String(240), nullable=False)
    mime_type: Mapped[str] = mapped_column(String(80), nullable=False)
    document_type: Mapped[str] = mapped_column(String(48), default="general", nullable=False)
    storage_object_key: Mapped[str] = mapped_column(String(255), nullable=False)
    is_sensitive_medical: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    retention_deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class DocumentJob(Base, WorkspaceOwnedMixin):
    __tablename__ = "document_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    document_id: Mapped[str] = mapped_column(String(36), ForeignKey("documents.id"), nullable=False, index=True)
    job_kind: Mapped[str] = mapped_column(String(32), nullable=False)  # parse / extract / split / classify / translate
    provider_job_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    model_id: Mapped[str] = mapped_column(String(64), default="sarvam-vision-v1", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="QUEUED", nullable=False)
    schema_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class DocumentExtraction(Base, WorkspaceOwnedMixin):
    __tablename__ = "document_extractions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    document_id: Mapped[str] = mapped_column(String(36), ForeignKey("documents.id"), nullable=False, index=True)
    document_job_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("document_jobs.id"), nullable=True)
    page_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    provenance_coords_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    extracted_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    validation_state: Mapped[str] = mapped_column(String(32), default="UNCONFIRMED", nullable=False)


class MedicalReport(Base, WorkspaceOwnedMixin):
    __tablename__ = "medical_reports"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    document_id: Mapped[str] = mapped_column(String(36), ForeignKey("documents.id"), nullable=False, index=True)
    patient_label: Mapped[str] = mapped_column(String(120), default="Self", nullable=False)
    lab_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    report_date: Mapped[str] = mapped_column(String(32), nullable=False)
    emergency_flags_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)


class MedicalObservation(Base, WorkspaceOwnedMixin):
    __tablename__ = "medical_observations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    medical_report_id: Mapped[str] = mapped_column(String(36), ForeignKey("medical_reports.id"), nullable=False, index=True)
    source_document_id: Mapped[str] = mapped_column(String(36), ForeignKey("documents.id"), nullable=False)
    page_number: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    raw_label: Mapped[str] = mapped_column(String(160), nullable=False)
    normalized_test_code: Mapped[str | None] = mapped_column(String(64), nullable=True)
    observed_date: Mapped[str] = mapped_column(String(32), nullable=False)
    numeric_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    raw_value: Mapped[str] = mapped_column(String(64), nullable=False)
    unit: Mapped[str] = mapped_column(String(48), default="", nullable=False)
    reference_range: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    validation_state: Mapped[str] = mapped_column(String(32), default="EXTRACTED", nullable=False)


class MedicalReportComparison(Base, WorkspaceOwnedMixin):
    __tablename__ = "medical_report_comparisons"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    report_ids_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    comparisons_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    incompatible_flags_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    plain_explanation: Mapped[str] = mapped_column(Text, default="", nullable=False)


class DoctorQuestion(Base, WorkspaceOwnedMixin):
    __tablename__ = "doctor_questions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    comparison_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("medical_report_comparisons.id"), nullable=True)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    source_observation_ids_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
