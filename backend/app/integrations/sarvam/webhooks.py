# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam outbound webhook verification, correlation, dedupe, and transcript labeling."""

import hashlib
import hmac
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.outbox import enqueue_outbox_event
from ...core.state_machine import CALL_ATTEMPT_TERMINAL
from ...db.models.operations import WebhookEvent
from ...db.models.service import CallAttempt, CallEvent, CallTranscript


def verify_webhook_signature(raw_body: bytes, signature: str | None, timestamp: str | None, secret: str) -> bool:
    """Verify HMAC-SHA256 signature only when SARVAM_WEBHOOK_SHARED_SECRET is configured."""
    if not secret:
        return True
    if not signature or not timestamp:
        return False
    payload = f"{timestamp}.".encode("utf-8") + raw_body
    expected = hmac.new(secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    cleaned = signature.strip().removeprefix("sha256=")
    return hmac.compare_digest(expected, cleaned)


def map_provider_status(raw_status: str) -> str:
    norm = (raw_status or "").strip().upper()
    if norm in {"COMPLETED", "ENDED", "SUCCESS"}:
        return "COMPLETED"
    if norm in {"NO_ANSWER", "UNANSWERED"}:
        return "NO_ANSWER"
    if norm in {"BUSY", "REJECTED"}:
        return "BUSY"
    if norm in {"CANCELLED"}:
        return "CANCELLED"
    return "FAILED"


async def process_sarvam_voice_webhook(
    session: AsyncSession,
    payload: dict[str, Any],
) -> dict[str, Any]:
    """Correlate attempt_id, deduplicate event, preserve en_text explicitly as English translation."""
    attempt_id = str(payload.get("attempt_id") or "")
    raw_status = str(payload.get("status") or "FAILED")
    event_id = str(payload.get("event_id") or f"{attempt_id}:{raw_status}:{payload.get('interaction_id') or ''}")

    existing = (
        await session.execute(
            select(WebhookEvent).where(
                WebhookEvent.provider == "sarvam_voice",
                WebhookEvent.provider_event_id == event_id,
            )
        )
    ).scalar_one_or_none()
    if existing is not None:
        return {"duplicate": True, "event_id": existing.id, "attempt_id": attempt_id}

    wh = WebhookEvent(
        provider="sarvam_voice",
        provider_event_id=event_id,
        event_type=f"call.{raw_status.lower()}",
        processed=False,
        payload_json={"attempt_id": attempt_id, "status": raw_status, "interaction_id": payload.get("interaction_id")},
    )
    session.add(wh)
    await session.flush()

    attempt = (
        await session.execute(select(CallAttempt).where(CallAttempt.provider_attempt_id == attempt_id))
    ).scalar_one_or_none()
    if attempt is None:
        wh.processed = True
        await session.commit()
        return {"duplicate": False, "matched": False, "attempt_id": attempt_id}

    mapped = map_provider_status(raw_status)
    attempt.status = mapped
    attempt.interaction_id = payload.get("interaction_id") or attempt.interaction_id
    attempt.duration_seconds = payload.get("duration") or attempt.duration_seconds
    if mapped in CALL_ATTEMPT_TERMINAL:
        attempt.ended_at = datetime.now(timezone.utc)

    session.add(
        CallEvent(
            call_attempt_id=attempt.id,
            event_type=f"webhook.{mapped.lower()}",
            payload_json={"provider_attempt_id": attempt_id, "status": mapped},
        )
    )

    # IMPORTANT (Section 5.1.B): webhook `en_text` is translated English, NEVER original Gujarati transcript!
    transcript_items = payload.get("interaction_transcript") or []
    en_lines: list[str] = []
    if isinstance(transcript_items, list):
        for turn in transcript_items:
            if isinstance(turn, dict) and turn.get("en_text"):
                en_lines.append(f"{turn.get('role', 'speaker')}: {turn['en_text']}")
    elif isinstance(payload.get("en_text"), str):
        en_lines.append(payload["en_text"])

    if en_lines:
        session.add(
            CallTranscript(
                call_attempt_id=attempt.id,
                source="webhook_en_translation",
                original_language="en_translated_from_call",
                original_text=None,
                english_translation_text="\n".join(en_lines),
            )
        )

    await enqueue_outbox_event(
        session,
        workspace_id=attempt.workspace_id,
        event_type="call.attempt_terminal",
        aggregate_type="call_attempt",
        aggregate_id=attempt.id,
        payload={"service_request_id": attempt.service_request_id, "status": mapped},
    )
    wh.processed = True
    await session.commit()
    return {"duplicate": False, "matched": True, "call_attempt_id": attempt.id, "status": mapped}

