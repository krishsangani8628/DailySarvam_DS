# Competitor analysis (user-provided research, 26 Dec 2026)

The user's own research (Mighto AI, Valo, A Wise Home + Wizy AI, ORA, Kalki for Home, Pickle AI,
Assindo AI; service marketplaces Urban Company, NoBroker, Sulekha, Justdial, JustAround) is
summarised here. Figures are the user's estimates, not benchmark scores.

## Closest competitors

| Competitor | Overlap (user estimate) | What it does | Where DailySarvam differs |
|---|---|---|---|
| Mighto AI | ~90% on the vendor engine; 45–50% overall | Finds vendors, contacts several in parallel (phone/SMS/WhatsApp), collects quotes, negotiates, compares | We call **one vendor at a time**, stop at the first match; we also do tasks, expenses, family and learning; US-first, English/Spanish |
| Valo — Personal AI | ~60% overall (India-focused) | Calls a plumber, finds electricians, books AC service, follows up, finds pending tasks from Gmail/WhatsApp | No published sequential multi-vendor calling with min-experience, hard budget cap and negotiation; no expense/learning modules |
| A Wise Home + Wizy AI | 45–50% (family + finance) | Documents, family expenses, budget, bills, tasks, shared calendar, staff/vendors, savings insights | No autonomous outbound vendor calling / negotiation; English only |
| ORA — AI Concierge | 40–45% | WhatsApp assistant: calls, business search, bookings, reminders, calendar, family memory | No experience verification, budget ceiling negotiation, sequential procurement, expense tracking |
| Kalki for Home | 35–40% | WhatsApp family assistant: spending, savings, medicine reminders, lists, tasks; 10 Indian languages | Reminders only — no vendor discovery → call → negotiate → book |
| Pickle AI | 35–40% | Calls, orders, reservations, forms; asks approval before spending | Not built for Indian local vendor procurement |
| Assindo AI | 20–25% | Business calls, appointment booking, phone menus, summaries | No full daily-life management or procurement engine |

## Service marketplaces (compete only with our vendor part)

Urban Company (15–20%), NoBroker Home Services (15–20%), Sulekha (10–15%), Justdial (10–15%),
JustAround (10–15%) — trained/verified professionals with app booking; they do not work by voice
request, do not negotiate for the user and do not keep a shared commitment memory.

## Our four differentiators (what we build and keep)

1. **Sequential vendor calling** — one call at a time; a database unique partial index
   (`call_attempts_one_active_per_workspace`, migration 0002) and `claim_next_candidate()` enforce it.
2. **Strict personal rules** — minimum experience, hard budget cap, radius, address privacy
   (`js/service-engine.js` hard gates; exact address is masked until the user releases it).
3. **Shared commitment memory** — who promised what, how much, by when, and whether it is done
   (`commitments` table + `js/memory.js`).
4. **Indian voice-first experience** — 10 Indian languages + English in UI and voice.

## What we borrow (patterns only, no code)

- From Mighto: quote comparison layout and negotiation stages → our `vendor_quotes` breakdown and
  `evaluateOutcome()` (budget cap, time window, consent).
- From Valo: India-focused, follow-up after the booking → our reminders (`js/reminders.js`) and
  payment follow-up draft (`draftFollowup`).
- From A Wise Home / Kalki: family sharing and household memory → workspace roles + `memory_items`.
