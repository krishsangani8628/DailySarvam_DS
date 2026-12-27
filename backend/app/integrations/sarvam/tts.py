# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Bulbul TTS adapter — explicitly pins bulbul:v4-flash and chunks long reports safely."""

from typing import Any

from .client import SarvamClient

MODEL_BULBUL = "bulbul:v4-flash"
DEFAULT_SPEAKER = "shubh"
MAX_CHUNK_CHARS = 500


def chunk_tts_text(text: str, max_chars: int = MAX_CHUNK_CHARS) -> list[str]:
    clean = " ".join(text.split())
    if not clean:
        return []
    chunks: list[str] = []
    while len(clean) > max_chars:
        split_at = clean.rfind(" ", 0, max_chars)
        if split_at <= 0:
            split_at = max_chars
        chunks.append(clean[:split_at].strip())
        clean = clean[split_at:].strip()
    if clean:
        chunks.append(clean)
    return chunks


class SarvamTTSAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def synthesize(
        self,
        text: str,
        *,
        target_language_code: str = "gu-IN",
        speaker: str = DEFAULT_SPEAKER,
    ) -> dict[str, Any]:
        chunks = chunk_tts_text(text)
        if not chunks:
            return {"model": MODEL_BULBUL, "audios": []}
        url = f"{self.client.api_base}/text-to-speech"
        audios: list[str] = []
        for chunk in chunks:
            resp = await self.client.request_json(
                "POST",
                url,
                headers=self.client.model_headers(),
                json_body={
                    "text": chunk,
                    "target_language_code": target_language_code,
                    "speaker": speaker,
                    "model": MODEL_BULBUL,
                },
                timeout_s=25.0,
                idempotent_read=True,
            )
            audios.extend(resp.get("audios") or [])
        return {
            "model": MODEL_BULBUL,
            "target_language_code": target_language_code,
            "chunks": len(chunks),
            "audios": audios,
        }

