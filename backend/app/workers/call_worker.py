# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Sequential outbound call worker — strictly one active call per service request/workspace."""

from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.errors import BlockedIntegrationError
from ..core.redis_client import RedisCoordinator
from ..db.models.service import CallAttempt, Vendor, VendorCandidate
from ..integrations.sarvam.client import SarvamClient
from ..integrations.sarvam.outbound_calls import SarvamOutboundCallsAdapter


async def process_queued_call_attempt(
    session: AsyncSession,
    *,
    attempt_id: str,
    redis_coord: RedisCoordinator | None = None,
) -> dict[str, Any]:
    attempt = (await session.execute(select(CallAttempt).where(CallAttempt.id == attempt_id))).scalar_one_or_none()
    if attempt is None or attempt.status != "QUEUED":
        return {"skipped": True, "reason": "NOT_QUEUED"}

    coord = redis_coord or RedisCoordinator()
    lock_key = f"active_call:{attempt.workspace_id}"
    if not await coord.acquire_supplementary_lock(lock_key, ttl_seconds=300):
        return {"skipped": True, "reason": "REDIS_LOCK_HELD"}

    try:
        cand = (await session.execute(select(VendorCandidate).where(VendorCandidate.id == attempt.candidate_id))).scalar_one()
        vendor = (await session.execute(select(Vendor).where(Vendor.id == cand.vendor_id))).scalar_one()

        if not vendor.phone_e164:
            attempt.status = "FAILED"
            await session.commit()
            return {"status": "BLOCKED", "reason": "NO_PERMITTED_VENDOR_PHONE"}

        adapter = SarvamOutboundCallsAdapter(SarvamClient())
        try:
            resp = await adapter.initiate_outbound_call(
                user_phone_number=vendor.phone_e164,
                call_attempt_id=attempt.id,
                context_variables={"service_request_id": attempt.service_request_id},
            )
            attempt.provider_attempt_id = resp.get("attempt_id")
            attempt.status = "INITIATING"
            await session.commit()
            return {"status": "INITIATING", "provider_attempt_id": attempt.provider_attempt_id}
        except BlockedIntegrationError as exc:
            attempt.status = "FAILED"
            await session.commit()
            return {"status": "BLOCKED", "reason": exc.details.get("reason", exc.message)}
    finally:
        await coord.release_lock(lock_key)

