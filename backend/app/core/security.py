# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Guest session signing, secret-safe token hashing, and address/secret encryption vault."""

import base64
import hashlib
import hmac
import json
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from cryptography.fernet import Fernet, InvalidToken


def _derive_fernet_key(raw_key: str) -> bytes:
    """Derive a valid 32-byte URL-safe base64 Fernet key from APP_ENCRYPTION_KEY."""
    digest = hashlib.sha256(raw_key.encode("utf-8")).digest()
    return base64.urlsafe_b64encode(digest)


def generate_ephemeral_secret() -> str:
    """Return a strong random runtime fallback secret for dev/test when env var is unset."""
    return secrets.token_urlsafe(32)


class SecretVault:
    """Symmetric authenticated encryption for private_location_secrets and web_sessions."""

    def __init__(self, encryption_key: str, key_version: str = "v1") -> None:
        if not encryption_key:
            raise ValueError("APP_ENCRYPTION_KEY must be provided to SecretVault")
        self._fernet = Fernet(_derive_fernet_key(encryption_key))
        self.key_version = key_version

    def encrypt_json(self, payload: dict[str, Any]) -> str:
        raw = json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        return self._fernet.encrypt(raw).decode("ascii")

    def decrypt_json(self, ciphertext: str) -> dict[str, Any]:
        try:
            raw = self._fernet.decrypt(ciphertext.encode("ascii"))
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else {}
        except (InvalidToken, ValueError) as exc:
            raise ValueError("Unable to decrypt secret payload") from exc


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def sign_guest_session(
    *,
    session_id: str,
    workspace_id: str,
    signing_secret: str,
    ttl_hours: int = 24,
) -> tuple[str, datetime]:
    """Issue a signed expiring least-privilege guest token (`<b64_payload>.<sig>`)."""
    if not signing_secret:
        raise ValueError("GUEST_SESSION_SIGNING_SECRET is required")
    expires_at = datetime.now(timezone.utc) + timedelta(hours=ttl_hours)
    payload = {
        "sid": session_id,
        "wid": workspace_id,
        "typ": "guest",
        "exp": int(expires_at.timestamp()),
        "jti": secrets.token_hex(8),
    }
    encoded = base64.urlsafe_b64encode(
        json.dumps(payload, separators=(",", ":")).encode("utf-8")
    ).rstrip(b"=").decode("ascii")
    sig = hmac.new(signing_secret.encode("utf-8"), encoded.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{encoded}.{sig}", expires_at


def verify_guest_session(token: str, signing_secret: str) -> dict[str, Any] | None:
    """Verify HMAC signature and expiry of a guest session token."""
    if not token or not signing_secret or "." not in token:
        return None
    try:
        encoded, sig = token.split(".", 1)
        expected = hmac.new(
            signing_secret.encode("utf-8"), encoded.encode("ascii"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(expected, sig):
            return None
        padded = encoded + "=" * (-len(encoded) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
        if payload.get("typ") != "guest":
            return None
        if int(payload.get("exp", 0)) <= int(datetime.now(timezone.utc).timestamp()):
            return None
        return payload
    except Exception:
        return None

