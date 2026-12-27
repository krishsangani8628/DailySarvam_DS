# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Shared Sarvam HTTP client: centralized URLs, per-product auth headers, timeout, retry, and error masking."""

import asyncio
import random
from typing import Any

import httpx

from ...config import Settings, get_settings
from ...core.errors import BlockedIntegrationError, DailySarvamError
from ...core.observability import track_latency


def map_sarvam_error(status_code: int) -> DailySarvamError:
    if status_code in (401, 403):
        return DailySarvamError("SARVAM_AUTH_FAILED", "Sarvam authentication failed.", 502)
    if status_code in (402, 429):
        return DailySarvamError("SARVAM_QUOTA_EXCEEDED", "Sarvam quota or rate limit exceeded.", 429)
    if status_code in (400, 422):
        return DailySarvamError("SARVAM_BAD_REQUEST", "Sarvam rejected request payload.", 400)
    return DailySarvamError("SARVAM_UNAVAILABLE", "Sarvam provider is temporarily unavailable.", 503)


class SarvamClient:
    """Central Sarvam API client. Never scatter base URLs or API keys across modules."""

    def __init__(self, settings: Settings | None = None, http_client: httpx.AsyncClient | None = None) -> None:
        self.settings = settings or get_settings()
        self._injected_client = http_client

    @property
    def api_base(self) -> str:
        return self.settings.SARVAM_API_BASE_URL.rstrip("/")

    @property
    def voice_base(self) -> str:
        return self.settings.SARVAM_VOICE_API_BASE_URL.rstrip("/")

    def model_headers(self) -> dict[str, str]:
        key = self.settings.SARVAM_API_KEY.strip()
        if not key:
            raise BlockedIntegrationError("sarvam", "SARVAM_API_KEY is not configured")
        return {"api-subscription-key": key}

    def voice_headers(self) -> dict[str, str]:
        key = self.settings.effective_voice_api_key.strip()
        if not key:
            raise BlockedIntegrationError("sarvam_voice_agents", "SARVAM_VOICE_AGENT_API_KEY / SARVAM_API_KEY is not configured")
        return {"X-API-Key": key}

    async def request_json(
        self,
        method: str,
        url: str,
        *,
        headers: dict[str, str],
        json_body: dict[str, Any] | None = None,
        files: dict[str, Any] | None = None,
        data: dict[str, Any] | None = None,
        timeout_s: float = 20.0,
        idempotent_read: bool = False,
        max_attempts: int = 3,
    ) -> dict[str, Any]:
        """Execute Sarvam HTTP call. Retries ONLY when idempotent_read=True."""
        attempts = max_attempts if idempotent_read else 1
        last_exc: Exception | None = None

        async def _send(client: httpx.AsyncClient) -> httpx.Response:
            return await client.request(
                method,
                url,
                headers=headers,
                json=json_body,
                files=files,
                data=data,
                timeout=timeout_s,
            )

        for attempt in range(1, attempts + 1):
            try:
                with track_latency(f"sarvam:{method}:{url.split('/')[-1]}"):
                    if self._injected_client is not None:
                        resp = await _send(self._injected_client)
                    else:
                        async with httpx.AsyncClient() as client:
                            resp = await _send(client)
                if resp.status_code >= 500 and idempotent_read and attempt < attempts:
                    await asyncio.sleep((0.25 * (2 ** (attempt - 1))) + random.uniform(0, 0.1))
                    continue
                if resp.status_code >= 400:
                    raise map_sarvam_error(resp.status_code)
                parsed = resp.json() if resp.content else {}
                return parsed if isinstance(parsed, dict) else {"data": parsed}
            except (httpx.TimeoutException, httpx.TransportError) as exc:
                last_exc = exc
                if idempotent_read and attempt < attempts:
                    await asyncio.sleep((0.25 * (2 ** (attempt - 1))) + random.uniform(0, 0.1))
                    continue
                raise DailySarvamError("SARVAM_UNAVAILABLE", "Network timeout talking to Sarvam.", 503) from exc

        raise DailySarvamError("SARVAM_UNAVAILABLE", "Sarvam call exhausted retries.", 503) from last_exc

