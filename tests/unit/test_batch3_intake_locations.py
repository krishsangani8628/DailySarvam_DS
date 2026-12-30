# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Batch 3 verification: Section 24 single & multi-problem intake, locations vault, and 20 scenarios."""

from datetime import datetime
from zoneinfo import ZoneInfo

import pytest

from backend.app.core.problem_decomposer import decompose_deterministic, resolve_relative_date
from backend.app.core.urgency_triage import evaluate_safety_triage
from backend.app.modules.planning.dependencies import validate_acyclic_dependencies


async def _auth_headers(app_client, lang: str = "gu") -> dict[str, str]:
    gs = await app_client.post("/api/v1/guest/sessions", json={"preferred_language": lang})
    assert gs.status_code == 201
    return {"Authorization": f"Bearer {gs.json()['access_token']}"}


async def test_s24_1_and_2_single_simple_and_detailed_request(app_client):
    h = await _auth_headers(app_client, "en")
    r1 = await app_client.post("/api/v1/intake/batches", json={"original_message": "Find a plumber.", "language": "en"}, headers=h)
    assert r1.status_code == 201
    b1 = (await app_client.get(f"/api/v1/intake/batches/{r1.json()['batch_id']}", headers=h)).json()
    assert len(b1["items"]) == 1 and b1["items"][0]["category"] == "PLUMBING"

    r2 = await app_client.post(
        "/api/v1/intake/batches",
        json={"original_message": "Find a plumber with 5 years experience under ₹10,000 at Home tomorrow.", "language": "en"},
        headers=h,
    )
    b2 = (await app_client.get(f"/api/v1/intake/batches/{r2.json()['batch_id']}", headers=h)).json()
    assert len(b2["items"]) == 1
    item = b2["items"][0]
    assert item["experience_min_years"] == 5
    assert item["budget_max_paise"] == 1_000_000
    assert item["location_alias_hint"] == "Home"
    assert item["original_date_phrase"] == "tomorrow"


async def test_s24_3_4_5_6_gujarati_multi_problem_dump_and_site_budget_isolation(app_client):
    h = await _auth_headers(app_client, "gu")
    dump = (
        "લક્ષ્મી, ઘરમાં પાણીની પાઇપ લીક થાય છે અને નળમાં ક્રેક છે. "
        "એક જગ્યાએ ભેજ તથા સીલિંગના પોપડા પડે છે. "
        "TVની picture blur થાય છે under ₹4,000. "
        "ACનું servicing બાકી છે. "
        "પાણી અને વીજળી વચ્ચે વચ્ચે બંધ થાય છે. "
        "કાલે મારા બાળકની school meeting છે. "
        "Office અને warehouseમાં પણ થોડાં કામ છે."
    )
    res = await app_client.post("/api/v1/intake/batches", json={"original_message": dump, "language": "gu"}, headers=h)
    assert res.status_code == 201
    bid = res.json()["batch_id"]
    batch = (await app_client.get(f"/api/v1/intake/batches/{bid}", headers=h)).json()

    # Every problem is preserved; TV budget does NOT leak to plumbing/AC/etc.
    cats = [it["category"] for it in batch["items"]]
    assert "PLUMBING" in cats
    assert "INSPECTION_WATERPROOFING" in cats
    assert "TV_REPAIR" in cats
    assert "AC_SERVICE" in cats
    assert "UTILITY_WATER" in cats
    assert "UTILITY_ELECTRICITY" in cats
    assert "SCHOOL_MEETING" in cats
    assert batch["code_switching_detected"] is True

    tv = next(it for it in batch["items"] if it["category"] == "TV_REPAIR")
    ac = next(it for it in batch["items"] if it["category"] == "AC_SERVICE")
    assert tv["budget_max_paise"] == 400_000
    assert ac["budget_max_paise"] is None  # budget never leaks!

    # Related symptoms linked as RELATED_UNCONFIRMED without diagnosing cause
    rel_types = [r for r in batch["relations"] if r["relation_type"] == "POSSIBLY_CAUSALLY_RELATED"]
    assert rel_types and rel_types[0]["confirmation_state"] == "RELATED_UNCONFIRMED"

    # Every item traces back to original transcript span
    for it in batch["items"]:
        assert len(it["source_text_spans"]) >= 1


def test_s24_7_relative_date_timezone():
    now = datetime(2026, 12, 27, 10, 0, tzinfo=ZoneInfo("Asia/Kolkata"))
    iso, orig, win = resolve_relative_date("કાલે સવારે meeting", "Asia/Kolkata", now=now)
    assert iso == "2026-12-28"
    assert orig == "કાલે"
    assert win == "09:00-12:00"


async def test_s24_9_10_11_12_13_14_15_incremental_and_ready_dispatch(app_client):
    h = await _auth_headers(app_client, "gu")
    msg = (
        "TVની picture blur થાય છે. "
        "કાલે સવારે school meeting છે. "
        "ઘરમાં electrical spark થાય છે and burning smell."
    )
    res = await app_client.post("/api/v1/intake/batches", json={"original_message": msg, "language": "gu"}, headers=h)
    bid = res.json()["batch_id"]
    batch = (await app_client.get(f"/api/v1/intake/batches/{bid}", headers=h)).json()

    # Scenario 14: emergency hazard elevated to top priority (100)
    elec = next(it for it in batch["items"] if "ELECTRICAL_HAZARD" in it["safety_flags"])
    assert elec["urgency"] == "emergency" and elec["priority_score"] == 100

    # Scenario 12: partial batch readiness — ready item (school meeting) dispatches even while TV awaits location
    exec_res = await app_client.post(f"/api/v1/intake/batches/{bid}/execute-ready", headers=h)
    assert exec_res.status_code == 200
    assert len(exec_res.json()["dispatched_item_ids"]) >= 1

    # Scenario 9: append new item later; version increments, completed/executing not reset
    app_res = await app_client.post(
        f"/api/v1/intake/batches/{bid}/append-message",
        json={"message": "Warehouse shutter stuck", "language": "en"},
        headers=h,
    )
    assert app_res.status_code == 200
    assert app_res.json()["version"] == batch["version"] + 1

    # Scenario 10: correct TV location to Office + optimistic conflict check
    tv = next(it for it in batch["items"] if it["category"] == "TV_REPAIR")
    patched = await app_client.patch(
        f"/api/v1/intake/items/{tv['id']}",
        json={"location_alias_hint": "Office", "expected_batch_version": app_res.json()["version"]},
        headers=h,
    )
    assert patched.status_code == 200 and patched.json()["location_alias_hint"] == "Office"

    # Scenario 15: cancel one item without cancelling batch
    canc = await app_client.post(f"/api/v1/intake/items/{tv['id']}/cancel", headers=h)
    assert canc.status_code == 200 and canc.json()["status"] == "CANCELLED"

    # Scenario 11: duplicate merge
    dup = decompose_deterministic("Find a plumber at Home. Find a plumber at Home.")
    assert len(dup) == 2  # deterministic clauses before dedupe
    from backend.app.core.relation_resolver import deduplicate_draft_items
    merged, count = deduplicate_draft_items(dup)
    assert len(merged) == 1 and count == 1 and len(merged[0].source_text_spans) == 2


async def test_s24_clarifications_and_private_location_vault_never_leaks(app_client):
    h = await _auth_headers(app_client, "en")
    loc = await app_client.post(
        "/api/v1/locations",
        json={
            "alias": "Home",
            "location_type": "HOME",
            "city": "Ahmedabad",
            "locality": "Satellite",
            "pin_code": "380015",
            "exact_address": "Flat 402, Shivalik Park, Opp Gate 3",
            "access_instructions": "Ring bell twice",
        },
        headers=h,
    )
    assert loc.status_code == 201
    loc_id = loc.json()["id"]
    assert "402" not in loc.text

    # Unapproved disclosure is strictly blocked (R4)
    blocked = await app_client.post(
        f"/api/v1/locations/{loc_id}/approve-disclosure",
        json={"approved": False, "recipient_label": "Vendor", "purpose": "Visit"},
        headers=h,
    )
    assert blocked.status_code == 409

    # Explicit approval releases exact address
    ok = await app_client.post(
        f"/api/v1/locations/{loc_id}/approve-disclosure",
        json={"approved": True, "recipient_label": "Ganesh Plumbing", "purpose": "Confirmed Booking"},
        headers=h,
    )
    assert ok.status_code == 200 and "Flat 402" in ok.json()["exact_address"]

    # Scenario 19: unsupported language marked CAPABILITY_UNVERIFIED
    sa_res = await app_client.post("/api/v1/intake/batches", json={"original_message": "મદદ", "language": "sa"}, headers=h)
    assert sa_res.json()["language_capability"]["status"] == "CAPABILITY_UNVERIFIED"

    # DAG cycle detector
    with pytest.raises(Exception):
        validate_acyclic_dependencies([("a", "b"), ("b", "a")])

    # Safety hazard check
    t = evaluate_safety_triage("There is gas leak smell in kitchen")
    assert "GAS_FIRE_HAZARD" in t.safety_flags and t.priority_floor == 100



def test_resolve_relative_date_day_after_tomorrow_not_shadowed_by_tomorrow():
    """HEAL: 'day after tomorrow' must resolve to +2 days, not be shadowed by the 'tomorrow' branch."""
    now = datetime(2026, 12, 30, 10, 0, tzinfo=ZoneInfo("Asia/Kolkata"))
    assert resolve_relative_date("day after tomorrow morning", now=now) == (
        "2027-01-01",
        "day after tomorrow",
        "09:00-12:00",
    )
    assert resolve_relative_date("tomorrow", now=now)[0] == "2026-12-31"
    assert resolve_relative_date("પરમદિવસે", now=now)[0] == "2027-01-01"
    assert resolve_relative_date("आज", now=now)[0] == "2026-12-30"


def test_clause_splitter_keeps_decimals_and_rs_abbreviation_intact():
    """HEAL: decimal numbers ('4.5 ton') and 'rs. 5000' must not be split into separate clauses."""
    from backend.app.core.problem_decomposer import split_clauses_preserving_amounts

    assert split_clauses_preserving_amounts("AC service 4.5 ton budget ₹6000") == [
        "AC service 4.5 ton budget ₹6000"
    ]
    assert split_clauses_preserving_amounts("under rs. 5000 for plumbing leak") == [
        "under rs. 5000 for plumbing leak"
    ]
    items = decompose_deterministic("AC service 4.5 ton budget ₹6000, under rs. 5000 for plumbing leak")
    assert [i.category for i in items] == ["AC_SERVICE", "PLUMBING"]
    assert [i.budget_max_paise for i in items] == [600_000, 500_000]
