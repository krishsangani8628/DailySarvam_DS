# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Zero-setup Sarvam conversational Voice-to-Voice companion (Saaras STT + 105B + Bulbul TTS)."""

import os
import re
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import Settings, get_settings
from ..core.errors import BlockedIntegrationError, DailySarvamError
from ..db.models.conversation import Conversation, ConversationMessage
from ..db.models.intake import ClarificationQueue, IntakeBatch, IntakeItem
from ..integrations.sarvam.chat import MODEL_CONVERSATIONS, SarvamChatAdapter
from ..integrations.sarvam.client import SarvamClient
from ..integrations.sarvam.speech import SarvamSpeechAdapter
from ..integrations.sarvam.translate import get_language_capability
from ..integrations.sarvam.tts import SarvamTTSAdapter
from ..modules.intake.repository import fetch_batch_bundle
from .batch_reconciler import recompute_item_readiness, summarize_batch_counts
from .clarification_queue import pick_next_clarification
from .intake_orchestrator import create_and_decompose_batch, decompose_existing_batch
from .location_resolver import detect_location_alias_in_clause
from .outbox import enqueue_outbox_event
from .problem_decomposer import (
    extract_budget_paise,
    normalize_indic_digits,
    resolve_relative_date,
)

_EXECUTE_RE = re.compile(
    r"(?:હા\s*(?:આગળ\s*વધારો|શરૂ\s*કરો|ચાલુ\s*કરો|બરાબર|ઓકે)|"
    r"આગળ\s*વધારો|શરૂ\s*કરો|ચાલુ\s*કરો|"
    r"हाँ\s*(?:शुरू\s*करो|आगे\s*बढ़ो|कर\s*दो|ठीक\s*है)|शुरू\s*करो|"
    r"\b(?:yes|confirm|execute|proceed|go ahead|start now)\b)",
    re.I,
)

_NEW_PROBLEM_RE = re.compile(
    r"(?:પાઇપ|લીક|નળ|ભેજ|ખરાબ|સમારકામ|વીજળી|લાઇટ|મીટિંગ|શાળા|સ્કૂલ|બિલ|ડૉક્ટર|ફરિયાદ|રિપેર|"
    r"पाइप|लीक|खराब|मरम्मत|बिजली|बिल|मीटिंग|डॉक्टर|शिकायत|"
    r"\b(?:leak|plumb|repair|broken|blur|ac|tv|wifi|internet|bill|meeting|doctor|report|complaint)\b)",
    re.I,
)

_BARE_NUMBER_RE = re.compile(r"(\d[\d,]*)(?:\.\d{1,2})?\s*(k|હજાર|thousand)?", re.I)

GREETINGS_BY_LANG: dict[str, str] = {
    "gu": "નમસ્તે! હું DailySarvam વૉઇસ એજન્ટ છું. લૉગિન કે સેટઅપ વગર ફક્ત બોલો — તમારું શું કામ છે? ઘર, ઓફિસ કે બજેટ ખૂટશે તો હું પોતે પૂછી લઈશ.",
    "hi": "नमस्ते! मैं DailySarvam वॉइस एजेंट हूँ। बिना लॉगिन के बस बोलिए — आज क्या काम करवाना है? जगह या बजट चाहिए होगा तो मैं खुद पूछ लूँगा।",
    "mr": "नमस्कार! मी DailySarvam व्हॉइस एजंट आहे. लॉगिनशिवाय थेट बोला — कोणते काम करायचे आहे?",
    "en": "Hello! I am DailySarvam Voice Companion. No login or manual agent setup needed — just speak what you need handled.",
}


def get_voice_greeting(lang: str) -> str:
    short = (lang or "gu").split("-")[0].lower()
    return GREETINGS_BY_LANG.get(short, GREETINGS_BY_LANG["en"])


def _extract_spoken_budget_paise(text: str, *, allow_bare_number: bool = False) -> int | None:
    parsed = extract_budget_paise(text)
    if parsed is not None:
        return parsed
    if not allow_bare_number:
        return None
    norm = normalize_indic_digits(text)
    m = _BARE_NUMBER_RE.search(norm)
    if not m:
        return None
    raw = m.group(1).replace(",", "")
    if not raw.isdigit():
        return None
    rupees = int(raw)
    unit = (m.group(2) or "").lower()
    if unit in {"k", "હજાર", "thousand"}:
        rupees *= 1000
    return rupees * 100 if rupees > 0 else None


def _localized_question(clar: ClarificationQueue, item_count: int, lang: str) -> str:
    short = (lang or "gu").split("-")[0].lower()
    title = clar.question_text
    field = clar.field_name
    if short == "gu":
        if field == "safety_confirmation":
            return "પહેલાં સુરક્ષા ખાતરી કરો: શું બધા સુરક્ષિત છે અને મેઇન વીજળી કે ગેસ બંધ કર્યો છે?"
        if field == "location":
            return f"તમારા {item_count} કામ નોંધાયા છે. '{title.split('is ')[-1].split(' for')[0].strip(chr(39))}' કઈ જગ્યા માટે છે — ઘર, ઓફિસ, ગોડાઉન કે શાળા? બોલો."
        if field == "budget_max":
            return "આ કામ માટે તમારું મહત્તમ બજેટ કેટલા રૂપિયા (₹) રાખવું છે? બોલો."
        if field == "meeting_datetime":
            return "આ મીટિંગ કે મુલાકાત કઈ તારીખ અને સમયે છે?"
        if field == "work_details":
            return "આ કામમાં બરાબર શું કરાવવાનું છે તે ટૂંકમાં બોલો."
    if short == "hi":
        if field == "safety_confirmation":
            return "पहले सुरक्षा पुष्टि करें: क्या सब सुरक्षित हैं और मुख्य बिजली या गैस बंद है?"
        if field == "location":
            return f"आपके {item_count} काम दर्ज हो गए हैं। यह काम किस जगह के लिए है — घर, ऑफिस, गोदाम या स्कूल?"
        if field == "budget_max":
            return "इस काम के लिए आपका अधिकतम बजट कितने रुपये है?"
        if field == "meeting_datetime":
            return "यह मीटिंग किस तारीख और समय पर है?"
        if field == "work_details":
            return "इस काम में ठीक क्या कराना है, कृपया बोलें।"
    return title


def _localized_ready_summary(items: list[IntakeItem], lang: str) -> str:
    active = [it for it in items if it.status != "CANCELLED"]
    ready = [it for it in active if it.status == "READY"]
    short = (lang or "gu").split("-")[0].lower()
    if short == "gu":
        return (
            f"સરસ! તમારાં {len(active)} કામ વ્યવસ્થિત ગોઠવાઈ ગયાં છે "
            f"અને {len(ready)} કામ તૈયાર છે. શું હું આ તૈયાર કામો આગળ વધારું? 'હા આગળ વધારો' બોલો અથવા નવું કામ ઉમેરો."
        )
    if short == "hi":
        return (
            f"बढ़िया! आपके {len(active)} काम व्यवस्थित हो गए हैं "
            f"और {len(ready)} काम तैयार हैं। क्या मैं इन्हें आगे बढ़ाऊँ? 'हाँ शुरू करो' बोलें।"
        )
    return (
        f"All {len(active)} tasks are organised and {len(ready)} ready items have complete site and budget details. "
        "Say 'yes execute' to start ready items, or speak to add another task."
    )


def _localized_execution_ack(dispatched_count: int, lang: str) -> str:
    short = (lang or "gu").split("-")[0].lower()
    if short == "gu":
        return f"બરાબર! {dispatched_count} તૈયાર કામ execution queue માં આગળ વધારવામાં આવ્યાં છે. તમે બીજી કોઈ સમસ્યા પણ બોલી શકો છો."
    if short == "hi":
        return f"ठीक है! {dispatched_count} तैयार काम आगे बढ़ा दिए गए हैं। आप कोई और समस्या भी बोल सकते हैं।"
    return f"Done! {dispatched_count} ready items have been dispatched cleanly. You can speak another request anytime."


async def _ensure_conversation(
    session: AsyncSession,
    *,
    workspace_id: str,
    language: str,
) -> Conversation:
    conv = (
        await session.execute(
            select(Conversation)
            .where(Conversation.workspace_id == workspace_id, Conversation.channel == "auto_voice_loop")
            .order_by(Conversation.created_at.desc())
        )
    ).scalars().first()
    if conv is None:
        conv = Conversation(
            workspace_id=workspace_id,
            channel="auto_voice_loop",
            primary_language=language,
            status="ACTIVE",
        )
        session.add(conv)
        await session.flush()
    return conv


async def _polish_reply_with_sarvam(
    *,
    chat_adapter: SarvamChatAdapter | None,
    user_text: str,
    draft_reply: str,
    language: str,
    missing_field: str | None,
) -> tuple[str, str]:
    if chat_adapter is None or not chat_adapter.client.settings.SARVAM_API_KEY.strip():
        return draft_reply, "deterministic_voice"
    sys_prompt = (
        "You are DailySarvam Voice Companion speaking warmly in the user's Indian language "
        f"(language={language}). Keep replies to 1-2 short natural spoken sentences suitable for text-to-speech. "
        "Never invent bookings, prices, or completed phone calls. Preserve the core fact/question in DraftReply."
    )
    if missing_field:
        sys_prompt += f" Specifically ask for missing detail: {missing_field}."
    try:
        resp = await chat_adapter.complete(
            [
                {"role": "system", "content": sys_prompt},
                {"role": "user", "content": f"User said: {user_text}\nDraftReply: {draft_reply}"},
            ],
            model=MODEL_CONVERSATIONS,
            temperature=0.25,
            max_tokens=180,
        )
        content = (((resp.get("choices") or [{}])[0].get("message") or {}).get("content") or "").strip()
        if content and len(content) <= 450:
            return content, MODEL_CONVERSATIONS
    except (BlockedIntegrationError, DailySarvamError, Exception):
        pass
    return draft_reply, "deterministic_voice"


async def process_voice_turn(
    session: AsyncSession,
    *,
    workspace_id: str,
    language: str = "gu",
    timezone_name: str = "Asia/Kolkata",
    transcript: str | None = None,
    audio_bytes: bytes | None = None,
    audio_filename: str = "voice.webm",
    audio_mime_type: str = "audio/webm",
    batch_id: str | None = None,
    speak_reply: bool = True,
    settings: Settings | None = None,
    speech_adapter: SarvamSpeechAdapter | None = None,
    chat_adapter: SarvamChatAdapter | None = None,
    tts_adapter: SarvamTTSAdapter | None = None,
) -> dict[str, Any]:
    """Handle one zero-setup voice turn end-to-end: STT -> intake/clarification -> spoken TTS reply."""
    cfg = settings or get_settings()
    cap = get_language_capability(language)
    bcp = cap.get("bcp") or "gu-IN"
    client = SarvamClient(settings=cfg)

    allow_live_network = "PYTEST_VERSION" not in os.environ
    active_stt = speech_adapter or (SarvamSpeechAdapter(client) if (allow_live_network and cfg.SARVAM_API_KEY.strip()) else None)
    active_chat = chat_adapter or (SarvamChatAdapter(client) if (allow_live_network and cfg.SARVAM_API_KEY.strip()) else None)
    active_tts = tts_adapter or (SarvamTTSAdapter(client) if (allow_live_network and cfg.SARVAM_API_KEY.strip()) else None)

    spoken_text = (transcript or "").strip()
    detected_lang = language
    stt_provider = "browser_speech" if spoken_text else "none"
    stt_model = "web_speech_api" if spoken_text else None
    stt_conf = None

    if audio_bytes and active_stt is not None and (not spoken_text or speech_adapter is not None):
        try:
            stt = await active_stt.transcribe_rest(
                audio_bytes,
                filename=audio_filename,
                mime_type=audio_mime_type,
                language_code=bcp if bcp else "unknown",
            )
            if (stt.get("original_transcript") or "").strip():
                spoken_text = stt["original_transcript"].strip()
                detected_lang = str(stt.get("detected_language") or language).split("-")[0]
                stt_provider = str(stt.get("transcription_provider") or "sarvam_saaras")
                stt_model = stt.get("model_version")
                stt_conf = stt.get("transcription_confidence")
        except (BlockedIntegrationError, DailySarvamError, Exception):
            pass

    if not spoken_text:
        return {
            "status": "NO_SPEECH_DETECTED",
            "transcript": "",
            "reply_text": get_voice_greeting(language),
            "tts_audios": [],
            "batch_id": batch_id,
            "pending_clarification": {"pending": False},
            "should_listen_next": False,
        }

    # Resolve target active batch in workspace
    batch: IntakeBatch | None = None
    items: list[IntakeItem] = []
    if batch_id:
        batch, items, _, _ = await fetch_batch_bundle(session, batch_id=batch_id)
        if batch is not None and batch.workspace_id != workspace_id:
            batch = None
            items = []

    pending_clar: ClarificationQueue | None = None
    if batch is not None:
        clar_rows = (
            await session.execute(select(ClarificationQueue).where(ClarificationQueue.batch_id == batch.id))
        ).scalars().all()
        pending_clar = pick_next_clarification(list(clar_rows))

    conv = await _ensure_conversation(session, workspace_id=workspace_id, language=detected_lang)
    session.add(
        ConversationMessage(
            workspace_id=workspace_id,
            conversation_id=conv.id,
            role="user",
            original_text=spoken_text,
            detected_language=detected_lang,
        )
    )

    turn_kind = "clarification_answered"
    dispatched_ids: list[str] = []

    # 1. Decide whether utterance answers clarification, confirms execution, or adds/creates problems
    if pending_clar is not None and not _NEW_PROBLEM_RE.search(spoken_text):
        target_item = next((it for it in items if it.id == pending_clar.item_id), None)
        if target_item is not None:
            loc_alias = detect_location_alias_in_clause(spoken_text)
            budget_paise = _extract_spoken_budget_paise(
                spoken_text,
                allow_bare_number=(pending_clar.field_name == "budget_max"),
            )
            pref_date, orig_date, time_win = resolve_relative_date(spoken_text, tz_name=timezone_name)

            if loc_alias:
                target_item.location_alias_hint = loc_alias
                target_item.unknown_fields_json = [u for u in (target_item.unknown_fields_json or []) if u != "location"]
            elif pending_clar.field_name == "location":
                target_item.location_alias_hint = spoken_text[:80]
                target_item.unknown_fields_json = [u for u in (target_item.unknown_fields_json or []) if u != "location"]

            if budget_paise is not None:
                target_item.budget_max_paise = budget_paise
                target_item.unknown_fields_json = [u for u in (target_item.unknown_fields_json or []) if u != "budget_max"]

            if pref_date:
                target_item.preferred_date = pref_date
                target_item.original_date_phrase = orig_date
            if time_win:
                target_item.time_window = time_win
            if pending_clar.field_name == "meeting_datetime" and (pref_date or time_win or spoken_text):
                target_item.unknown_fields_json = [u for u in (target_item.unknown_fields_json or []) if u != "meeting_datetime"]
            if pending_clar.field_name == "work_details":
                target_item.problem_description = f"{target_item.problem_description} — {spoken_text}"
                target_item.unknown_fields_json = [u for u in (target_item.unknown_fields_json or []) if u != "work_details"]
            if pending_clar.field_name == "safety_confirmation":
                target_item.unknown_fields_json = [u for u in (target_item.unknown_fields_json or []) if u != "safety_confirmation"]

            # Mark answered clarifications matching fields updated in this voice turn
            answered_fields = {pending_clar.field_name}
            if loc_alias:
                answered_fields.add("location")
            if budget_paise is not None:
                answered_fields.add("budget_max")
            clar_rows_all = (
                await session.execute(
                    select(ClarificationQueue).where(
                        ClarificationQueue.item_id == target_item.id,
                        ClarificationQueue.answered_at.is_(None),
                    )
                )
            ).scalars().all()
            now_utc = datetime.now(timezone.utc)
            for cq in clar_rows_all:
                if cq.field_name in answered_fields:
                    cq.answer_text = spoken_text
                    cq.answered_at = now_utc

            await recompute_item_readiness(target_item)
            batch.version += 1
            await session.commit()
    elif batch is not None and pending_clar is None and _EXECUTE_RE.search(spoken_text) and not _NEW_PROBLEM_RE.search(spoken_text):
        turn_kind = "executed_ready_items"
        for it in items:
            if it.status == "READY":
                it.status = "EXECUTING"
                await enqueue_outbox_event(
                    session,
                    workspace_id=batch.workspace_id,
                    event_type="intake.item_ready_dispatch",
                    aggregate_type="intake_item",
                    aggregate_id=it.id,
                    payload={"batch_id": batch.id, "action_type": it.action_type, "category": it.category},
                )
                dispatched_ids.append(it.id)
        await session.commit()
    elif batch is not None:
        turn_kind = "appended_to_batch"
        await decompose_existing_batch(
            session,
            batch=batch,
            text=spoken_text,
            language=detected_lang,
            timezone=timezone_name,
            append_mode=True,
            chat_adapter=active_chat,
        )
    else:
        turn_kind = "created_batch"
        res = await create_and_decompose_batch(
            session,
            workspace_id=workspace_id,
            original_message=spoken_text,
            language=detected_lang,
            timezone=timezone_name,
            conversation_id=conv.id,
            transcription_provider=stt_provider,
            model_version=stt_model,
            transcription_confidence=stt_conf,
            auto_decompose=False,
        )
        batch = (await session.execute(select(IntakeBatch).where(IntakeBatch.id == res["batch_id"]))).scalar_one()
        await decompose_existing_batch(
            session,
            batch=batch,
            text=spoken_text,
            language=detected_lang,
            timezone=timezone_name,
            append_mode=False,
            chat_adapter=active_chat,
        )

    assert batch is not None
    batch, items, _, _ = await fetch_batch_bundle(session, batch_id=batch.id)
    clar_rows_after = (
        await session.execute(select(ClarificationQueue).where(ClarificationQueue.batch_id == batch.id))
    ).scalars().all()
    next_clar = pick_next_clarification(list(clar_rows_after))

    if turn_kind == "executed_ready_items":
        draft_reply = _localized_execution_ack(len(dispatched_ids), detected_lang)
        missing_field = None
    elif next_clar is not None:
        if next_clar.asked_at is None:
            next_clar.asked_at = datetime.now(timezone.utc)
            await session.commit()
        active_cnt = sum(1 for it in items if it.status != "CANCELLED")
        draft_reply = _localized_question(next_clar, active_cnt, detected_lang)
        missing_field = next_clar.field_name
    else:
        draft_reply = _localized_ready_summary(items, detected_lang)
        missing_field = None

    reply_text, reply_model = await _polish_reply_with_sarvam(
        chat_adapter=active_chat,
        user_text=spoken_text,
        draft_reply=draft_reply,
        language=detected_lang,
        missing_field=missing_field,
    )

    session.add(
        ConversationMessage(
            workspace_id=workspace_id,
            conversation_id=conv.id,
            role="assistant",
            original_text=reply_text,
            detected_language=detected_lang,
        )
    )
    await session.commit()

    tts_audios: list[str] = []
    tts_model: str | None = None
    if speak_reply and active_tts is not None:
        try:
            tts = await active_tts.synthesize(reply_text, target_language_code=bcp)
            tts_audios = list(tts.get("audios") or [])
            tts_model = tts.get("model")
        except (BlockedIntegrationError, DailySarvamError, Exception):
            tts_audios = []

    return {
        "status": "OK",
        "turn_kind": turn_kind,
        "transcript": spoken_text,
        "detected_language": detected_lang,
        "stt_provider": stt_provider,
        "reply_text": reply_text,
        "reply_model": reply_model,
        "tts_model": tts_model,
        "tts_audios": tts_audios,
        "batch_id": batch.id,
        "batch_version": batch.version,
        "counts": summarize_batch_counts(items),
        "dispatched_item_ids": dispatched_ids,
        "pending_clarification": (
            {
                "pending": True,
                "clarification_id": next_clar.id,
                "item_id": next_clar.item_id,
                "field_name": next_clar.field_name,
                "priority": next_clar.priority,
                "question_text": next_clar.question_text,
            }
            if next_clar is not None
            else {"pending": False, "question": None}
        ),
        "should_listen_next": bool(next_clar is not None and turn_kind != "executed_ready_items"),
    }

