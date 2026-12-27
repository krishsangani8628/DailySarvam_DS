# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Private S3-compatible object storage (e.g. Cloudflare R2) with short-lived signed URLs."""

from typing import Any

import boto3
from botocore.config import Config as BotoConfig

from ...config import Settings, get_settings
from ...core.errors import BlockedIntegrationError


class PrivateObjectStorage:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    @property
    def is_configured(self) -> bool:
        return all(
            bool(v.strip())
            for v in (
                self.settings.OBJECT_STORAGE_ENDPOINT,
                self.settings.OBJECT_STORAGE_BUCKET,
                self.settings.OBJECT_STORAGE_ACCESS_KEY_ID,
                self.settings.OBJECT_STORAGE_SECRET_ACCESS_KEY,
            )
        )

    def _client(self) -> Any:
        if not self.is_configured:
            raise BlockedIntegrationError("object_storage", "Private S3/R2 storage credentials not configured")
        return boto3.client(
            "s3",
            endpoint_url=self.settings.OBJECT_STORAGE_ENDPOINT.strip(),
            aws_access_key_id=self.settings.OBJECT_STORAGE_ACCESS_KEY_ID.strip(),
            aws_secret_access_key=self.settings.OBJECT_STORAGE_SECRET_ACCESS_KEY.strip(),
            region_name=self.settings.OBJECT_STORAGE_REGION.strip() or "auto",
            config=BotoConfig(signature_version="s3v4"),
        )

    def put_private_bytes(self, *, object_key: str, data: bytes, content_type: str) -> str:
        client = self._client()
        client.put_object(
            Bucket=self.settings.OBJECT_STORAGE_BUCKET.strip(),
            Key=object_key,
            Body=data,
            ContentType=content_type,
        )
        return object_key

    def create_signed_read_url(self, *, object_key: str, expires_in_seconds: int = 300) -> str:
        client = self._client()
        return str(
            client.generate_presigned_url(
                "get_object",
                Params={"Bucket": self.settings.OBJECT_STORAGE_BUCKET.strip(), "Key": object_key},
                ExpiresIn=expires_in_seconds,
            )
        )

