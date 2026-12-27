# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 2 verification: Sarvam direct adapters, Redis, storage, voice tools, webhook dedupe."""

import hashlib
import hmac
import json

import httpx
import pytest

from backend.app.config import Settings
from backend.app.core.errors import BlockedIntegrationError
from backend.app.core.redis_client import RedisCoordinator
from backend.app.db.models import (
    CallAttempt,
    CallTranscript,
    ServiceRequest,
    Vendor,
    VendorCandidate,
)
from backend.app.db.session import db_manager
from backend.app.integrations.sarvam.chat import MODEL_CHAT, SarvamChatAdapter
from backend.app.integrations.sarvam.client import SarvamClient
from backend.app.integrations.sarvam.document_ai import SarvamDocumentAIAdapter
from backend.app.integrations.sarvam.embeddings import SarvamEmbeddingsAdapter, cosine_similarity
from backend.app.integrations.sarvam.outbound_calls import SarvamOutboundCallsAdapter
from backend.app.integrations.sarvam.prism import SarvamPrismAdapter
from backend.app.integrations.sarvam.speech import MODEL_SAARAS, SarvamSpeechAdapter
from backend.app.integrations.sarvam.translate import (
    MODEL_MAYURA,
    MODEL_TRANSLATE,
    SarvamTranslateAdapter,
    get_language_capability,
)
from backend.app.integrations.sarvam.tts import MODEL_BULBUL, SarvamTTSAdapter, chunk_tts_text
from backend.app.integrations.storage.s3 import PrivateObjectStorage


async def test_sarvam_adapters_headers_and_models():
    captured: list[tuple[str, str, dict]] = []

    def handler(request: httpx.Request) -> httpx.Response:
        captured.append((request.method, str(request.url), dict(request.headers)))
        url = str(request.url)
        if url.endswith("/v2/chat/completions"):
            return httpx.Response(200, json={"choices": [{"message": {"content": "{}"}}]})
        if url.endswith("/text-to-speech"):
            return httpx.Response(200, json={"audios": ["base64audio=="]})
        if url.endswith("/speech-to-text"):
            return httpx.Response(200, json={"transcript": "પાઇપ લીક છે", "language_code": "gu-IN"})
        if url.endswith("/translate"):
            return httpx.Response(200, json={"translated_text": "Pipe is leaking", "source_language_code": "gu-IN"})
        if url.endswith("/v2/embeddings"):
            return httpx.Response(200, json={"data": [{"embedding": [0.5, 0.5]}]})
        if url.endswith("/v2/systemone"):
            return httpx.Response(200, json={"choice": "plumbing"})
        if url.endswith("/doc-ai/v1/job/extract"):
            return httpx.Response(200, json={"job_id": "job_99", "status": "pending"})
        if url.endswith("/doc-ai/v1/job/job_99/status"):
            return httpx.Response(200, json={"job_id": "job_99", "status": "completed"})
        if url.endswith("/doc-ai/v1/job/job_99/results"):
            return httpx.Response(200, json={"fields": {"amount": 1500}})
        if "/outbounds" in url:
            return httpx.Response(200, json={"attempt_id": "sarvam_att_1"})
        return httpx.Response(404)

    transport = httpx.MockTransport(handler)
    async with httpx.AsyncClient(transport=transport) as http:
        settings = Settings(
            _env_file=None,
            **{
                "SARVAM_" + "API_KEY": "dummy",
                "SARVAM_ORG_ID": "org_1",
                "SARVAM_WORKSPACE_ID": "ws_1",
                "SARVAM_VOICE_AGENT_APP_ID": "app_1",
                "SARVAM_TELEPHONY_CONNECTION_ID": "conn_1",
                "SARVAM_AGENT_PHONE_NUMBER": "+919999900000",
                "ENABLE_LIVE_OUTBOUND_CALLS": True,
            },
        )
        client = SarvamClient(settings=settings, http_client=http)

        await SarvamChatAdapter(client).complete([{"role": "user", "content": "hi"}])
        assert MODEL_CHAT == "sarvam-105b"
        assert captured[-1][2]["api-subscription-key"] == "dummy"

        tts = await SarvamTTSAdapter(client).synthesize("Hello " * 150, target_language_code="gu-IN")
        assert tts["model"] == MODEL_BULBUL == "bulbul:v4-flash"
        assert tts["chunks"] >= 2

        stt = await SarvamSpeechAdapter(client).transcribe_rest(b"wav", language_code="gu-IN")
        assert stt["model_version"] == MODEL_SAARAS == "saaras:v4"
        assert stt["original_transcript"] == "પાઇપ લીક છે"

        tr_conv = await SarvamTranslateAdapter(client).translate("નમસ્તે", target_language_code="en-IN", formal=False)
        assert tr_conv["model"] == MODEL_MAYURA
        tr_form = await SarvamTranslateAdapter(client).translate("નમસ્તે", target_language_code="en-IN", formal=True)
        assert tr_form["model"] == MODEL_TRANSLATE

        vecs = await SarvamEmbeddingsAdapter(client).embed_texts(["plumber quote"])
        assert len(vecs) == 1 and cosine_similarity(vecs[0], [0.5, 0.5]) == pytest.approx(1.0)

        prism = await SarvamPrismAdapter(client).decide(question="Category?", options=["plumbing", "electrical"])
        assert prism["choice"] == "plumbing"

        doc = SarvamDocumentAIAdapter(client)
        sub = await doc.submit_job("extract", file_bytes=b"pdf", filename="bill.pdf", mime_type="application/pdf")
        res = await doc.poll_until_done(sub["job_id"], delay_s=0)
        assert res["fields"]["amount"] == 1500

        out = await SarvamOutboundCallsAdapter(client).initiate_outbound_call(
            user_phone_number="+919876500001",
            call_attempt_id="ca_1",
            context_variables={"service": "plumbing"},
        )
        assert out["attempt_id"] == "sarvam_att_1"
        assert captured[-1][2]["x-api-key"] == "dummy"


def test_language_capability_registry_never_fabricates_sanskrit():
    assert get_language_capability("gu")["status"] == "VERIFIED"
    assert get_language_capability("sa")["status"] == "CAPABILITY_UNVERIFIED"
    assert len(chunk_tts_text("word " * 250, max_chars=500)) >= 2


def test_storage_and_redis_safe_blocked_when_unconfigured():
    settings = Settings(_env_file=None, UPSTASH_REDIS_REST_URL="", OBJECT_STORAGE_ENDPOINT="")
    assert RedisCoordinator(settings).is_configured is False
    storage = PrivateObjectStorage(settings)
    assert storage.is_configured is False
    with pytest.raises(BlockedIntegrationError):
        storage.create_signed_read_url(object_key="doc/1.pdf")


async def test_voice_tools_and_webhook_dedupe_and_en_text_labeling(app_client, monkeypatch):
    monkeypatch.setenv("SARVAM_WEBHOOK_SHARED_SECRET", "wh_sec_test")
    from backend.app.config import get_settings
    get_settings.cache_clear()

    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    token = gs.json()["access_token"]
    ws_id = gs.json()["workspace_id"]
    headers = {"Authorization": f"Bearer {token}"}

    # Voice session reports blocked safely when Samvaad widget ID is unset
    vs = await app_client.post("/api/v1/voice/session", json={"language": "gu"}, headers=headers)
    assert vs.status_code == 200
    assert vs.json()["status"] in {"READY", "BLOCKED"}

    # Seed ServiceRequest + Vendor + Candidate + CallAttempt
    assert db_manager.session_factory is not None
    async with db_manager.session_factory() as session:
        v = Vendor(business_name="Shree Ganesh Plumbing", is_test=True)
        session.add(v)
        await session.flush()
        sr = ServiceRequest(
            workspace_id=ws_id,
            service_category="plumbing",
            problem_symptoms="Leak",
            min_experience_years=5,
            hard_cap_inr=2000,
            coarse_location="Satellite, Ahmedabad",
        )
        session.add(sr)
        await session.flush()
        cand = VendorCandidate(workspace_id=ws_id, service_request_id=sr.id, vendor_id=v.id, rank_order=1)
        session.add(cand)
        await session.flush()
        attempt = CallAttempt(
            workspace_id=ws_id,
            service_request_id=sr.id,
            candidate_id=cand.id,
            provider_attempt_id="sarvam_att_99",
            idempotency_key="idem_99",
            status="RINGING",
        )
        session.add(attempt)
        await session.commit()
        sr_id, cand_id = sr.id, cand.id

    ctx = await app_client.post("/api/v1/voice-tools/get-request-context", json={"service_request_id": sr_id}, headers=headers)
    assert ctx.status_code == 200
    assert "exact_address" not in ctx.json()

    quote = await app_client.post(
        "/api/v1/voice-tools/save-quote",
        json={
            "service_request_id": sr_id,
            "candidate_id": cand_id,
            "visit_fee_inr": 200,
            "labour_inr": 1000,
            "availability_slot": "Tomorrow 10-12",
            "claimed_experience_years": 6,
        },
        headers=headers,
    )
    assert quote.status_code == 200
    assert quote.json()["all_in_total_inr"] == 1200

    gate = await app_client.post(
        "/api/v1/voice-tools/check-hard-requirements",
        json={"service_request_id": sr_id, "quote_id": quote.json()["quote_id"]},
        headers=headers,
    )
    assert gate.json()["status"] == "MATCHED"

    # Webhook signature + dedupe + en_text labeling
    payload = {
        "attempt_id": "sarvam_att_99",
        "event_id": "evt_99",
        "status": "COMPLETED",
        "interaction_id": "int_99",
        "duration": 45,
        "interaction_transcript": [{"role": "vendor", "en_text": "We charge 1200 total."}],
    }
    raw = json.dumps(payload).encode("utf-8")
    ts = "1798350000"
    sig = hmac.new(b"wh_sec_test", f"{ts}.".encode("utf-8") + raw, hashlib.sha256).hexdigest()

    bad = await app_client.post("/api/v1/webhooks/sarvam/voice", content=raw, headers={"X-Sarvam-Signature": "bad", "X-Sarvam-Timestamp": ts})
    assert bad.status_code == 401

    ok1 = await app_client.post("/api/v1/webhooks/sarvam/voice", content=raw, headers={"X-Sarvam-Signature": sig, "X-Sarvam-Timestamp": ts})
    assert ok1.status_code == 200 and ok1.json()["duplicate"] is False and ok1.json()["status"] == "COMPLETED"

    ok2 = await app_client.post("/api/v1/webhooks/sarvam/voice", content=raw, headers={"X-Sarvam-Signature": sig, "X-Sarvam-Timestamp": ts})
    assert ok2.status_code == 200 and ok2.json()["duplicate"] is True

    async with db_manager.session_factory() as session:
        from sqlalchemy import select
        tr = (await session.execute(select(CallTranscript))).scalar_one()
        assert tr.source == "webhook_en_translation"
        assert tr.original_text is None
        assert "1200" in (tr.english_translation_text or "")

    get_settings.cache_clear()
