# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Single-or-multi-problem multilingual decomposition (Sarvam 105B + deterministic fallback)."""

import json
import re
from datetime import datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from ..integrations.sarvam.chat import SarvamChatAdapter
from ..modules.intake.schemas import DecomposedItemDraft
from .location_resolver import detect_location_alias_in_clause
from .urgency_triage import evaluate_safety_triage

_INDIC_DIGITS = str.maketrans("૦૧૨૩૪૫૬૭૮૯०१२३४५६७८९", "01234567890123456789")

NUM_GROUP_RE = re.compile(r"(\d),(?=\d)")
NUM_DECIMAL_RE = re.compile(r"(\d)\.(?=\d)")
CURRENCY_ABBREV_RE = re.compile(r"\b(rs|inr)\.", re.I)


def normalize_indic_digits(text: str) -> str:
    """Convert Gujarati and Devanagari numerals to ASCII digits."""
    return (text or "").translate(_INDIC_DIGITS)
AMOUNT_RE = re.compile(r"(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)\s*(k|હજાર|thousand)?", re.I)
EXP_RE = re.compile(r"(\d+)\s*(?:\+?\s*)?(?:years?|yrs?|વર્ષ|साल)", re.I)


def split_clauses_preserving_amounts(text: str) -> list[str]:
    """Split multi-problem voice dump into clauses without splitting inside ₹10,000 numbers."""
    guarded = NUM_GROUP_RE.sub(lambda m: f"{m.group(1)}\x00", normalize_indic_digits(text or ""))
    # Keep decimals ("4.5 ton") and currency abbreviations ("rs. 5000") intact while splitting sentences
    guarded = NUM_DECIMAL_RE.sub(lambda m: f"{m.group(1)}\x01", guarded)
    guarded = CURRENCY_ABBREV_RE.sub(lambda m: f"{m.group(1)}\x01", guarded)
    # Split on sentence punctuation and non-numeric commas; keep short noun pairs ("પાણી અને વીજળી", "Office અને warehouse") intact
    raw_parts = re.split(r"[।\.!\?\n;,]+", guarded)
    clauses: list[str] = []
    for part in raw_parts:
        clean = part.replace("\x00", ",").replace("\x01", ".").strip()
        if clean:
            clauses.append(clean)
    return clauses


def resolve_relative_date(text: str, tz_name: str = "Asia/Kolkata", now: datetime | None = None) -> tuple[str | None, str | None, str | None]:
    """Resolve relative date phrases in user's timezone while retaining original_date_phrase."""
    tz = ZoneInfo(tz_name)
    ref = (now or datetime.now(tz)).astimezone(tz)
    lower = (text or "").lower()

    date_iso: str | None = None
    orig: str | None = None
    window: str | None = None

    if re.search(r"પરમદિવસે|day after tomorrow|परसों", lower):
        m = re.search(r"(પરમદિવસે|day after tomorrow|परसों)", lower)
        orig = m.group(1) if m else "day after tomorrow"
        date_iso = (ref + timedelta(days=2)).date().isoformat()
    elif re.search(r"કાલે|tomorrow|कल", lower):
        m = re.search(r"(કાલે|tomorrow|कल)", lower)
        orig = m.group(1) if m else "tomorrow"
        date_iso = (ref + timedelta(days=1)).date().isoformat()
    elif re.search(r"આજે|today|आज", lower):
        m = re.search(r"(આજે|today|आज)", lower)
        orig = m.group(1) if m else "today"
        date_iso = ref.date().isoformat()

    if re.search(r"સવારે|morning|सुबह", lower):
        window = "09:00-12:00"
    elif re.search(r"બપોરે|afternoon|दोपहर", lower):
        window = "13:00-17:00"
    elif re.search(r"સાંજે|evening|शाम", lower):
        window = "17:00-20:00"

    return date_iso, orig, window


def extract_budget_paise(clause: str) -> int | None:
    """Extract INR budget only when explicitly tied to money/under/cap in THIS clause."""
    norm = normalize_indic_digits(clause or "")
    m = re.search(
        r"(?:under|budget|max|cap|બજેટ|અંદર|સુધી|₹|rs\.?)\s*[^\d]{0,12}(\d[\d,]*)(?:\s*(k|હજાર|thousand))?",
        norm,
        re.I,
    )
    if not m:
        return None
    raw_num = m.group(1).replace(",", "")
    if not raw_num.isdigit():
        return None
    rupees = int(raw_num)
    unit = (m.group(2) or "").lower()
    if unit in {"k", "હજાર", "thousand"}:
        rupees *= 1000
    return rupees * 100


def extract_experience_years(clause: str) -> int | None:
    norm = normalize_indic_digits(clause or "")
    m = EXP_RE.search(norm)
    if m:
        return int(m.group(1))
    word_map = {"five": 5, "પાંચ": 5, "तीन": 3, "three": 3, "ten": 10, "દસ": 10}
    for w, val in word_map.items():
        if re.search(rf"\b{w}\b.*(?:years?|વર્ષ|साल)", clause or "", re.I):
            return val
    return None


def classify_clause(clause: str) -> tuple[str, str, list[str], list[str], list[str]]:
    """Return (category, action_type, symptoms, assets, services)."""
    low = (clause or "").lower()
    symptoms: list[str] = []
    assets: list[str] = []
    services: list[str] = []

    if re.search(r"plumber|plumbing|pipe|tap|પાઇપ|પાણીની\s*પાઇપ|નળ|પ્લમ્બર", low):
        services.append("plumber")
        assets.append("pipe/tap")
        if "leak" in low or "લીક" in low:
            symptoms.append("leak")
        if "crack" in low or "ક્રેક" in low:
            symptoms.append("crack")
        return "PLUMBING", "HOME_SERVICE", symptoms, assets, services

    if re.search(r"damp|seepage|ceiling|plaster|ભેજ|સીલિંગ|પોપડા", low):
        services.append("waterproofing_inspection")
        assets.append("wall/ceiling")
        symptoms.extend([s for s in ["dampness", "ceiling_peeling"] if s])
        return "INSPECTION_WATERPROOFING", "HOME_SERVICE", symptoms, assets, services

    if re.search(r"\btv\b|television|blur|picture", low):
        services.append("tv_technician")
        assets.append("TV")
        if "blur" in low:
            symptoms.append("blur_picture")
        return "TV_REPAIR", "HOME_SERVICE", symptoms, assets, services

    if re.search(r"\bac\b|air\s*condition|cooling|servicing", low):
        services.append("ac_technician")
        assets.append("AC")
        return "AC_SERVICE", "HOME_SERVICE", symptoms, assets, services

    if re.search(r"electricity|power|વીજળી|લાઇટ|spark|short\s*circuit|તણખા", low):
        services.append("electrician")
        assets.append("electrical_supply")
        return "UTILITY_ELECTRICITY", "HOME_SERVICE", symptoms, assets, services

    if re.search(r"પાણી.*બંધ|water\s*supply|intermittent\s*water", low):
        return "UTILITY_WATER", "GENERAL_REQUEST", ["intermittent_water"], ["water_supply"], []

    if re.search(r"school\s*meeting|parent.*meeting|શાળા|સ્કૂલ\s*મીટિંગ|school", low):
        return "SCHOOL_MEETING", "FAMILY_COMMITMENT", [], [], []

    if re.search(r"doctor|hospital|medical\s*report|દવા|રિપોર્ટ", low):
        return "MEDICAL_DOCUMENT", "MEDICAL_DOCUMENT", [], [], []

    if re.search(r"isp|internet|wifi|complaint|ટિકિટ|ફરિયાદ", low):
        return "CONSUMER_COMPLAINT", "CONSUMER_COMPLAINT", [], [], []

    return "GENERAL_REQUEST", "GENERAL_REQUEST", symptoms, assets, services


def _unknown_fields_for_item(
    category: str,
    location_alias: str | None,
    budget_max_paise: int | None,
    preferred_date: str | None,
    clause: str,
) -> list[str]:
    unknown: list[str] = []
    if location_alias is None:
        unknown.append("location")
    if category == "GENERAL_REQUEST" and len(clause.split()) <= 6:
        unknown.append("work_details")
    if category in {"PLUMBING", "TV_REPAIR", "AC_SERVICE", "INSPECTION_WATERPROOFING"} and budget_max_paise is None:
        unknown.append("budget_max")
    if category == "SCHOOL_MEETING" and preferred_date is None:
        unknown.append("meeting_datetime")
    return unknown


def decompose_deterministic(
    text: str,
    *,
    timezone: str = "Asia/Kolkata",
    now: datetime | None = None,
) -> list[DecomposedItemDraft]:
    """Deterministic multi-problem & single-problem decomposer preserving exact source spans."""
    clauses = split_clauses_preserving_amounts(text)
    if not clauses and text.strip():
        clauses = [text.strip()]

    items: list[DecomposedItemDraft] = []
    cursor = 0
    for clause in clauses:
        # Handle special combined phrase "Office અને warehouseમાં પણ થોડાં કામ છે"
        if re.search(r"office", clause, re.I) and re.search(r"warehouse", clause, re.I):
            sub_sites = [("Office", "Office work"), ("Warehouse", "Warehouse work")]
            idx = text.find(clause, cursor)
            start = idx if idx >= 0 else 0
            end = start + len(clause)
            cursor = end
            for site, label in sub_sites:
                items.append(
                    DecomposedItemDraft(
                        title=label,
                        problem_description=clause,
                        requested_outcome=f"Clarify and execute {label}",
                        category="GENERAL_REQUEST",
                        action_type="GENERAL_REQUEST",
                        location_alias_hint=site,
                        urgency="normal",
                        unknown_fields=["work_details"],
                        source_text_spans=[{"start": start, "end": end, "text": clause}],
                    )
                )
            continue

        # Handle combined phrase "પાણી અને વીજળી વચ્ચે વચ્ચે બંધ થાય છે"
        if re.search(r"પાણી", clause) and re.search(r"વીજળી|લાઇટ", clause):
            idx = text.find(clause, cursor)
            start = idx if idx >= 0 else 0
            end = start + len(clause)
            cursor = end
            loc = detect_location_alias_in_clause(clause)
            for cat, title in [
                ("UTILITY_WATER", "Intermittent water supply"),
                ("UTILITY_ELECTRICITY", "Intermittent electricity issue"),
            ]:
                triage = evaluate_safety_triage(clause, cat)
                items.append(
                    DecomposedItemDraft(
                        title=title,
                        problem_description=clause,
                        requested_outcome=f"Investigate {title.lower()}",
                        category=cat,
                        action_type="HOME_SERVICE" if cat == "UTILITY_ELECTRICITY" else "GENERAL_REQUEST",
                        location_alias_hint=loc,
                        urgency=triage.urgency,
                        safety_flags=triage.safety_flags,
                        unknown_fields=["location"] if loc is None else [],
                        source_text_spans=[{"start": start, "end": end, "text": clause}],
                    )
                )
            continue

        idx = text.find(clause, cursor)
        start = idx if idx >= 0 else 0
        end = start + len(clause)
        cursor = end

        category, action_type, symptoms, assets, services = classify_clause(clause)
        loc_alias = detect_location_alias_in_clause(clause)
        budget = extract_budget_paise(clause)
        exp = extract_experience_years(clause)
        pref_date, orig_date, window = resolve_relative_date(clause, tz_name=timezone, now=now)
        triage = evaluate_safety_triage(clause, category)
        unknowns = _unknown_fields_for_item(category, loc_alias, budget, pref_date, clause)

        items.append(
            DecomposedItemDraft(
                title=clause[:120],
                problem_description=clause,
                requested_outcome=f"Handle {category.lower().replace('_', ' ')}",
                category=category,
                action_type=action_type,
                symptoms=symptoms,
                assets=assets,
                mentioned_services=services,
                location_alias_hint=loc_alias,
                urgency=triage.urgency,
                safety_flags=triage.safety_flags,
                budget_max_paise=budget,
                experience_min_years=exp,
                preferred_date=pref_date,
                original_date_phrase=orig_date,
                time_window=window,
                unknown_fields=unknowns,
                source_text_spans=[{"start": start, "end": end, "text": clause}],
            )
        )
    return items


async def decompose_with_sarvam_or_fallback(
    text: str,
    *,
    language: str = "gu",
    timezone: str = "Asia/Kolkata",
    chat_adapter: SarvamChatAdapter | None = None,
) -> tuple[list[DecomposedItemDraft], str]:
    """Use Sarvam 105B when configured/available, validate with Pydantic, fallback deterministically."""
    if chat_adapter is not None and chat_adapter.client.settings.SARVAM_API_KEY.strip():
        prompt = (
            "Split the user message into distinct work items without merging unrelated issues or assuming shared locations/budgets. "
            "Return JSON {\"items\":[{\"title\",\"problem_description\",\"category\",\"action_type\",\"location_alias_hint\",\"budget_max_paise\",\"experience_min_years\",\"preferred_date\",\"original_date_phrase\",\"time_window\",\"unknown_fields\"}]}. "
            f"Language={language}, Timezone={timezone}."
        )
        try:
            resp = await chat_adapter.complete(
                [{"role": "system", "content": prompt}, {"role": "user", "content": text}],
                temperature=0.1,
            )
            content = ((resp.get("choices") or [{}])[0].get("message") or {}).get("content", "")
            a, b = content.find("{"), content.rfind("}")
            if a != -1 and b > a:
                parsed: dict[str, Any] = json.loads(content[a : b + 1])
                raw_items = parsed.get("items") or []
                if isinstance(raw_items, list) and raw_items:
                    validated = [DecomposedItemDraft(**x) for x in raw_items if isinstance(x, dict)]
                    if validated:
                        # Enforce safety triage deterministically over LLM output
                        for item in validated:
                            triage = evaluate_safety_triage(item.problem_description, item.category)
                            if triage.safety_flags:
                                item.urgency = triage.urgency
                                item.safety_flags = triage.safety_flags
                        return validated, "sarvam-105b"
        except Exception:
            pass

    return decompose_deterministic(text, timezone=timezone), "deterministic_rules"
