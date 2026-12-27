# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""DEMO_ONLY seed script for local development; contains zero real personal or medical data."""

import asyncio

from backend.app.config import get_settings
from backend.app.db.models.identity import Location, Workspace
from backend.app.db.session import Base, db_manager


async def seed_demo() -> None:
    settings = get_settings()
    url = settings.DATABASE_URL or "sqlite+aiosqlite:///./dailysarvam_demo.db"
    db_manager.init_from_url(url, settings)
    assert db_manager.engine is not None and db_manager.session_factory is not None
    async with db_manager.engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with db_manager.session_factory() as session:
        ws = Workspace(kind="PERSONAL", name="DEMO_ONLY Workspace", is_guest=True)
        session.add(ws)
        await session.flush()
        for alias, ltype, loc in [("Home", "HOME", "Satellite"), ("Office", "OFFICE", "SG Highway"), ("Warehouse", "WAREHOUSE", "Narol")]:
            session.add(Location(workspace_id=ws.id, alias=alias, location_type=ltype, city="Ahmedabad", locality=loc, verification_status="DEMO_ONLY"))
        await session.commit()
        print(f"Created DEMO_ONLY workspace: {ws.id}")
    await db_manager.close()


if __name__ == "__main__":
    asyncio.run(seed_demo())

