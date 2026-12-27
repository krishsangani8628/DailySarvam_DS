# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Document AI / Sarvam Vision asynchronous jobs: parse, extract, split, classify, translate."""

import asyncio
from typing import Any

from .client import SarvamClient

MODEL_VISION = "sarvam-vision-v1"
TERMINAL_JOB_STATES = {"completed", "failed", "cancelled"}


class SarvamDocumentAIAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def submit_job(
        self,
        job_kind: str,
        *,
        file_bytes: bytes,
        filename: str,
        mime_type: str,
        options: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        if job_kind not in {"parse", "extract", "split", "classify", "translate"}:
            raise ValueError(f"Unsupported Document AI job_kind: {job_kind}")
        url = f"{self.client.api_base}/doc-ai/v1/job/{job_kind}"
        data: dict[str, Any] = {"model": MODEL_VISION}
        if options:
            data.update({k: str(v) for k, v in options.items() if v is not None})
        return await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            files={"file": (filename, file_bytes, mime_type)},
            data=data,
            timeout_s=30.0,
        )

    async def get_status(self, job_id: str) -> dict[str, Any]:
        url = f"{self.client.api_base}/doc-ai/v1/job/{job_id}/status"
        return await self.client.request_json(
            "GET",
            url,
            headers=self.client.model_headers(),
            timeout_s=15.0,
            idempotent_read=True,
        )

    async def get_results(self, job_id: str) -> dict[str, Any]:
        url = f"{self.client.api_base}/doc-ai/v1/job/{job_id}/results"
        return await self.client.request_json(
            "GET",
            url,
            headers=self.client.model_headers(),
            timeout_s=20.0,
            idempotent_read=True,
        )

    async def poll_until_done(self, job_id: str, *, delay_s: float = 0.5, max_attempts: int = 20) -> dict[str, Any]:
        for _ in range(max_attempts):
            st = await self.get_status(job_id)
            state = str(st.get("status", "")).lower()
            if state == "completed":
                return await self.get_results(job_id)
            if state in {"failed", "cancelled"}:
                return st
            if delay_s > 0:
                await asyncio.sleep(delay_s)
        return {"job_id": job_id, "status": "timeout"}

