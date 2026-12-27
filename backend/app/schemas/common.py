# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Common Pydantic schemas."""

from typing import Any

from pydantic import BaseModel, Field


class OkResponse(BaseModel):
    status: str = "OK"
    details: dict[str, Any] = Field(default_factory=dict)


class ActionPlanProposal(BaseModel):
    intent: str
    adapter: str
    risk_class: str = "R1"
    steps: list[dict[str, Any]] = Field(default_factory=list)

