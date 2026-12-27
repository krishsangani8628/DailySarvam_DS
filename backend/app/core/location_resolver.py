# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Multi-site alias resolution (Home, Office, Warehouse, School, Shop, Clinic).

Never copies a location from one item into another unless explicitly stated in that item's text.
"""

import re

SITE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Home", re.compile(r"\b(home|house|flat|apartment)\b|ઘર(?:માં|નું|ના|ે)?|घर(?: में| पर| का)?", re.I)),
    ("Office", re.compile(r"\b(office|workplace|studio)\b|ઓફિસ(?:માં|નું)?|ऑफिस", re.I)),
    ("Warehouse", re.compile(r"\b(warehouse|godown|depot)\b|ગોડાઉન|વેરહાઉસ", re.I)),
    ("School", re.compile(r"\b(school|college)\b|શાળા|સ્કૂલ|स्कूल", re.I)),
    ("Shop", re.compile(r"\b(shop|store|dukaan)\b|દુકાન|दुकान", re.I)),
    ("Hospital", re.compile(r"\b(hospital|clinic)\b|હોસ્પિટલ|દવાખાનું|अस्पताल", re.I)),
]


def detect_location_alias_in_clause(clause: str) -> str | None:
    """Detect site aliases explicitly mentioned in THIS clause only."""
    found: list[str] = []
    for alias, pat in SITE_PATTERNS:
        if pat.search(clause or ""):
            found.append(alias)
    if len(found) == 1:
        return found[0]
    if len(found) > 1:
        # Ambiguous mention like "Office and warehouse" -> caller should keep distinct or ask.
        return None
    return None

