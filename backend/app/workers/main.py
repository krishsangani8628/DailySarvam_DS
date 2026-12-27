# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Persistent Python worker process entry point (Section 8 & 17.1)."""

import asyncio

from ..config import get_settings
from ..core.logging import configure_logging, get_logger
from ..db.session import db_manager
from .domain_workers import process_due_followups, recover_interrupted_batches
from .outbox_worker import drain_pending_outbox

logger = get_logger("worker")


async def run_worker_cycle() -> None:
    if db_manager.session_factory is None:
        return
    async with db_manager.session_factory() as session:
        await drain_pending_outbox(session)
        await process_due_followups(session)
        await recover_interrupted_batches(session)


async def worker_loop() -> None:
    settings = get_settings()
    configure_logging(settings.LOG_LEVEL)
    db_manager.init_from_url(settings.DATABASE_URL, settings)
    logger.info("DailySarvam Python worker started")
    try:
        while True:
            await run_worker_cycle()
            await asyncio.sleep(5)
    finally:
        await db_manager.close()


if __name__ == "__main__":
    asyncio.run(worker_loop())

