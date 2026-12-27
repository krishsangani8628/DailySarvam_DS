# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Multi-site location service (Home, Office, Warehouse, School, Shop, Clinic)."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.errors import ConflictError, NotFoundError
from ...core.permissions import ActorContext, assert_workspace_access
from ...core.security import SecretVault
from ...db.models.identity import Location, PrivateLocationSecret
from .schemas import LocationCreateIn, LocationPublicOut, LocationUpdateIn
from .vault import store_exact_address


async def create_location(
    session: AsyncSession,
    *,
    actor: ActorContext,
    vault: SecretVault,
    data: LocationCreateIn,
) -> LocationPublicOut:
    existing = (
        await session.execute(
            select(Location).where(Location.workspace_id == actor.workspace_id, Location.alias == data.alias)
        )
    ).scalar_one_or_none()
    if existing is not None:
        raise ConflictError("DUPLICATE_LOCATION_ALIAS", f"Location alias '{data.alias}' already exists.")

    loc = Location(
        workspace_id=actor.workspace_id,
        alias=data.alias,
        location_type=data.location_type.upper(),
        city=data.city,
        locality=data.locality,
        pin_code=data.pin_code,
        coarse_lat=data.coarse_lat,
        coarse_lng=data.coarse_lng,
    )
    session.add(loc)
    await session.flush()

    has_secret = False
    if data.exact_address:
        await store_exact_address(
            session,
            vault=vault,
            workspace_id=actor.workspace_id,
            location_id=loc.id,
            exact_address=data.exact_address,
            access_instructions=data.access_instructions or "",
        )
        has_secret = True

    await session.commit()
    return LocationPublicOut(
        id=loc.id,
        alias=loc.alias,
        location_type=loc.location_type,
        city=loc.city,
        locality=loc.locality,
        pin_code=loc.pin_code,
        verification_status=loc.verification_status,
        disclosure_policy=loc.disclosure_policy,
        has_encrypted_secret=has_secret,
    )


async def list_locations(session: AsyncSession, *, actor: ActorContext) -> list[LocationPublicOut]:
    locs = (
        await session.execute(
            select(Location).where(Location.workspace_id == actor.workspace_id).order_by(Location.alias)
        )
    ).scalars().all()
    secrets_rows = (
        await session.execute(
            select(PrivateLocationSecret.location_id).where(PrivateLocationSecret.workspace_id == actor.workspace_id)
        )
    ).scalars().all()
    secret_ids = set(secrets_rows)
    return [
        LocationPublicOut(
            id=loc.id,
            alias=loc.alias,
            location_type=loc.location_type,
            city=loc.city,
            locality=loc.locality,
            pin_code=loc.pin_code,
            verification_status=loc.verification_status,
            disclosure_policy=loc.disclosure_policy,
            has_encrypted_secret=loc.id in secret_ids,
        )
        for loc in locs
    ]


async def update_location(
    session: AsyncSession,
    *,
    actor: ActorContext,
    location_id: str,
    data: LocationUpdateIn,
) -> LocationPublicOut:
    loc = (await session.execute(select(Location).where(Location.id == location_id))).scalar_one_or_none()
    if loc is None:
        raise NotFoundError("Location", location_id)
    assert_workspace_access(actor, loc.workspace_id)
    for field in ("alias", "city", "locality", "pin_code", "disclosure_policy"):
        val = getattr(data, field)
        if val is not None:
            setattr(loc, field, val)
    await session.commit()
    has_sec = (
        await session.execute(select(PrivateLocationSecret.id).where(PrivateLocationSecret.location_id == loc.id))
    ).scalar_one_or_none() is not None
    return LocationPublicOut(
        id=loc.id,
        alias=loc.alias,
        location_type=loc.location_type,
        city=loc.city,
        locality=loc.locality,
        pin_code=loc.pin_code,
        verification_status=loc.verification_status,
        disclosure_policy=loc.disclosure_policy,
        has_encrypted_secret=has_sec,
    )

