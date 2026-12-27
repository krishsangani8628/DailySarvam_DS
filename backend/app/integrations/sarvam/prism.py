# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sarvam Prism (systemone) fixed-option decision helper — never authorizes bookings/money/address."""

from typing import Any

from .client import SarvamClient

MODEL_PRISM = "sarvam-prism"


class SarvamPrismAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def decide(
        self,
        *,
        question: str,
        options: list[str],
        context: str = "",
    ) -> dict[str, Any]:
        """Return typed fixed-option classification/triage suggestion only."""
        url = f"{self.client.api_base}/v2/systemone"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={
                "model": MODEL_PRISM,
                "question": question,
                "options": options,
                "context": context[:2000],
            },
            timeout_s=15.0,
            idempotent_read=True,
        )

