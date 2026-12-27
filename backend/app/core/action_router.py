# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Universal Action Router mapping validated intent to module adapters & risk classes."""

from .risk_policy import classify_risk

SUPPORTED_INTENTS = {
    "HOME_SERVICE": "services",
    "RESTAURANT_RESERVATION": "bookings",
    "DOCTOR_APPOINTMENT": "bookings",
    "MEETING_ROOM": "bookings",
    "GOVERNMENT_FORM": "web_actions",
    "CONSUMER_COMPLAINT": "complaints",
    "REFUND": "complaints",
    "BANK_DISPUTE": "complaints",
    "MEDICAL_DOCUMENT": "medical",
    "SUPPLIER_RFQ": "business",
    "EXPENSE": "finance",
    "FAMILY_COMMITMENT": "family",
    "LEARNING": "learning",
    "GENERAL_REQUEST": "general",
}


def route_intent(intent: str, action_type: str = "prepare_action_plan") -> dict[str, str]:
    norm = (intent or "GENERAL_REQUEST").upper()
    module = SUPPORTED_INTENTS.get(norm, "general")
    risk = classify_risk(action_type)
    return {"intent": norm, "module": module, "risk_class": risk.value}

