# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Multi-site location schemas with strict exact-address protection (Section 24.3 Stage 5)."""

from pydantic import BaseModel, Field


class LocationCreateIn(BaseModel):
    alias: str = Field(min_length=1, max_length=80)
    location_type: str = Field(default="HOME", max_length=32)
    city: str = Field(default="", max_length=80)
    locality: str = Field(default="", max_length=120)
    pin_code: str | None = Field(default=None, max_length=12)
    coarse_lat: float | None = None
    coarse_lng: float | None = None
    exact_address: str | None = Field(default=None, max_length=500)
    access_instructions: str | None = Field(default=None, max_length=300)


class LocationUpdateIn(BaseModel):
    alias: str | None = Field(default=None, max_length=80)
    city: str | None = Field(default=None, max_length=80)
    locality: str | None = Field(default=None, max_length=120)
    pin_code: str | None = Field(default=None, max_length=12)
    disclosure_policy: str | None = Field(default=None, max_length=32)


class LocationPublicOut(BaseModel):
    """Public/coarse site representation — NEVER contains exact_address or access_instructions."""

    id: str
    alias: str
    location_type: str
    city: str
    locality: str
    pin_code: str | None = None
    verification_status: str
    disclosure_policy: str
    has_encrypted_secret: bool = False


class ResolveAliasIn(BaseModel):
    phrase: str = Field(min_length=1, max_length=120)


class ApproveDisclosureIn(BaseModel):
    approved: bool = False
    recipient_label: str = Field(min_length=1, max_length=160)
    purpose: str = Field(min_length=1, max_length=160)
    booking_id: str | None = None

