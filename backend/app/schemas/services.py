# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Pydantic schemas for vendor discovery and service requests."""

from pydantic import BaseModel, Field


class ServiceDiscoverIn(BaseModel):
    service_category: str = Field(min_length=1, max_length=64)
    problem_symptoms: str = Field(min_length=1, max_length=2000)
    min_experience_years: int = Field(default=0, ge=0)
    budget_min_inr: int | None = Field(default=None, ge=0)
    budget_max_inr: int | None = Field(default=None, ge=0)
    hard_cap_inr: int | None = Field(default=None, ge=0)
    search_radius_km: float = Field(default=10.0, gt=0, le=100)
    coarse_location: str = Field(min_length=1, max_length=160)
    location_id: str | None = None
    preferred_window: str | None = None
    preferred_call_language: str = "gu"
    call_permission_granted: bool = False
    include_synthetic_demo: bool = False


class StartNextCallIn(BaseModel):
    approved: bool = False
    idempotency_key: str | None = None

