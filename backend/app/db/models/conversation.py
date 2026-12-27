# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Conversation, memory provenance, embeddings, and language capability registry models."""

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import TimestampMixin, WorkspaceOwnedMixin, uuid_str


class Conversation(Base, WorkspaceOwnedMixin):
    __tablename__ = "conversations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    channel: Mapped[str] = mapped_column(String(32), default="web_voice", nullable=False)
    primary_language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE", nullable=False)


class ConversationMessage(Base, WorkspaceOwnedMixin):
    __tablename__ = "conversation_messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    conversation_id: Mapped[str] = mapped_column(String(36), ForeignKey("conversations.id"), nullable=False, index=True)
    role: Mapped[str] = mapped_column(String(24), nullable=False)  # user / assistant / system
    original_text: Mapped[str] = mapped_column(Text, nullable=False)
    detected_language: Mapped[str | None] = mapped_column(String(16), nullable=True)
    translated_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    audio_object_key: Mapped[str | None] = mapped_column(String(255), nullable=True)


class MemoryItem(Base, WorkspaceOwnedMixin):
    """Provenance-aware memory item (never treats preferences as fresh consent for external work)."""
    __tablename__ = "memory_items"
    __table_args__ = (Index("ix_memory_ws_cat", "workspace_id", "category"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    owner_actor_id: Mapped[str] = mapped_column(String(64), nullable=False)
    category: Mapped[str] = mapped_column(String(48), nullable=False)
    key: Mapped[str] = mapped_column(String(120), nullable=False)
    value_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    source_type: Mapped[str] = mapped_column(String(32), default="USER_STATED", nullable=False)  # USER_CONFIRMED, USER_STATED, THIRD_PARTY_CLAIM, EXTERNALLY_VERIFIED, AI_INFERENCE
    source_ref: Mapped[str | None] = mapped_column(String(160), nullable=True)
    sensitivity: Mapped[str] = mapped_column(String(24), default="INTERNAL", nullable=False)
    access_scope: Mapped[str] = mapped_column(String(32), default="WORKSPACE", nullable=False)
    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    is_stale: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_conflicting: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_deleted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class MemorySource(Base, TimestampMixin):
    __tablename__ = "memory_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    memory_item_id: Mapped[str] = mapped_column(String(36), ForeignKey("memory_items.id"), nullable=False)
    source_type: Mapped[str] = mapped_column(String(32), nullable=False)
    reference: Mapped[str] = mapped_column(String(255), nullable=False)


class MemoryEmbedding(Base, TimestampMixin):
    __tablename__ = "memory_embeddings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    memory_item_id: Mapped[str] = mapped_column(String(36), ForeignKey("memory_items.id"), unique=True, nullable=False)
    model_id: Mapped[str] = mapped_column(String(64), default="embeddinggemma-2", nullable=False)
    vector_json: Mapped[list[float]] = mapped_column(JSON, default=list, nullable=False)


class MemoryEvent(Base, WorkspaceOwnedMixin):
    __tablename__ = "memory_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    memory_item_id: Mapped[str] = mapped_column(String(36), ForeignKey("memory_items.id"), nullable=False)
    event_type: Mapped[str] = mapped_column(String(32), nullable=False)  # created/confirmed/corrected/deleted
    diff_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class LanguageCapability(Base, TimestampMixin):
    """Live language-capability matrix per Sarvam product/model/mode (Section 24.2)."""
    __tablename__ = "language_capabilities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    provider: Mapped[str] = mapped_column(String(32), default="sarvam", nullable=False)
    product: Mapped[str] = mapped_column(String(48), nullable=False)
    model_version: Mapped[str] = mapped_column(String(64), nullable=False)
    language_code: Mapped[str] = mapped_column(String(24), nullable=False)
    script: Mapped[str] = mapped_column(String(32), default="Native", nullable=False)
    dialect_notes: Mapped[str | None] = mapped_column(String(255), nullable=True)
    input_modes_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    output_modes_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="VERIFIED", nullable=False)  # VERIFIED / CAPABILITY_UNVERIFIED
    verified_date: Mapped[str] = mapped_column(String(32), nullable=False)
    test_evidence: Mapped[str | None] = mapped_column(Text, nullable=True)
    limitations: Mapped[str | None] = mapped_column(Text, nullable=True)
