# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Liveness and readiness endpoints (/health/live, /health/ready)."""

from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy import text

from ...config import Settings, get_settings
from ...db.session import db_manager

router = APIRouter(tags=["health"])


@router.get("/health/live")
async def health_live() -> dict[str, str]:
    """Process liveness only."""
    return {"status": "alive"}


@router.get("/health/ready")
async def health_ready(settings: Settings = Depends(get_settings)) -> dict[str, Any]:
    """Check DB, Redis, and optional integration readiness without exposing secrets."""
    readiness = settings.feature_readiness()
    db_connected = False
    if db_manager.session_factory is not None:
        try:
            async with db_manager.session_factory() as session:
                await session.execute(text("SELECT 1"))
            db_connected = True
        except Exception:
            db_connected = False

    readiness["neon_postgres"]["connected"] = db_connected
    overall = "ready" if db_connected else "degraded"
    return {
        "status": overall,
        "app": settings.APP_NAME,
        "env": settings.APP_ENV,
        "features": readiness,
    }

