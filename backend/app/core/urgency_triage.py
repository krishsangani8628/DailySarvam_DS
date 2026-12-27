# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Deterministic safety and urgency triage (Section 24.5 & 24.13) — never overridden by AI score."""

import re
from dataclasses import dataclass

HAZARD_RULES: list[tuple[str, re.Pattern[str], str]] = [
    (
        "ELECTRICAL_HAZARD",
        re.compile(r"(spark|short\s*circuit|burning\s*smell|exposed\s*wire|live\s*wire|શોર્ટ\s*સર્કિટ|તણખા|બળવાની\s*વાસ|करंट|स्पार्क)", re.I),
        "Switch off main breaker if safe, keep distance from wiring, and contact a licensed electrician or emergency helpline immediately.",
    ),
    (
        "GAS_FIRE_HAZARD",
        re.compile(r"(gas\s*leak|gas\s*smell|cylinder\s*leak|smoke|fire|ગેસ\s*લીક|ગેસની\s*વાસ|આગ|ધુમાડો|गैस\s*लीक)", re.I),
        "Do not operate electrical switches or flames, ventilate the area, evacuate if needed, and call emergency fire/gas helpline.",
    ),
    (
        "FLOODING_NEAR_POWER",
        re.compile(r"(flood.*electric|water.*socket|પાણી.*સ્વિચ|પાણી.*મીટર|વીજળી.*પાણી)", re.I),
        "Avoid touching wet switches or standing water near power lines; shut off power at the main breaker if dry and safe.",
    ),
    (
        "MEDICAL_EMERGENCY",
        re.compile(r"(chest\s*pain|unconscious|not\s*breathing|severe\s*bleeding|છાતીમાં\s*દુખાવો|બેહોશ|શ્વાસ\s*બંધ|सीने\s*में\s*दर्द)", re.I),
        "Seek immediate emergency medical care or call emergency medical services (108/112) right away.",
    ),
]


@dataclass(frozen=True)
class TriageResult:
    urgency: str
    safety_flags: list[str]
    guidance: str | None
    priority_floor: int


def evaluate_safety_triage(text: str, category: str = "") -> TriageResult:
    flags: list[str] = []
    guidances: list[str] = []
    for code, pattern, msg in HAZARD_RULES:
        if pattern.search(text or ""):
            flags.append(code)
            guidances.append(msg)

    if flags:
        return TriageResult(
            urgency="emergency",
            safety_flags=flags,
            guidance=" ".join(guidances),
            priority_floor=100,
        )

    lower = (text or "").lower()
    if any(k in lower for k in ["leak", "લીક", "લિક", "outage", "બંધ", "spark", "urgent", "તાત્કાલિક"]):
        return TriageResult(urgency="high", safety_flags=[], guidance=None, priority_floor=75)
    if any(k in lower for k in ["tomorrow", "કાલે", "कल", "meeting", "appointment"]):
        return TriageResult(urgency="high", safety_flags=[], guidance=None, priority_floor=70)
    if category in {"UTILITY_ELECTRICITY", "UTILITY_WATER"}:
        return TriageResult(urgency="high", safety_flags=[], guidance=None, priority_floor=72)
    return TriageResult(urgency="normal", safety_flags=[], guidance=None, priority_floor=50)

