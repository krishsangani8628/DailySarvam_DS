# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Pydantic schemas for Section 24 single-or-multi-problem intake batches and items."""

from typing import Any

from pydantic import BaseModel, Field


class BatchCreateIn(BaseModel):
    original_message: str = Field(min_length=1, max_length=20000)
    language: str = Field(default="gu", max_length=16)
    timezone: str = Field(default="Asia/Kolkata", max_length=64)
    conversation_id: str | None = None
    transcription_provider: str | None = None
    model_version: str | None = None
    transcription_confidence: float | None = None
    auto_decompose: bool = True


class BatchAppendMessageIn(BaseModel):
    message: str = Field(min_length=1, max_length=10000)
    language: str = Field(default="gu", max_length=16)
    expected_version: int | None = Field(default=None, ge=1)


class BatchConfirmIn(BaseModel):
    approved: bool = True
    notes: str | None = None


class IntakeItemCreateIn(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    problem_description: str = Field(min_length=1, max_length=5000)
    requested_outcome: str = Field(default="", max_length=1000)
    category: str = Field(default="GENERAL_REQUEST", max_length=48)
    action_type: str = Field(default="GENERAL_REQUEST", max_length=48)
    location_alias_hint: str | None = None
    budget_max_paise: int | None = Field(default=None, ge=0)
    experience_min_years: int | None = Field(default=None, ge=0)
    preferred_date: str | None = None
    time_window: str | None = None


class IntakeItemPatchIn(BaseModel):
    title: str | None = Field(default=None, max_length=240)
    problem_description: str | None = Field(default=None, max_length=5000)
    category: str | None = Field(default=None, max_length=48)
    location_ref: str | None = None
    location_alias_hint: str | None = None
    budget_min_paise: int | None = Field(default=None, ge=0)
    budget_max_paise: int | None = Field(default=None, ge=0)
    experience_min_years: int | None = Field(default=None, ge=0)
    preferred_date: str | None = None
    time_window: str | None = None
    expected_batch_version: int | None = None


class ItemSplitIn(BaseModel):
    parts: list[IntakeItemCreateIn] = Field(min_length=2)


class ItemMergeIn(BaseModel):
    target_item_id: str


class ItemPrioritiseIn(BaseModel):
    priority_score: int = Field(ge=1, le=100)
    reason: str = Field(default="User prioritised", max_length=255)


class ClarificationAnswerIn(BaseModel):
    field_name: str = Field(min_length=1, max_length=64)
    answer_text: str = Field(min_length=1, max_length=2000)
    location_ref: str | None = None
    budget_max_paise: int | None = Field(default=None, ge=0)
    preferred_date: str | None = None
    time_window: str | None = None


class DecomposedItemDraft(BaseModel):
    title: str
    problem_description: str
    requested_outcome: str = ""
    category: str = "GENERAL_REQUEST"
    subcategory: str | None = None
    action_type: str = "GENERAL_REQUEST"
    symptoms: list[str] = Field(default_factory=list)
    assets: list[str] = Field(default_factory=list)
    people: list[str] = Field(default_factory=list)
    mentioned_services: list[str] = Field(default_factory=list)
    location_alias_hint: str | None = None
    urgency: str = "normal"
    safety_flags: list[str] = Field(default_factory=list)
    budget_min_paise: int | None = None
    budget_max_paise: int | None = None
    experience_min_years: int | None = None
    radius_km: float | None = None
    preferred_date: str | None = None
    original_date_phrase: str | None = None
    time_window: str | None = None
    mandatory_constraints: list[str] = Field(default_factory=list)
    preferences: list[str] = Field(default_factory=list)
    unknown_fields: list[str] = Field(default_factory=list)
    source_text_spans: list[dict[str, Any]] = Field(default_factory=list)

