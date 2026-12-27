# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Mount all /api/v1 routers."""

from fastapi import APIRouter

from . import (
    bookings_and_web,
    complaints,
    documents_and_medical,
    intake,
    integrations,
    locations,
    profile_and_actions,
    services_and_calls,
    sessions,
    voice,
    voice_tools,
    webhooks,
    workspaces_and_finance,
)

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(sessions.router)
api_router.include_router(voice.router)
api_router.include_router(voice_tools.router)
api_router.include_router(webhooks.router)
api_router.include_router(integrations.router)
api_router.include_router(intake.router)
api_router.include_router(locations.router)
api_router.include_router(profile_and_actions.profile_router)
api_router.include_router(profile_and_actions.actions_router)
api_router.include_router(services_and_calls.services_router)
api_router.include_router(services_and_calls.calls_router)
api_router.include_router(bookings_and_web.bookings_router)
api_router.include_router(bookings_and_web.web_actions_router)
api_router.include_router(complaints.router)
api_router.include_router(documents_and_medical.docs_router)
api_router.include_router(documents_and_medical.medical_router)
api_router.include_router(workspaces_and_finance.workspaces_router)
api_router.include_router(workspaces_and_finance.finance_router)
