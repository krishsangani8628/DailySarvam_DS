# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Token Factory V2 adapter: sarvam-105b, sarvam-105b-conversations, /v2/responses."""

from typing import Any

from .client import SarvamClient

MODEL_CHAT = "sarvam-105b"
MODEL_CONVERSATIONS = "sarvam-105b-conversations"


class SarvamChatAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def complete(
        self,
        messages: list[dict[str, str]],
        *,
        model: str = MODEL_CHAT,
        temperature: float = 0.2,
        max_tokens: int = 1200,
    ) -> dict[str, Any]:
        url = f"{self.client.api_base}/v2/chat/completions"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={
                "model": model,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": max_tokens,
            },
            timeout_s=30.0,
            idempotent_read=False,
        )

    async def responses(
        self,
        input_payload: str | list[dict[str, Any]],
        *,
        model: str = MODEL_CHAT,
    ) -> dict[str, Any]:
        url = f"{self.client.api_base}/v2/responses"
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={"model": model, "input": input_payload},
            timeout_s=30.0,
            idempotent_read=False,
        )

