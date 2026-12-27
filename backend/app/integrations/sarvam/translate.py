# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Mayura and Sarvam Translate adapters plus verified model-language capability registry."""

from typing import Any

from .client import SarvamClient

MODEL_MAYURA = "mayura:v1"
MODEL_TRANSLATE = "sarvam-translate:v1"

VERIFIED_LANGUAGE_MATRIX: dict[str, dict[str, Any]] = {
    "gu": {"bcp": "gu-IN", "name": "Gujarati", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "hi": {"bcp": "hi-IN", "name": "Hindi", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "mr": {"bcp": "mr-IN", "name": "Marathi", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "bn": {"bcp": "bn-IN", "name": "Bengali", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "pa": {"bcp": "pa-IN", "name": "Punjabi", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "or": {"bcp": "od-IN", "name": "Odia", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "ta": {"bcp": "ta-IN", "name": "Tamil", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "te": {"bcp": "te-IN", "name": "Telugu", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "kn": {"bcp": "kn-IN", "name": "Kannada", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "ml": {"bcp": "ml-IN", "name": "Malayalam", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "en": {"bcp": "en-IN", "name": "English (India)", "mayura": True, "sarvam_translate": True, "saaras": True, "bulbul": True, "status": "VERIFIED"},
    "sa": {"bcp": "sa-IN", "name": "Sanskrit", "mayura": False, "sarvam_translate": False, "saaras": False, "bulbul": False, "status": "CAPABILITY_UNVERIFIED"},
}


def get_language_capability(lang_code: str) -> dict[str, Any]:
    short = (lang_code or "").split("-")[0].lower().strip()
    if short in VERIFIED_LANGUAGE_MATRIX:
        return {"code": short, **VERIFIED_LANGUAGE_MATRIX[short]}
    return {
        "code": short or "unknown",
        "bcp": lang_code,
        "name": lang_code,
        "mayura": False,
        "sarvam_translate": False,
        "saaras": False,
        "bulbul": False,
        "status": "CAPABILITY_UNVERIFIED",
    }


class SarvamTranslateAdapter:
    def __init__(self, client: SarvamClient) -> None:
        self.client = client

    async def translate(
        self,
        text: str,
        *,
        source_language_code: str = "auto",
        target_language_code: str = "en-IN",
        formal: bool = False,
    ) -> dict[str, Any]:
        model = MODEL_TRANSLATE if formal else MODEL_MAYURA
        url = f"{self.client.api_base}/translate"
        resp = await self.client.request_json(
            "POST",
            url,
            headers=self.client.model_headers(),
            json_body={
                "input": text,
                "source_language_code": source_language_code,
                "target_language_code": target_language_code,
                "model": model,
                "mode": "formal" if formal else "classic-colloquial",
            },
            timeout_s=20.0,
            idempotent_read=True,
        )
        return {
            "source_text": text,
            "translated_text": resp.get("translated_text", ""),
            "source_language_code": resp.get("source_language_code", source_language_code),
            "target_language_code": target_language_code,
            "model": model,
        }

