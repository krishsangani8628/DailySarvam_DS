# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Upstash Redis coordination client (TTL cache, rate limits, supplementary locks).

Neon PostgreSQL remains the durable source of truth. Redis is strictly short-lived coordination.
"""

import json
from typing import Any

from upstash_redis.asyncio import Redis as UpstashAsyncRedis

from ..config import Settings, get_settings


class RedisCoordinator:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self._client: UpstashAsyncRedis | None = None
        if self.is_configured:
            self._client = UpstashAsyncRedis(
                url=self.settings.UPSTASH_REDIS_REST_URL.strip(),
                token=self.settings.UPSTASH_REDIS_REST_TOKEN.strip(),
            )

    @property
    def is_configured(self) -> bool:
        return bool(
            self.settings.UPSTASH_REDIS_REST_URL.strip()
            and self.settings.UPSTASH_REDIS_REST_TOKEN.strip()
        )

    def _k(self, key: str) -> str:
        return f"{self.settings.REDIS_KEY_PREFIX}:{key}"

    async def get_json(self, key: str) -> Any | None:
        if self._client is None:
            return None
        val = await self._client.get(self._k(key))
        if val is None:
            return None
        return json.loads(val) if isinstance(val, str) else val

    async def set_json(self, key: str, value: Any, ttl_seconds: int = 120) -> bool:
        if self._client is None:
            return False
        await self._client.set(self._k(key), json.dumps(value), ex=ttl_seconds)
        return True

    async def delete(self, key: str) -> None:
        if self._client is not None:
            await self._client.delete(self._k(key))

    async def acquire_supplementary_lock(self, lock_name: str, ttl_seconds: int = 60) -> bool:
        """Supplementary lock only; DB constraints remain authoritative."""
        if self._client is None:
            return True
        ok = await self._client.set(self._k(f"lock:{lock_name}"), "1", nx=True, ex=ttl_seconds)
        return bool(ok)

    async def release_lock(self, lock_name: str) -> None:
        await self.delete(f"lock:{lock_name}")

    async def check_rate_limit(self, bucket: str, limit: int, window_seconds: int = 60) -> tuple[bool, int]:
        if self._client is None:
            return True, limit
        full_key = self._k(f"rl:{bucket}")
        count = int(await self._client.incr(full_key))
        if count == 1:
            await self._client.expire(full_key, window_seconds)
        return count <= limit, max(0, limit - count)

