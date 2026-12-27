# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Saaras v4 Speech-to-Text adapter (REST + Batch metadata; preserves raw transcript & language)."""

from typing import Any

from .client import SarvamClient

MODEL_SAARAS = "saaras:v4"


class SarvamSpeechAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def transcribe_rest(
        self,
        audio_bytes: bytes,
        *,
        filename: str = "audio.webm",
        mime_type: str = "audio/webm",
        language_code: str = "unknown",
        mode: str = "transcribe",
    ) -> dict[str, Any]:
        """Short audio transcription via Saaras v4 REST endpoint."""
        url = f"{self.client.api_base}/speech-to-text"
        files = {"file": (filename, audio_bytes, mime_type)}
        data = {"model": MODEL_SAARAS, "language_code": language_code, "mode": mode}
        raw = await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            files=files,
            data=data,
            timeout_s=30.0,
            idempotent_read=True,
        )
        return {
            "original_transcript": raw.get("transcript", ""),
            "detected_language": raw.get("language_code") or language_code,
            "transcription_provider": "sarvam_saaras",
            "model_version": MODEL_SAARAS,
            "transcription_confidence": raw.get("confidence"),
            "timestamps": raw.get("timestamps"),
            "diarized_transcript": raw.get("diarized_transcript"),
        }

    async def create_batch_job(self, *, job_config: dict[str, Any]) -> dict[str, Any]:
        """Start post-call archival Saaras Batch transcription job."""
        url = f"{self.client.api_base}/speech-to-text/job/v1"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={"model": MODEL_SAARAS, **job_config},
            timeout_s=20.0,
        )

