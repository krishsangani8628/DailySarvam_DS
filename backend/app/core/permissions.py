# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Workspace ownership and session permission checks."""

from dataclasses import dataclass

from .errors import PermissionDeniedError
from .risk_policy import enforce_risk_gate


@dataclass(frozen=True)
class ActorContext:
    actor_id: str
    workspace_id: str
    is_guest: bool
    role: str = "owner"
    guest_session_id: str | None = None


def assert_workspace_access(actor: ActorContext, resource_workspace_id: str) -> None:
    """Prevent cross-workspace access across Personal, Family, Business, and Guest scopes."""
    if not actor.workspace_id or actor.workspace_id != resource_workspace_id:
        raise PermissionDeniedError("CROSS_WORKSPACE_FORBIDDEN", "Workspace access denied.")


def assert_action_authorized(
    *,
    actor: ActorContext,
    resource_workspace_id: str,
    action_type: str,
    approved: bool,
    approval_scope: str | None = None,
    required_scope: str | None = None,
) -> None:
    assert_workspace_access(actor, resource_workspace_id)
    enforce_risk_gate(
        action_type=action_type,
        approved=approved,
        approval_scope=approval_scope,
        required_scope=required_scope,
    )

