# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 6 verification: Zero-login automatic Voice-to-Voice companion (Saaras + 105B + Bulbul)."""

import httpx

from backend.app.config import Settings
from backend.app.core.voice_companion import process_voice_turn
from backend.app.db.session import db_manager, normalize_async_db_url
from backend.app.integrations.sarvam.chat import SarvamChatAdapter
from backend.app.integrations.sarvam.client import SarvamClient
from backend.app.integrations.sarvam.speech import SarvamSpeechAdapter
from backend.app.integrations.sarvam.tts import SarvamTTSAdapter


async def test_zero_setup_voice_session_ready_without_samvaad_ids(app_client):
    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    assert gs.status_code == 201
    hdrs = {"Authorization": f"Bearer {gs.json()['access_token']}"}

    pub = await app_client.get("/api/v1/config/public")
    assert pub.status_code == 200
    assert pub.json()["features"]["auto_voice_companion"] is True
    assert pub.json()["features"]["zero_login_guest_mode"] is True

    vs = await app_client.post("/api/v1/voice/session", json={"language": "gu"}, headers=hdrs)
    assert vs.status_code == 200
    body = vs.json()
    assert body["status"] == "READY"
    assert body["requires_login"] is False
    assert body["requires_signup"] is False
    assert body["mode"] in {"samvaad_widget", "auto_sarvam_voice", "auto_browser_voice"}
    assert "greeting_text" in body


async def test_voice_to_voice_loop_asks_location_and_budget_with_sarvam_mocked(app_client):
    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    ws_id = gs.json()["workspace_id"]

    def handler(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        if url.endswith("/speech-to-text"):
            return httpx.Response(200, json={"transcript": "TVની picture blur થાય છે.", "language_code": "gu-IN"})
        if url.endswith("/v2/chat/completions"):
            return httpx.Response(
                200,
                json={"choices": [{"message": {"content": "તમારું TV કામ નોંધાઈ ગયું છે. કઈ જગ્યા માટે છે — ઘર કે ઓફિસ?"}}]},
            )
        if url.endswith("/text-to-speech"):
            return httpx.Response(200, json={"audios": ["UklGRmockedaudio=="]})
        return httpx.Response(404)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http:
        settings = Settings(_env_file=None, SARVAM_API_KEY="dummy-sarvam-key")
        client = SarvamClient(settings=settings, http_client=http)
        stt = SarvamSpeechAdapter(client)
        chat = SarvamChatAdapter(client)
        tts = SarvamTTSAdapter(client)

        assert db_manager.session_factory is not None
        async with db_manager.session_factory() as session:
            # Turn 1: Voice audio input without location or budget -> agent asks for location aloud
            turn1 = await process_voice_turn(
                session,
                workspace_id=ws_id,
                language="gu",
                audio_bytes=b"fake-webm-bytes",
                settings=settings,
                speech_adapter=stt,
                chat_adapter=chat,
                tts_adapter=tts,
            )
            assert turn1["status"] == "OK"
            assert turn1["stt_provider"] == "sarvam_saaras"
            assert turn1["pending_clarification"]["pending"] is True
            assert turn1["pending_clarification"]["field_name"] == "location"
            assert turn1["tts_audios"] == ["UklGRmockedaudio=="]
            batch_id = turn1["batch_id"]

            # Turn 2: Voice clarification reply in Gujarati with Indic numerals
            turn2 = await process_voice_turn(
                session,
                workspace_id=ws_id,
                language="gu",
                transcript="ઓફિસ માટે અને બજેટ ૩૫૦૦",
                batch_id=batch_id,
                settings=settings,
                speech_adapter=stt,
                chat_adapter=chat,
                tts_adapter=tts,
            )
            assert turn2["status"] == "OK"
            assert turn2["turn_kind"] == "clarification_answered"
            assert turn2["pending_clarification"]["pending"] is False
            assert turn2["counts"]["ready"] == 1
            assert turn2["tts_audios"] == ["UklGRmockedaudio=="]

            # Turn 3: Voice confirmation dispatches ready items
            turn3 = await process_voice_turn(
                session,
                workspace_id=ws_id,
                language="gu",
                transcript="હા આગળ વધારો",
                batch_id=batch_id,
                settings=settings,
                speech_adapter=stt,
                chat_adapter=chat,
                tts_adapter=tts,
            )
            assert turn3["status"] == "OK"
            assert turn3["turn_kind"] == "executed_ready_items"
            assert len(turn3["dispatched_item_ids"]) == 1


async def test_converse_endpoint_json_and_multipart_plus_neon_url_normalization(app_client):
    assert (
        normalize_async_db_url("postgresql://u:p@ep-cool.neon.tech/dailysarvam?sslmode=require&channel_binding=require")
        == "postgresql+asyncpg://u:p@ep-cool.neon.tech/dailysarvam"
    )

    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": "gu"})
    hdrs = {"Authorization": f"Bearer {gs.json()['access_token']}"}

    # Turn via JSON transcript
    r1 = await app_client.post(
        "/api/v1/voice/converse",
        json={"transcript": "ઘરમાં પાણીની પાઇપ લીક છે.", "language": "gu", "speak_reply": False},
        headers=hdrs,
    )
    assert r1.status_code == 200
    assert r1.json()["status"] == "OK"
    assert r1.json()["batch_id"]

    # Turn via multipart audio+transcript backup
    r2 = await app_client.post(
        "/api/v1/voice/converse",
        data={"language": "gu", "transcript": "બજેટ ૨૦૦૦", "batch_id": r1.json()["batch_id"], "speak_reply": "false"},
        files={"audio": ("voice.webm", b"dummy", "audio/webm")},
        headers=hdrs,
    )
    assert r2.status_code == 200
    assert r2.json()["status"] == "OK"

    sp = await app_client.post("/api/v1/voice/speak", json={"text": "નમસ્તે", "language": "gu"}, headers=hdrs)
    assert sp.status_code == 200
    assert "audios" in sp.json()

