# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""SQLAlchemy 2.x async engine and session management for Neon PostgreSQL."""

from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from ..config import Settings, get_settings


class Base(DeclarativeBase):
    """Base ORM declarative model."""


def normalize_async_db_url(raw_url: str) -> str:
    """Normalize postgres:// or postgresql:// URLs to postgresql+asyncpg:// for Neon."""
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://") and "+asyncpg" not in url:
        url = "postgresql+asyncpg://" + url[len("postgresql://"):]
    return url


def build_engine(database_url: str, settings: Settings | None = None) -> AsyncEngine:
    cfg = settings or get_settings()
    norm = normalize_async_db_url(database_url)
    kwargs: dict[str, object] = {"echo": False, "future": True}
    if norm.startswith("postgresql+asyncpg://"):
        kwargs["pool_size"] = cfg.DB_POOL_SIZE
        kwargs["max_overflow"] = cfg.DB_MAX_OVERFLOW
        kwargs["pool_pre_ping"] = True
    return create_async_engine(norm, **kwargs)


class DatabaseManager:
    """Holds optional Neon engine so app boots safely even if DATABASE_URL is absent."""

    def __init__(self) -> None:
        self.engine: AsyncEngine | None = None
        self.session_factory: async_sessionmaker[AsyncSession] | None = None

    def init_from_url(self, database_url: str, settings: Settings | None = None) -> None:
        if not database_url.strip():
            self.engine = None
            self.session_factory = None
            return
        self.engine = build_engine(database_url, settings)
        self.session_factory = async_sessionmaker(
            self.engine,
            class_=AsyncSession,
            expire_on_commit=False,
        )

    async def close(self) -> None:
        if self.engine is not None:
            await self.engine.dispose()
            self.engine = None
            self.session_factory = None


db_manager = DatabaseManager()


async def get_db_session() -> AsyncIterator[AsyncSession]:
    if db_manager.session_factory is None:
        raise RuntimeError("DATABASE_URL is not configured")
    async with db_manager.session_factory() as session:
        yield session
