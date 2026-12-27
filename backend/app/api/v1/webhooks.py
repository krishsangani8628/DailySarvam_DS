# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Voice webhook endpoint with signature verification, correlation, and deduplication."""

import json
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...config import Settings, get_settings
from ...dependencies import db_session_dep
from ...integrations.sarvam.webhooks import process_sarvam_voice_webhook, verify_webhook_signature

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/sarvam/voice")
async def sarvam_voice_webhook(
    request: Request,
    x_sarvam_signature: str | None = Header(default=None),
    x_sarvam_timestamp: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    raw = await request.body()
    secret = settings.effective_webhook_secret.strip()
    if secret and not verify_webhook_signature(raw, x_sarvam_signature, x_sarvam_timestamp, secret):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="INVALID_WEBHOOK_SIGNATURE")
    try:
        payload = json.loads(raw.decode("utf-8"))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="INVALID_JSON") from exc
    if not isinstance(payload, dict):
        raise HTTPException(status_code=400, detail="INVALID_PAYLOAD")
    return await process_sarvam_voice_webhook(session, payload)

