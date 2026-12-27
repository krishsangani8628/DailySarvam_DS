# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Shared pytest fixtures for DailySarvam unit and integration suites."""

import pytest
from httpx import ASGITransport, AsyncClient

from backend.app.db.session import Base, db_manager
from backend.app.main import create_app


@pytest.fixture
async def app_client(tmp_path):
    """Spin up FastAPI app backed by an isolated async SQLite DB for deterministic tests."""
    db_file = tmp_path / "test_dailysarvam.db"
    db_url = f"sqlite+aiosqlite:///{db_file.as_posix()}"
    db_manager.init_from_url(db_url)
    assert db_manager.engine is not None
    async with db_manager.engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    app = create_app()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client

    await db_manager.close()

