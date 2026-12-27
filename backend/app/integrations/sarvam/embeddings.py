# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""EmbeddingGemma 2 adapter for semantic retrieval of memory, sites, and duplicate issues."""

import math
from typing import Any

from .client import SarvamClient

MODEL_EMBED = "embeddinggemma-2"


def cosine_similarity(a: list[float], b: list[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return dot / (na * nb)


class SarvamEmbeddingsAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def embed_texts(self, texts: list[str]) -> list[list[float]]:
        clean = [f"title: none | text: {t[:2000]}" for t in texts if t and t.strip()]
        if not clean:
            return []
        url = f"{self.client.api_base}/v2/embeddings"
        resp: dict[str, Any] = await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={"model": MODEL_EMBED, "input": clean[:32]},
            timeout_s=20.0,
            idempotent_read=True,
        )
        rows = resp.get("data") or []
        return [row.get("embedding", []) for row in rows if isinstance(row, dict)]

