# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Standard error classes and HTTP error envelope helpers."""

from typing import Any

from fastapi import HTTPException, status


class DailySarvamError(Exception):
    """Base domain exception with safe machine code."""

    def __init__(self, code: str, message: str, status_code: int = 400, details: dict[str, Any] | None = None):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or {}


class PermissionDeniedError(DailySarvamError):
    def __init__(self, code: str = "PERMISSION_DENIED", message: str = "Action not permitted."):
        super().__init__(code, message, status.HTTP_403_FORBIDDEN)


class ApprovalRequiredError(DailySarvamError):
    def __init__(self, risk_class: str, action_type: str, details: dict[str, Any] | None = None):
        super().__init__(
            "APPROVAL_REQUIRED",
            f"Explicit user approval is required for {risk_class} action '{action_type}'.",
            status.HTTP_409_CONFLICT,
            {"risk_class": risk_class, "action_type": action_type, **(details or {})},
        )


class ConflictError(DailySarvamError):
    def __init__(self, code: str, message: str):
        super().__init__(code, message, status.HTTP_409_CONFLICT)


class NotFoundError(DailySarvamError):
    def __init__(self, resource: str, resource_id: str):
        super().__init__("NOT_FOUND", f"{resource} '{resource_id}' not found.", status.HTTP_404_NOT_FOUND)


class BlockedIntegrationError(DailySarvamError):
    def __init__(self, integration: str, reason: str):
        super().__init__(
            "INTEGRATION_BLOCKED",
            f"Integration '{integration}' is blocked: {reason}",
            status.HTTP_503_SERVICE_UNAVAILABLE,
            {"integration": integration, "reason": reason},
        )


def to_http_exception(err: DailySarvamError) -> HTTPException:
    return HTTPException(
        status_code=err.status_code,
        detail={"code": err.code, "message": err.message, "details": err.details},
    )

