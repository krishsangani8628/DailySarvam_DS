# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Multi-site locations & encrypted exact-address disclosure routes (Section 24.9)."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.location_resolver import detect_location_alias_in_clause
from ...core.permissions import ActorContext, assert_workspace_access
from ...core.security import SecretVault
from ...db.models.identity import Location
from ...dependencies import db_session_dep, get_vault, require_actor
from ...modules.locations.schemas import (
    ApproveDisclosureIn,
    LocationCreateIn,
    LocationPublicOut,
    LocationUpdateIn,
    ResolveAliasIn,
)
from ...modules.locations.service import create_location, list_locations, update_location
from ...modules.locations.vault import disclose_exact_address_with_approval

router = APIRouter(prefix="/locations", tags=["locations"])


@router.post("", response_model=LocationPublicOut, status_code=status.HTTP_201_CREATED)
async def create_site(
    body: LocationCreateIn,
    actor: ActorContext = Depends(require_actor),
    vault: SecretVault = Depends(get_vault),
    session: AsyncSession = Depends(db_session_dep),
) -> LocationPublicOut:
    return await create_location(session, actor=actor, vault=vault, data=body)


@router.get("", response_model=list[LocationPublicOut])
async def get_sites(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[LocationPublicOut]:
    return await list_locations(session, actor=actor)


@router.patch("/{location_id}", response_model=LocationPublicOut)
async def patch_site(
    location_id: str,
    body: LocationUpdateIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> LocationPublicOut:
    return await update_location(session, actor=actor, location_id=location_id, data=body)


@router.post("/{location_id}/resolve-alias")
async def resolve_site_alias(
    location_id: str,
    body: ResolveAliasIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    loc = (await session.execute(select(Location).where(Location.id == location_id))).scalar_one_or_none()
    if loc is None:
        raise HTTPException(status_code=404, detail="LOCATION_NOT_FOUND")
    assert_workspace_access(actor, loc.workspace_id)
    detected = detect_location_alias_in_clause(body.phrase)
    return {"location_id": loc.id, "alias": loc.alias, "detected_phrase_alias": detected}


@router.post("/{location_id}/approve-disclosure")
async def approve_address_disclosure(
    location_id: str,
    body: ApproveDisclosureIn,
    actor: ActorContext = Depends(require_actor),
    vault: SecretVault = Depends(get_vault),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    return await disclose_exact_address_with_approval(
        session,
        actor=actor,
        vault=vault,
        location_id=location_id,
        approved=body.approved,
        recipient_label=body.recipient_label,
        purpose=body.purpose,
        booking_id=body.booking_id,
    )


@router.get("/{location_id}/disclosure-policy")
async def get_disclosure_policy(
    location_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    loc = (await session.execute(select(Location).where(Location.id == location_id))).scalar_one_or_none()
    if loc is None:
        raise HTTPException(status_code=404, detail="LOCATION_NOT_FOUND")
    assert_workspace_access(actor, loc.workspace_id)
    return {
        "location_id": loc.id,
        "alias": loc.alias,
        "coarse_locality": loc.locality,
        "city": loc.city,
        "disclosure_policy": loc.disclosure_policy,
        "exact_address_exposed_by_default": False,
    }

