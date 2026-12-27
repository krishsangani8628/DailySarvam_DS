# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Deterministic state machines for service requests, outbound calls, and intake batches."""

from .errors import ConflictError

SERVICE_STATES = {
    "DRAFT",
    "NEEDS_CLARIFICATION",
    "READY",
    "DISCOVERING",
    "CANDIDATES_READY",
    "CALL_QUEUED",
    "CALLING",
    "CALL_COMPLETED",
    "EVALUATING",
    "MATCHED",
    "PARTIAL_MATCH",
    "NEEDS_REVIEW",
    "BOOKING_PENDING",
    "BOOKED",
    "EXHAUSTED",
    "CANCELLED",
    "FAILED",
}

SERVICE_TRANSITIONS: dict[str, set[str]] = {
    "DRAFT": {"NEEDS_CLARIFICATION", "READY", "CANCELLED"},
    "NEEDS_CLARIFICATION": {"READY", "CANCELLED"},
    "READY": {"DISCOVERING", "CANDIDATES_READY", "CANCELLED"},
    "DISCOVERING": {"CANDIDATES_READY", "EXHAUSTED", "FAILED", "CANCELLED"},
    "CANDIDATES_READY": {"CALL_QUEUED", "EXHAUSTED", "CANCELLED"},
    "CALL_QUEUED": {"CALLING", "EXHAUSTED", "CANCELLED", "FAILED"},
    "CALLING": {"CALL_COMPLETED", "FAILED", "CANCELLED"},
    "CALL_COMPLETED": {"EVALUATING", "FAILED", "CANCELLED"},
    "EVALUATING": {
        "MATCHED",
        "PARTIAL_MATCH",
        "NEEDS_REVIEW",
        "CALL_QUEUED",
        "EXHAUSTED",
        "BOOKING_PENDING",
        "CANCELLED",
    },
    "PARTIAL_MATCH": {"NEEDS_REVIEW", "CALL_QUEUED", "BOOKING_PENDING", "CANCELLED"},
    "NEEDS_REVIEW": {"BOOKING_PENDING", "CALL_QUEUED", "EXHAUSTED", "CANCELLED"},
    "MATCHED": {"BOOKING_PENDING", "BOOKED", "CANCELLED"},
    "BOOKING_PENDING": {"BOOKED", "FAILED", "CANCELLED"},
    "BOOKED": {"CANCELLED"},
    "EXHAUSTED": {"CANDIDATES_READY", "CANCELLED"},
    "FAILED": {"READY", "CALL_QUEUED", "CANCELLED"},
    "CANCELLED": set(),
}

CALL_ATTEMPT_TERMINAL = {"COMPLETED", "NO_ANSWER", "BUSY", "FAILED", "CANCELLED"}
CALL_ATTEMPT_ACTIVE = {"QUEUED", "INITIATING", "RINGING", "CONNECTED"}

INTAKE_ITEM_STATES = {
    "DRAFT",
    "NEEDS_TRIAGE",
    "NEEDS_CLARIFICATION",
    "READY",
    "WAITING_APPROVAL",
    "EXECUTING",
    "VERIFYING",
    "COMPLETED",
    "PARTIALLY_COMPLETED",
    "BLOCKED",
    "FAILED",
    "CANCELLED",
}


def assert_service_transition(current: str, target: str) -> None:
    if current not in SERVICE_STATES or target not in SERVICE_STATES:
        raise ConflictError("INVALID_STATE", f"Unknown state transition {current} -> {target}")
    if target not in SERVICE_TRANSITIONS.get(current, set()):
        raise ConflictError("INVALID_TRANSITION", f"Cannot transition service request from {current} to {target}")

