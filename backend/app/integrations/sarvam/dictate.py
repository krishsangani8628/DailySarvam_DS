# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Dictate adapter — polished form/draft text while preserving raw transcript separately."""

from typing import Any

from .client import SarvamClient

MODEL_DICTATE = "dictate-v1-2026-11-05"


class SarvamDictateAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def dictate(
        self,
        audio_bytes: bytes,
        *,
        filename: str = "note.webm",
        mime_type: str = "audio/webm",
        language_code: str = "gu-IN",
    ) -> dict[str, Any]:
        url = f"{self.client.api_base}/v2/dictate"
        resp = await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            files={"file": (filename, audio_bytes, mime_type)},
            data={"model": MODEL_DICTATE, "language_code": language_code},
            timeout_s=30.0,
        )
        return {
            "polished_text": resp.get("transcript", resp.get("text", "")),
            "model": MODEL_DICTATE,
            "language_code": language_code,
        }

