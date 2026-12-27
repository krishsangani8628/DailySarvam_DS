# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""External provider adapter contracts (search, maps, telephony, calendar, email, finance)."""

from dataclasses import dataclass
from typing import Any

from ..config import Settings, get_settings
from ..core.errors import BlockedIntegrationError


@dataclass(frozen=True)
class ProviderAdapterStatus:
    name: str
    configured: bool
    status: str


class ProviderRegistry:
    """Explicit provider status registry — never returns fabricated external results."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def search_status(self) -> ProviderAdapterStatus:
        ok = bool(self.settings.SERVICE_SEARCH_PROVIDER.strip() and self.settings.SERVICE_SEARCH_API_KEY.strip())
        return ProviderAdapterStatus("service_search", ok, "READY" if ok else "BLOCKED")

    def maps_status(self) -> ProviderAdapterStatus:
        ok = bool(self.settings.MAPS_PROVIDER.strip() and self.settings.MAPS_API_KEY.strip())
        return ProviderAdapterStatus("maps", ok, "READY" if ok else "BLOCKED")

    def calendar_status(self) -> ProviderAdapterStatus:
        ok = bool(self.settings.GOOGLE_CALENDAR_CLIENT_ID.strip() and self.settings.GOOGLE_CALENDAR_CLIENT_SECRET.strip())
        return ProviderAdapterStatus("google_calendar", ok, "READY" if ok else "BLOCKED")

    def email_status(self) -> ProviderAdapterStatus:
        ok = bool(self.settings.EMAIL_PROVIDER_API_KEY.strip())
        return ProviderAdapterStatus("email", ok, "READY" if ok else "BLOCKED")

    def require_live_search(self) -> dict[str, Any]:
        st = self.search_status()
        if not st.configured:
            raise BlockedIntegrationError(st.name, "SERVICE_SEARCH_PROVIDER / SERVICE_SEARCH_API_KEY missing")
        return {"provider": self.settings.SERVICE_SEARCH_PROVIDER}
