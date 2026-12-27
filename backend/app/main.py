# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""FastAPI entry point for DailySarvam modular monolith."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .api.v1 import health
from .api.v1.router import api_router
from .config import get_settings
from .core.errors import DailySarvamError
from .core.logging import configure_logging
from .core.observability import set_request_context
from .db.session import db_manager


@asynccontextmanager
async def lifespan(_app: FastAPI):
    settings = get_settings()
    configure_logging(settings.LOG_LEVEL)
    db_manager.init_from_url(settings.DATABASE_URL, settings)
    try:
        yield
    finally:
        await db_manager.close()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="DailySarvam API",
        version="1.1.0",
        description="Pan-India multilingual single-or-multi-problem voice-to-action system.",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list or ["http://localhost:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.middleware("http")
    async def attach_correlation_ids(request: Request, call_next):
        rid, cid = set_request_context(
            request.headers.get("X-Request-ID"),
            request.headers.get("X-Correlation-ID"),
        )
        response = await call_next(request)
        response.headers["X-Request-ID"] = rid
        response.headers["X-Correlation-ID"] = cid
        response.headers.setdefault("Permissions-Policy", "microphone=(self), camera=(), geolocation=()")
        return response

    @app.exception_handler(DailySarvamError)
    async def handle_domain_error(_request: Request, exc: DailySarvamError):
        return JSONResponse(
            status_code=exc.status_code,
            content={"code": exc.code, "message": exc.message, "details": exc.details},
        )

    app.include_router(health.router)
    app.include_router(api_router)
    frontend_dir = Path(__file__).resolve().parents[2] / "frontend"
    if frontend_dir.is_dir():
        app.mount("/", StaticFiles(directory=str(frontend_dir), html=True), name="frontend")
    return app


app = create_app()
