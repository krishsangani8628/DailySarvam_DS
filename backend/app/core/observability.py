# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Request correlation and latency observability helpers."""

import time
import uuid
from collections import deque
from contextlib import contextmanager
from typing import Iterator

from .logging import correlation_id_var, request_id_var

_LATENCY_RING: deque[dict[str, float | str]] = deque(maxlen=500)


def new_id(prefix: str = "") -> str:
    uid = uuid.uuid4().hex
    return f"{prefix}_{uid}" if prefix else uid


def set_request_context(request_id: str | None = None, correlation_id: str | None = None) -> tuple[str, str]:
    rid = request_id or new_id("req")
    cid = correlation_id or new_id("cor")
    request_id_var.set(rid)
    correlation_id_var.set(cid)
    return rid, cid


@contextmanager
def track_latency(operation: str) -> Iterator[None]:
    """Record measured wall-clock latency in ms for Sarvam/DB/browser/journey ops."""
    t0 = time.perf_counter()
    try:
        yield
    finally:
        ms = round((time.perf_counter() - t0) * 1000.0, 2)
        _LATENCY_RING.append({"op": operation, "ms": ms})


def recent_latencies() -> list[dict[str, float | str]]:
    return list(_LATENCY_RING)

