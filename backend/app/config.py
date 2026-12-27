# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""DailySarvam centralized configuration and feature-level startup validation."""

from functools import lru_cache
from typing import Any

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables / local .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )

    # App
    APP_ENV: str = "development"
    APP_NAME: str = "DailySarvam"
    PUBLIC_BASE_URL: str = "http://localhost:8000"
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    CORS_ALLOWED_ORIGINS: str = "http://localhost:5173"
    LOG_LEVEL: str = "INFO"

    # Session / security
    GUEST_SESSION_SIGNING_SECRET: str = ""
    APP_ENCRYPTION_KEY: str = ""
    COOKIE_SECURE: bool = False
    GUEST_SESSION_TTL_HOURS: int = 24

    # Neon PostgreSQL
    DATABASE_URL: str = ""
    DATABASE_DIRECT_URL: str = ""
    DB_POOL_SIZE: int = 5
    DB_MAX_OVERFLOW: int = 5

    # Upstash Redis
    UPSTASH_REDIS_REST_URL: str = ""
    UPSTASH_REDIS_REST_TOKEN: str = ""
    REDIS_KEY_PREFIX: str = "dailysarvam"

    # Sarvam APIs
    SARVAM_API_KEY: str = ""
    SARVAM_API_BASE_URL: str = "https://api.sarvam.ai"
    SARVAM_VOICE_API_BASE_URL: str = "https://apps.sarvam.ai/api"

    # Sarvam Voice Agents workspace / app (supports canonical & legacy env aliases)
    SARVAM_ORG_ID: str = ""
    SARVAM_WORKSPACE_ID: str = ""
    SARVAM_VOICE_AGENT_APP_ID: str = ""
    SARVAM_VOICE_AGENT_APP_VERSION: str = ""
    SARVAM_TELEPHONY_CONNECTION_ID: str = ""
    SARVAM_AGENT_PHONE_NUMBER: str = ""
    SARVAM_VOICE_SESSION_CONFIG_ID: str = ""
    SARVAM_WEBHOOK_SHARED_SECRET: str = ""

    # Legacy alias fallbacks from pre-FastAPI .env
    SARVAM_VOICE_AGENT_API_KEY: str = ""
    SARVAM_VOICE_ORG_ID: str = ""
    SARVAM_VOICE_WORKSPACE_ID: str = ""
    SARVAM_VOICE_APP_ID: str = ""
    SARVAM_VOICE_APP_VERSION: str = ""
    SARVAM_VOICE_CONNECTION_ID: str = ""
    SARVAM_VOICE_AGENT_PHONE: str = ""
    SARVAM_VOICE_WEBHOOK_SECRET: str = ""

    # Search & maps
    SERVICE_SEARCH_PROVIDER: str = ""
    SERVICE_SEARCH_API_KEY: str = ""
    MAPS_PROVIDER: str = ""
    MAPS_API_KEY: str = ""

    # Private S3-compatible object storage
    OBJECT_STORAGE_ENDPOINT: str = ""
    OBJECT_STORAGE_BUCKET: str = ""
    OBJECT_STORAGE_REGION: str = "auto"
    OBJECT_STORAGE_ACCESS_KEY_ID: str = ""
    OBJECT_STORAGE_SECRET_ACCESS_KEY: str = ""
    OBJECT_STORAGE_PUBLIC_BASE_URL: str = ""

    # Optional connectors
    GOOGLE_CALENDAR_CLIENT_ID: str = ""
    GOOGLE_CALENDAR_CLIENT_SECRET: str = ""
    EMAIL_PROVIDER_API_KEY: str = ""
    SMS_PROVIDER_API_KEY: str = ""
    TELEPHONY_PROVIDER_ACCOUNT_ID: str = ""
    TELEPHONY_PROVIDER_AUTH_TOKEN: str = ""

    # Feature gates
    ENABLE_LIVE_OUTBOUND_CALLS: bool = False
    ENABLE_LIVE_BROWSER_SUBMISSIONS: bool = False
    ENABLE_REAL_PAYMENTS: bool = False
    ENABLE_MEDICAL_MODULE: bool = True
    ENABLE_MANAGED_AGENTS: bool = False

    # Language & quota defaults
    DEFAULT_LANG: str = "en"
    QUOTA_PER_DAY: int = Field(default=50, ge=1)

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def effective_sarvam_org_id(self) -> str:
        return self.SARVAM_ORG_ID or self.SARVAM_VOICE_ORG_ID

    @property
    def effective_sarvam_workspace_id(self) -> str:
        return self.SARVAM_WORKSPACE_ID or self.SARVAM_VOICE_WORKSPACE_ID

    @property
    def effective_voice_app_id(self) -> str:
        return self.SARVAM_VOICE_AGENT_APP_ID or self.SARVAM_VOICE_APP_ID

    @property
    def effective_voice_app_version(self) -> str:
        return self.SARVAM_VOICE_AGENT_APP_VERSION or self.SARVAM_VOICE_APP_VERSION

    @property
    def effective_connection_id(self) -> str:
        return self.SARVAM_TELEPHONY_CONNECTION_ID or self.SARVAM_VOICE_CONNECTION_ID

    @property
    def effective_agent_phone(self) -> str:
        return self.SARVAM_AGENT_PHONE_NUMBER or self.SARVAM_VOICE_AGENT_PHONE

    @property
    def effective_webhook_secret(self) -> str:
        return self.SARVAM_WEBHOOK_SHARED_SECRET or self.SARVAM_VOICE_WEBHOOK_SECRET

    @property
    def effective_voice_api_key(self) -> str:
        return self.SARVAM_VOICE_AGENT_API_KEY or self.SARVAM_API_KEY

    def feature_readiness(self) -> dict[str, dict[str, Any]]:
        """Validate required env variables per feature without crashing on optional missing keys."""
        db_ok = bool(self.DATABASE_URL.strip())
        redis_ok = bool(self.UPSTASH_REDIS_REST_URL.strip() and self.UPSTASH_REDIS_REST_TOKEN.strip())
        sarvam_ok = bool(self.SARVAM_API_KEY.strip())
        voice_agent_ok = all(
            bool(v.strip())
            for v in (
                self.effective_voice_api_key,
                self.effective_sarvam_org_id,
                self.effective_sarvam_workspace_id,
                self.effective_voice_app_id,
                self.effective_connection_id,
                self.effective_agent_phone,
            )
        )
        storage_ok = all(
            bool(v.strip())
            for v in (
                self.OBJECT_STORAGE_ENDPOINT,
                self.OBJECT_STORAGE_BUCKET,
                self.OBJECT_STORAGE_ACCESS_KEY_ID,
                self.OBJECT_STORAGE_SECRET_ACCESS_KEY,
            )
        )
        search_ok = bool(self.SERVICE_SEARCH_PROVIDER.strip() and self.SERVICE_SEARCH_API_KEY.strip())
        maps_ok = bool(self.MAPS_PROVIDER.strip() and self.MAPS_API_KEY.strip())

        return {
            "neon_postgres": {
                "configured": db_ok,
                "status": "READY" if db_ok else "BLOCKED_MISSING_DATABASE_URL",
            },
            "upstash_redis": {
                "configured": redis_ok,
                "status": "READY" if redis_ok else "BLOCKED_MISSING_UPSTASH_CREDENTIALS",
            },
            "sarvam_models": {
                "configured": sarvam_ok,
                "status": "READY" if sarvam_ok else "BLOCKED_MISSING_SARVAM_API_KEY",
            },
            "sarvam_voice_outbound": {
                "configured": voice_agent_ok and self.ENABLE_LIVE_OUTBOUND_CALLS,
                "credentials_present": voice_agent_ok,
                "gate_enabled": self.ENABLE_LIVE_OUTBOUND_CALLS,
                "status": (
                    "READY"
                    if (voice_agent_ok and self.ENABLE_LIVE_OUTBOUND_CALLS)
                    else ("BLOCKED_GATE_DISABLED" if voice_agent_ok else "BLOCKED_MISSING_VOICE_AGENT_CONFIG")
                ),
            },
            "object_storage": {
                "configured": storage_ok,
                "status": "READY" if storage_ok else "BLOCKED_MISSING_OBJECT_STORAGE",
            },
            "vendor_search": {
                "configured": search_ok,
                "status": "READY" if search_ok else "BLOCKED_MISSING_SEARCH_PROVIDER",
            },
            "maps": {
                "configured": maps_ok,
                "status": "READY" if maps_ok else "BLOCKED_MISSING_MAPS_PROVIDER",
            },
            "browser_automation": {
                "configured": True,
                "live_submissions_enabled": self.ENABLE_LIVE_BROWSER_SUBMISSIONS,
                "status": "READY_PREVIEW_ONLY" if not self.ENABLE_LIVE_BROWSER_SUBMISSIONS else "READY",
            },
            "medical_module": {
                "configured": self.ENABLE_MEDICAL_MODULE,
                "status": "READY" if self.ENABLE_MEDICAL_MODULE else "DISABLED",
            },
            "managed_agents": {
                "configured": self.ENABLE_MANAGED_AGENTS and sarvam_ok,
                "status": "READY" if (self.ENABLE_MANAGED_AGENTS and sarvam_ok) else "DISABLED",
            },
            "real_payments": {
                "configured": False,
                "status": "DISABLED_POLICY",
            },
        }


@lru_cache
def get_settings() -> Settings:
    """Return cached Settings instance."""
    return Settings()

