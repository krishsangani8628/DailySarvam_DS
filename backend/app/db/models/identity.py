# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Identity, session, workspace, and multi-location encrypted vault ORM models."""

from datetime import datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Index,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from ..session import Base
from .base import TimestampMixin, WorkspaceOwnedMixin, utcnow, uuid_str


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    email: Mapped[str | None] = mapped_column(String(320), unique=True, nullable=True)
    display_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class Workspace(Base, TimestampMixin):
    __tablename__ = "workspaces"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    kind: Mapped[str] = mapped_column(String(32), default="PERSONAL", nullable=False)  # PERSONAL/FAMILY/BUSINESS/ORGANISATION
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    owner_user_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id"), nullable=True)
    is_guest: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    default_currency: Mapped[str] = mapped_column(String(8), default="INR", nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)


class GuestSession(Base, TimestampMixin):
    __tablename__ = "guest_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    workspace_id: Mapped[str] = mapped_column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    preferred_language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    claimed_by_user_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id"), nullable=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class WorkspaceRole(Base, TimestampMixin):
    __tablename__ = "workspace_roles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    workspace_id: Mapped[str] = mapped_column(String(36), ForeignKey("workspaces.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(64), nullable=False)
    capabilities_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)


class WorkspaceMember(Base, TimestampMixin):
    __tablename__ = "workspace_members"
    __table_args__ = (UniqueConstraint("workspace_id", "user_id", name="uq_ws_member"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    workspace_id: Mapped[str] = mapped_column(String(36), ForeignKey("workspaces.id"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    role_name: Mapped[str] = mapped_column(String(32), default="owner", nullable=False)
    role_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("workspace_roles.id"), nullable=True)


class Permission(Base, WorkspaceOwnedMixin):
    __tablename__ = "permissions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    actor_id: Mapped[str] = mapped_column(String(64), nullable=False)
    scope: Mapped[str] = mapped_column(String(120), nullable=False)
    risk_class: Mapped[str] = mapped_column(String(8), default="R1", nullable=False)
    granted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class UserProfile(Base, WorkspaceOwnedMixin):
    __tablename__ = "user_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    user_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id"), nullable=True)
    full_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(16), default="gu", nullable=False)
    coarse_city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    default_radius_km: Mapped[float] = mapped_column(Float, default=10.0, nullable=False)
    vendor_contact_policy: Mapped[str] = mapped_column(String(32), default="ASK_EACH_TIME", nullable=False)


class UserPreference(Base, WorkspaceOwnedMixin):
    __tablename__ = "user_preferences"
    __table_args__ = (UniqueConstraint("workspace_id", "pref_key", name="uq_ws_pref"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    pref_key: Mapped[str] = mapped_column(String(80), nullable=False)
    pref_value_json: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)


class PrivateLocation(Base, WorkspaceOwnedMixin):
    __tablename__ = "private_locations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    label: Mapped[str] = mapped_column(String(80), nullable=False)
    coarse_area: Mapped[str] = mapped_column(String(160), nullable=False)
    society_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    allow_society_in_screening: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    encrypted_payload: Mapped[str] = mapped_column(Text, nullable=False)
    key_version: Mapped[str] = mapped_column(String(16), default="v1", nullable=False)


class Location(Base, WorkspaceOwnedMixin):
    """Section 24 multi-site directory: Home, Office, Warehouse, School, Shop, Clinic."""
    __tablename__ = "locations"
    __table_args__ = (
        UniqueConstraint("workspace_id", "alias", name="uq_ws_location_alias"),
        Index("ix_locations_ws_type", "workspace_id", "location_type"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    alias: Mapped[str] = mapped_column(String(80), nullable=False)  # e.g. Home, Office, Warehouse A, Child's School
    location_type: Mapped[str] = mapped_column(String(32), default="HOME", nullable=False)
    city: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    locality: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    pin_code: Mapped[str | None] = mapped_column(String(12), nullable=True)
    coarse_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    coarse_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    verification_status: Mapped[str] = mapped_column(String(32), default="USER_STATED", nullable=False)
    disclosure_policy: Mapped[str] = mapped_column(String(32), default="APPROVAL_REQUIRED", nullable=False)


class PrivateLocationSecret(Base, WorkspaceOwnedMixin):
    """Encrypted exact address vault — never sent to LLMs, search APIs, or general batch endpoints."""
    __tablename__ = "private_location_secrets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    location_id: Mapped[str] = mapped_column(String(36), ForeignKey("locations.id"), unique=True, nullable=False)
    encrypted_exact_address: Mapped[str] = mapped_column(Text, nullable=False)
    key_version: Mapped[str] = mapped_column(String(16), default="v1", nullable=False)
    last_disclosed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_disclosed_to: Mapped[str | None] = mapped_column(String(160), nullable=True)


class Asset(Base, WorkspaceOwnedMixin):
    """Tracked physical asset (TV, AC, RO, pipe, meter, shutter) tied to a site."""
    __tablename__ = "assets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    location_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("locations.id"), nullable=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    asset_type: Mapped[str] = mapped_column(String(48), nullable=False)
    brand: Mapped[str | None] = mapped_column(String(80), nullable=True)
    model_name: Mapped[str | None] = mapped_column(String(80), nullable=True)
    warranty_status: Mapped[str | None] = mapped_column(String(48), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)


class SiteServiceHistory(Base, WorkspaceOwnedMixin):
    __tablename__ = "site_service_history"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_str)
    location_id: Mapped[str] = mapped_column(String(36), ForeignKey("locations.id"), nullable=False)
    asset_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("assets.id"), nullable=True)
    vendor_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_ref: Mapped[str | None] = mapped_column(String(120), nullable=True)
    serviced_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
