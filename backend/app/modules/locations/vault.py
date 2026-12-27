# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Encrypted private address vault — R4 gate enforced before exact address decryption."""

from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.errors import NotFoundError
from ...core.permissions import ActorContext, assert_action_authorized, assert_workspace_access
from ...core.security import SecretVault
from ...db.models.identity import Location, PrivateLocationSecret
from ...db.models.operations import AuditLog


async def store_exact_address(
    session: AsyncSession,
    *,
    vault: SecretVault,
    workspace_id: str,
    location_id: str,
    exact_address: str,
    access_instructions: str = "",
) -> PrivateLocationSecret:
    encrypted = vault.encrypt_json(
        {"exact_address": exact_address, "access_instructions": access_instructions}
    )
    existing = (
        await session.execute(
            select(PrivateLocationSecret).where(PrivateLocationSecret.location_id == location_id)
        )
    ).scalar_one_or_none()
    if existing is None:
        sec = PrivateLocationSecret(
            workspace_id=workspace_id,
            location_id=location_id,
            encrypted_exact_address=encrypted,
            key_version=vault.key_version,
        )
        session.add(sec)
    else:
        existing.encrypted_exact_address = encrypted
        existing.key_version = vault.key_version
        sec = existing
    await session.flush()
    return sec


async def disclose_exact_address_with_approval(
    session: AsyncSession,
    *,
    actor: ActorContext,
    vault: SecretVault,
    location_id: str,
    approved: bool,
    recipient_label: str,
    purpose: str,
    booking_id: str | None = None,
) -> dict[str, Any]:
    """R4-protected exact address disclosure — requires explicit per-location approval."""
    loc = (await session.execute(select(Location).where(Location.id == location_id))).scalar_one_or_none()
    if loc is None:
        raise NotFoundError("Location", location_id)
    assert_workspace_access(actor, loc.workspace_id)
    required_scope = f"location:{location_id}:disclose"
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=loc.workspace_id,
        action_type="disclose_exact_address",
        approved=approved,
        approval_scope=required_scope if approved else None,
        required_scope=required_scope,
    )

    sec = (
        await session.execute(
            select(PrivateLocationSecret).where(PrivateLocationSecret.location_id == location_id)
        )
    ).scalar_one_or_none()
    if sec is None:
        raise NotFoundError("PrivateLocationSecret", location_id)

    data = vault.decrypt_json(sec.encrypted_exact_address)
    sec.last_disclosed_at = datetime.now(timezone.utc)
    sec.last_disclosed_to = recipient_label
    session.add(
        AuditLog(
            workspace_id=loc.workspace_id,
            actor_id=actor.actor_id,
            action="LOCATION_EXACT_ADDRESS_DISCLOSED",
            target_type="location",
            target_id=location_id,
            detail_json={"recipient": recipient_label, "purpose": purpose, "booking_id": booking_id},
        )
    )
    await session.commit()
    return {
        "location_id": location_id,
        "alias": loc.alias,
        "exact_address": data.get("exact_address", ""),
        "access_instructions": data.get("access_instructions", ""),
        "disclosed_to": recipient_label,
    }

