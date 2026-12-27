# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Family, Business, Finance, Commitments, Reminders, and Learning ORM models."""

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import WorkspaceOwnedMixin, uuid_str


class Task(Base, WorkspaceOwnedMixin):
    __tablename__ = "tasks"
    __table_args__ = (Index("ix_tasks_ws_due_status", "workspace_id", "due_at", "status"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    assigned_member: Mapped[str | None] = mapped_column(String(120), nullable=True)
    location_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="PENDING", nullable=False)


class Commitment(Base, WorkspaceOwnedMixin):
    __tablename__ = "commitments"
    __table_args__ = (Index("ix_commitments_ws_due_status", "workspace_id", "due_at", "status"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    what: Mapped[str] = mapped_column(Text, nullable=False)
    promised_by: Mapped[str] = mapped_column(String(120), nullable=False)
    owner: Mapped[str] = mapped_column(String(120), nullable=False)
    related_entity: Mapped[str | None] = mapped_column(String(160), nullable=True)
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    amount_inr: Mapped[int | None] = mapped_column(Integer, nullable=True)
    document_refs_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    next_action: Mapped[str] = mapped_column(Text, default="", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PROMISED", nullable=False)
    evidence_refs_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)


class Reminder(Base, WorkspaceOwnedMixin):
    __tablename__ = "reminders"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    commitment_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("commitments.id"), nullable=True)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    remind_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="SCHEDULED", nullable=False)


class Expense(Base, WorkspaceOwnedMixin):
    __tablename__ = "expenses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(64), default="other", nullable=False)
    amount_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="INR", nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    source_document_id: Mapped[str | None] = mapped_column(String(36), nullable=True)


class IncomeRecord(Base, WorkspaceOwnedMixin):
    __tablename__ = "income_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    source: Mapped[str] = mapped_column(String(160), nullable=False)
    amount_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class Budget(Base, WorkspaceOwnedMixin):
    __tablename__ = "budgets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    category: Mapped[str] = mapped_column(String(64), nullable=False)
    limit_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    period_month: Mapped[str] = mapped_column(String(7), nullable=False)  # YYYY-MM


class SavingsGoal(Base, WorkspaceOwnedMixin):
    """Savings evidence requires baseline price, chosen action, and verified reduction."""
    __tablename__ = "savings_goals"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    target_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    baseline_paise: Mapped[int | None] = mapped_column(Integer, nullable=True)
    actual_paid_paise: Mapped[int | None] = mapped_column(Integer, nullable=True)
    verified_saved_paise: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    evidence_ref: Mapped[str | None] = mapped_column(String(160), nullable=True)


class Supplier(Base, WorkspaceOwnedMixin):
    __tablename__ = "suppliers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    category: Mapped[str] = mapped_column(String(64), default="general", nullable=False)
    contact_policy: Mapped[str] = mapped_column(String(32), default="APPROVAL_REQUIRED", nullable=False)


class Customer(Base, WorkspaceOwnedMixin):
    __tablename__ = "customers"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    contact_policy: Mapped[str] = mapped_column(String(32), default="APPROVAL_REQUIRED", nullable=False)


class RFQ(Base, WorkspaceOwnedMixin):
    __tablename__ = "rfqs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    items_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="DRAFT", nullable=False)


class SupplierQuote(Base, WorkspaceOwnedMixin):
    __tablename__ = "supplier_quotes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    rfq_id: Mapped[str] = mapped_column(String(36), ForeignKey("rfqs.id"), nullable=False)
    supplier_id: Mapped[str] = mapped_column(String(36), ForeignKey("suppliers.id"), nullable=False)
    line_items_json: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list, nullable=False)
    total_paise: Mapped[int] = mapped_column(Integer, nullable=False)


class PurchaseRequest(Base, WorkspaceOwnedMixin):
    __tablename__ = "purchase_requests"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    supplier_quote_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("supplier_quotes.id"), nullable=True)
    total_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PREPARED", nullable=False)  # PREPARED/APPROVED/REJECTED


class Receivable(Base, WorkspaceOwnedMixin):
    __tablename__ = "receivables"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    customer_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("customers.id"), nullable=True)
    party_name: Mapped[str] = mapped_column(String(160), nullable=False)
    amount_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    paid_paise: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="PENDING", nullable=False)


class Payable(Base, WorkspaceOwnedMixin):
    __tablename__ = "payables"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    supplier_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("suppliers.id"), nullable=True)
    party_name: Mapped[str] = mapped_column(String(160), nullable=False)
    amount_paise: Mapped[int] = mapped_column(Integer, nullable=False)
    paid_paise: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="PENDING", nullable=False)


class LearningGoal(Base, WorkspaceOwnedMixin):
    __tablename__ = "learning_goals"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    topic: Mapped[str] = mapped_column(String(160), nullable=False)
    level: Mapped[str] = mapped_column(String(32), default="beginner", nullable=False)
    language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)


class LearningSession(Base, WorkspaceOwnedMixin):
    __tablename__ = "learning_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    goal_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("learning_goals.id"), nullable=True)
    lesson_prompt: Mapped[str] = mapped_column(Text, nullable=False)
    audio_object_key: Mapped[str | None] = mapped_column(String(255), nullable=True)


class LearningAttempt(Base, WorkspaceOwnedMixin):
    __tablename__ = "learning_attempts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    session_id: Mapped[str] = mapped_column(String(36), ForeignKey("learning_sessions.id"), nullable=False)
    answer_text: Mapped[str] = mapped_column(Text, nullable=False)
    feedback_text: Mapped[str] = mapped_column(Text, default="", nullable=False)
    score: Mapped[int | None] = mapped_column(Integer, nullable=True)


class LearningProgress(Base, WorkspaceOwnedMixin):
    __tablename__ = "learning_progress"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    goal_id: Mapped[str] = mapped_column(String(36), ForeignKey("learning_goals.id"), nullable=False)
    exercises_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    average_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
