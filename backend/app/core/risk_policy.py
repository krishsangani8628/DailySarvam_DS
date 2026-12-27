# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Risk class engine (Section 14.1: R0..R4) — Python enforces policy, never the LLM."""

from enum import Enum

from .errors import ApprovalRequiredError


class RiskClass(str, Enum):
    R0 = "R0"  # Read-only: public search, public hours, public service info
    R1 = "R1"  # Reversible low impact: draft complaint, draft email, save preference
    R2 = "R2"  # External submission: submit complaint, request appointment, email/call vendor
    R3 = "R3"  # Financial/contractual: pay, order, deposit, sign, cancel paid service
    R4 = "R4"  # Sensitive/restricted: exact address disclosure, medical record sharing, ID details


ACTION_RISK_MAP: dict[str, RiskClass] = {
    "public_search": RiskClass.R0,
    "read_status": RiskClass.R0,
    "vendor_discover": RiskClass.R0,
    "draft_complaint": RiskClass.R1,
    "draft_followup": RiskClass.R1,
    "save_preference": RiskClass.R1,
    "create_intake_batch": RiskClass.R1,
    "submit_complaint": RiskClass.R2,
    "outbound_vendor_call": RiskClass.R2,
    "request_appointment": RiskClass.R2,
    "browser_submit": RiskClass.R2,
    "send_email_vendor": RiskClass.R2,
    "create_booking": RiskClass.R3,
    "cancel_paid_service": RiskClass.R3,
    "place_purchase_order": RiskClass.R3,
    "process_payment": RiskClass.R3,
    "disclose_exact_address": RiskClass.R4,
    "share_medical_records": RiskClass.R4,
}


def classify_risk(action_type: str) -> RiskClass:
    """Default to R2 if an action is unknown so unreviewed actions cannot run unapproved."""
    return ACTION_RISK_MAP.get(action_type, RiskClass.R2)


def requires_explicit_approval(risk: RiskClass) -> bool:
    """R2, R3 and R4 actions require explicit approval before execution."""
    return risk in {RiskClass.R2, RiskClass.R3, RiskClass.R4}


def enforce_risk_gate(
    *,
    action_type: str,
    approved: bool,
    approval_scope: str | None = None,
    required_scope: str | None = None,
) -> RiskClass:
    """Ensure general 'handle things' consent never bypasses R2/R3/R4 explicit approvals."""
    risk = classify_risk(action_type)
    if not requires_explicit_approval(risk):
        return risk
    if not approved:
        raise ApprovalRequiredError(risk.value, action_type)
    if required_scope and approval_scope != required_scope:
        raise ApprovalRequiredError(
            risk.value,
            action_type,
            {"expected_scope": required_scope, "actual_scope": approval_scope},
        )
    return risk

