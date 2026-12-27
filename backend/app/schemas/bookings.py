# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Pydantic schemas for Universal Booking & Reservation (Section 6.4)."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class TimeWindow(BaseModel):
    start: datetime
    end: datetime
    timezone: str = "Asia/Kolkata"


class BookingRequest(BaseModel):
    category: str
    coarse_location: str
    window: TimeWindow
    budget_max_inr: int | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class BookingOption(BaseModel):
    option_id: str
    provider_adapter: str
    provider_name: str
    category: str
    coarse_area: str
    estimated_total_inr: int = 0
    is_demo: bool = False


class Availability(BaseModel):
    option_id: str
    available: bool
    slots: list[TimeWindow] = Field(default_factory=list)


class Quote(BaseModel):
    visit_fee_inr: int = 0
    total_inr: int = 0
    taxes_inr: int = 0
    deposit_inr: int = 0
    cancellation_rules: str = ""


class Approval(BaseModel):
    approved: bool
    actor_id: str
    scope: str


class BookingResult(BaseModel):
    confirmed: bool
    provider_booking_id: str | None = None
    status: str
    evidence: dict[str, Any] = Field(default_factory=dict)


class BookingStatus(BaseModel):
    provider_booking_id: str
    status: str
    updated_at: str


class BookingApproveIn(BaseModel):
    approved: bool = False


class BookingRescheduleIn(BaseModel):
    new_slot: TimeWindow
    approved: bool = False

