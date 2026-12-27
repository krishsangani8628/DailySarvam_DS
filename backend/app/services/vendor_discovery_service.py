# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Vendor discovery service with provenance and deterministic hard gates."""

from datetime import datetime, timezone
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from ..core.permissions import ActorContext
from ..db.models.service import (
    ServiceRequest,
    Vendor,
    VendorCandidate,
    VendorCandidateEvidence,
    VendorSource,
)
from ..integrations.provider_registry import ProviderRegistry
from ..schemas.services import ServiceDiscoverIn

DEMO_SYNTHETIC_VENDORS = [
    {"business_name": "Shree Ganesh Plumbing (DEMO_ONLY)", "categories": ["plumbing"], "coarse_area": "Satellite", "distance_km": 3.2, "exp": 8.0, "rating": 4.6, "reviews": 120, "phone_last4": "1001"},
    {"business_name": "Jay Ambe Plumbers (DEMO_ONLY)", "categories": ["plumbing"], "coarse_area": "Maninagar", "distance_km": 6.5, "exp": 5.0, "rating": 4.2, "reviews": 40, "phone_last4": "1002"},
    {"business_name": "Shah Plumbing Works (DEMO_ONLY)", "categories": ["plumbing"], "coarse_area": "Navrangpura", "distance_km": 2.1, "exp": 2.0, "rating": 4.9, "reviews": 15, "phone_last4": "1003"},
    {"business_name": "AC Care Ahmedabad (DEMO_ONLY)", "categories": ["ac"], "coarse_area": "Satellite", "distance_km": 4.5, "exp": 9.0, "rating": 4.5, "reviews": 88, "phone_last4": "1007"},
]


def evaluate_discovery_gates(
    *,
    categories: list[str],
    suppressed: bool,
    distance_km: float | None,
    exp_years: float | None,
    req: ServiceDiscoverIn,
) -> tuple[bool, list[str]]:
    reasons: list[str] = []
    if req.service_category.lower() not in [c.lower() for c in categories]:
        reasons.append("SERVICE_MISMATCH")
    if suppressed:
        reasons.append("SUPPRESSED")
    if distance_km is None or distance_km > req.search_radius_km:
        reasons.append("OUT_OF_RADIUS")
    if exp_years is None or exp_years < req.min_experience_years:
        reasons.append("EXPERIENCE_BELOW_MIN")
    return len(reasons) == 0, reasons


async def discover_vendor_candidates(
    session: AsyncSession,
    *,
    actor: ActorContext,
    data: ServiceDiscoverIn,
) -> dict[str, Any]:
    if not data.include_synthetic_demo:
        ProviderRegistry().require_live_search()

    sr = ServiceRequest(
        workspace_id=actor.workspace_id,
        service_category=data.service_category.lower(),
        problem_symptoms=data.problem_symptoms,
        min_experience_years=data.min_experience_years,
        budget_min_inr=data.budget_min_inr,
        budget_max_inr=data.budget_max_inr,
        hard_cap_inr=data.hard_cap_inr,
        search_radius_km=data.search_radius_km,
        coarse_location=data.coarse_location,
        location_id=data.location_id,
        preferred_window=data.preferred_window,
        call_permission_granted=data.call_permission_granted,
        preferred_call_language=data.preferred_call_language,
        status="CANDIDATES_READY",
    )
    session.add(sr)
    await session.flush()

    created_cands: list[dict[str, Any]] = []
    rank = 1
    for v_data in DEMO_SYNTHETIC_VENDORS:
        ok, reasons = evaluate_discovery_gates(
            categories=v_data["categories"],
            suppressed=False,
            distance_km=v_data["distance_km"],
            exp_years=v_data["exp"],
            req=data,
        )
        vendor = Vendor(
            business_name=v_data["business_name"],
            service_categories_json=v_data["categories"],
            coarse_area=v_data["coarse_area"],
            phone_last4=v_data["phone_last4"],
            claimed_experience_years=v_data["exp"],
            rating=v_data["rating"],
            review_count=v_data["reviews"],
            is_test=True,
        )
        session.add(vendor)
        await session.flush()
        src = VendorSource(
            vendor_id=vendor.id,
            source_type="DEMO_ONLY_FIXTURE",
            source_url_or_id=f"fixture://demo/{v_data['phone_last4']}",
            searched_at=datetime.now(timezone.utc),
            permissions_note="Synthetic fixture for testing; not a real vendor",
        )
        session.add(src)
        await session.flush()
        cand = VendorCandidate(
            workspace_id=actor.workspace_id,
            service_request_id=sr.id,
            vendor_id=vendor.id,
            distance_km=v_data["distance_km"],
            rank_order=rank,
            soft_score=round(v_data["rating"] / 5.0, 2),
            gate_status="PASS" if ok else "FAIL",
            gate_reasons_json=reasons,
            status="QUEUED" if ok else "SKIPPED",
        )
        session.add(cand)
        await session.flush()
        session.add(
            VendorCandidateEvidence(
                candidate_id=cand.id,
                source_id=src.id,
                evidence_json={"is_test": True, "source_type": "DEMO_ONLY_FIXTURE"},
            )
        )
        created_cands.append({
            "candidate_id": cand.id,
            "business_name": vendor.business_name,
            "gate_status": cand.gate_status,
            "gate_reasons": cand.gate_reasons_json,
            "status": cand.status,
            "is_test": True,
        })
        rank += 1

    await session.commit()
    return {"service_request_id": sr.id, "status": sr.status, "candidates": created_cands}
