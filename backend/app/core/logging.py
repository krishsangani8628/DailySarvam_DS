# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Secret-safe, PII-redacting structured logging."""

import json
import logging
import re
from contextvars import ContextVar
from datetime import datetime, timezone
from typing import Any

correlation_id_var: ContextVar[str] = ContextVar("correlation_id", default="-")
request_id_var: ContextVar[str] = ContextVar("request_id", default="-")

REDACTED_KEYS = frozenset({
    "authorization",
    "api-subscription-key",
    "x-api-key",
    "api_key",
    "token",
    "secret",
    "password",
    "phone",
    "user_phone_number",
    "agent_phone_number",
    "exact_address",
    "address",
    "raw_body",
    "medical_text",
    "transcript",
    "database_url",
    "upstash_redis_rest_token",
})

PHONE_RE = re.compile(r"\+?\d[\d\s\-]{8,14}\d")


def sanitize_log_data(data: Any) -> Any:
    """Recursively scrub secrets, tokens, phone numbers, exact addresses, and sensitive bodies."""
    if isinstance(data, dict):
        cleaned: dict[str, Any] = {}
        for k, v in data.items():
            if str(k).lower() in REDACTED_KEYS:
                cleaned[k] = "[REDACTED]"
            else:
                cleaned[k] = sanitize_log_data(v)
        return cleaned
    if isinstance(data, list):
        return [sanitize_log_data(x) for x in data]
    if isinstance(data, str):
        return PHONE_RE.sub("[PHONE_REDACTED]", data)
    return data


class SafeJsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "request_id": request_id_var.get("-"),
            "correlation_id": correlation_id_var.get("-"),
            "msg": sanitize_log_data(record.getMessage()),
        }
        extra = getattr(record, "extra_data", None)
        if isinstance(extra, dict):
            payload["data"] = sanitize_log_data(extra)
        return json.dumps(payload, ensure_ascii=False)


def configure_logging(level: str = "INFO") -> None:
    root = logging.getLogger("dailysarvam")
    root.setLevel(getattr(logging, level.upper(), logging.INFO))
    if not root.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(SafeJsonFormatter())
        root.addHandler(handler)


def get_logger(name: str) -> logging.Logger:
    return logging.getLogger(f"dailysarvam.{name}")

