# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""BookingAdapter Protocol (Section 6.4) and sandbox/demo provider adapter."""

from datetime import datetime, timezone
from typing import Protocol

from ...core.observability import new_id
from ...schemas.bookings import (
    Approval,
    Availability,
    BookingOption,
    BookingRequest,
    BookingResult,
    BookingStatus,
    Quote,
    TimeWindow,
)


class BookingAdapter(Protocol):
    async def search(self, request: BookingRequest) -> list[BookingOption]: ...
    async def availability(self, option_id: str, window: TimeWindow) -> Availability: ...
    async def quote(self, option_id: str, request: BookingRequest) -> Quote: ...
    async def create_booking(self, option_id: str, approval: Approval) -> BookingResult: ...
    async def get_booking(self, provider_booking_id: str) -> BookingStatus: ...
    async def cancel(self, provider_booking_id: str, approval: Approval) -> BookingResult: ...
    async def reschedule(self, provider_booking_id: str, new_slot: TimeWindow, approval: Approval) -> BookingResult: ...


class SandboxBookingAdapter:
    """Explicitly labeled sandbox adapter for automated testing when live partner API is absent."""

    name = "sandbox_booking"

    async def search(self, request: BookingRequest) -> list[BookingOption]:
        return [
            BookingOption(
                option_id=f"sbx_{request.category.lower()}_1",
                provider_adapter=self.name,
                provider_name=f"Sandbox {request.category.title()} Provider",
                category=request.category,
                coarse_area=request.coarse_location,
                estimated_total_inr=min(request.budget_max_inr or 1200, 1200),
                is_demo=True,
            )
        ]

    async def availability(self, option_id: str, window: TimeWindow) -> Availability:
        return Availability(option_id=option_id, available=True, slots=[window])

    async def quote(self, option_id: str, request: BookingRequest) -> Quote:
        return Quote(
            visit_fee_inr=200,
            total_inr=1200,
            taxes_inr=100,
            deposit_inr=0,
            cancellation_rules="Free cancellation up to 2 hours before slot (sandbox).",
        )

    async def create_booking(self, option_id: str, approval: Approval) -> BookingResult:
        if not approval.approved:
            return BookingResult(confirmed=False, status="APPROVAL_REQUIRED", evidence={"sandbox": True})
        ref = new_id("SBXBK")
        return BookingResult(
            confirmed=True,
            provider_booking_id=ref,
            status="CONFIRMED",
            evidence={"sandbox": True, "provider_ref": ref, "option_id": option_id},
        )

    async def get_booking(self, provider_booking_id: str) -> BookingStatus:
        return BookingStatus(
            provider_booking_id=provider_booking_id,
            status="CONFIRMED",
            updated_at=datetime.now(timezone.utc).isoformat(),
        )

    async def cancel(self, provider_booking_id: str, approval: Approval) -> BookingResult:
        if not approval.approved:
            return BookingResult(confirmed=False, status="APPROVAL_REQUIRED")
        return BookingResult(confirmed=True, provider_booking_id=provider_booking_id, status="CANCELLED")

    async def reschedule(self, provider_booking_id: str, new_slot: TimeWindow, approval: Approval) -> BookingResult:
        if not approval.approved:
            return BookingResult(confirmed=False, status="APPROVAL_REQUIRED")
        return BookingResult(
            confirmed=True,
            provider_booking_id=provider_booking_id,
            status="RESCHEDULED",
            evidence={"new_start": new_slot.start.isoformat()},
        )

