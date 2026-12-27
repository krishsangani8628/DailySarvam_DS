# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Creative APIs (async dubbing and consented voice cloning) — supporting content only."""

from typing import Any

from .client import SarvamClient


class SarvamCreativeAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def create_dubbing_job(self, *, source_url: str, target_language: str) -> dict[str, Any]:
        url = f"{self.client.api_base}/creative/v1/dubbing/jobs"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={"source_url": source_url, "target_language": target_language},
            timeout_s=25.0,
        )

    async def clone_voice(self, *, speaker_name: str, consent_recorded: bool, sample_url: str) -> dict[str, Any]:
        if not consent_recorded:
            raise ValueError("Explicit speaker consent is required before voice cloning.")
        url = f"{self.client.api_base}/v1/voice-cloning/clone"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={"speaker_name": speaker_name, "sample_url": sample_url, "consent": True},
            timeout_s=25.0,
        )

