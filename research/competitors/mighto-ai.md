# Competitor note — Mighto AI

Date: 2026-12-26. Verified from public sources below; user estimates are labelled. Nothing here is a benchmark score.

## What it does (verified facts only)

- AI voice + messaging agents for property managers, HOAs and homeowners: describe the job once (voice, text or photo), agents find local vendors, call/text them, collect quotes, negotiate, and the user picks the winner. Source: https://mighto.com/ , https://mighto.com/how-it-works
- Agents contact up to 15 reachable vendors near the property, closest first, by phone call and text (WhatsApp in India), follow up on non-answers, and negotiate each price against the best quote received. Source: https://mighto.com/faq
- Negotiation uses a user-set target and ceiling, then a "best-and-final" round: every vendor above the lowest quote is asked to match or beat it; competitor names are never shared. Source: https://mighto.com/ , https://mighto.com/learn/mighto-vs-thumbtack-angi-homeadvisor
- Quotes are shown side by side with call recordings and transcripts; every call is recorded and transcribed; the user awards, no auto-award. Source: https://mighto.com/how-it-works , https://mighto.com/about
- Phone number private by default: agents call from Mighto's number and handle vendor callbacks. Source: https://mighto.com/faq
- Founder/CEO Hrishi (Hrishikesh) Amravatkar; solo founder; founded 2026; ex-head of conversational AI at Amazon Alexa. Source: https://mighto.com/about , https://www.crunchbase.com/organization/mighto-ai
- Vendor-side product too: AI receptionist, invoicing and card payments for local service businesses. Source: https://business.mighto.com/
- Founder interview claims ~200,000 vendors onboarded via Google Places API. Source: https://inspiringfounders.com/2026/10/29/hrishi-amravatkar-mighto-voice-ai.html
- Company marketing claims (unverified, vendor-reported): up to 90% less time on vendor calls (~3.5 h/task), at least 20% savings for property managers, up to 30% lower prices. Source: https://mighto.com/faq

## Availability / markets

- Private beta. Source: https://mighto.com/
- Conflicting site copy: home page says "United States and India"; FAQ says "Mighto works in the United States"; about page lists "United States · English and Spanish · Voice, SMS and WhatsApp · iOS, Android and web". Sources: https://mighto.com/ , https://mighto.com/faq , https://mighto.com/about
- NDTV (3 Dec 2026): private beta in US and India; English + Spanish in the US, 13 languages in India; not yet a widely available service. Source: https://www.ndtv.com/business-news/finding-a-repair-professional-still-takes-hours-heres-how-ai-agents-can-help-12409857
- Pricing: founding-member pricing shared on invitation; fee refunded if no vendor responds. Source: https://mighto.com/faq
- The earlier user note ("mobile apps coming soon") is out of date — iOS and Android apps are listed now. Unverified: app-store listing details, India launch dates, actual price points.
## Overlap with DailySarvam (user's estimates, 26 Dec 2026)

- ~90% on the vendor engine (one request → discovery → outreach → quotes → negotiation → comparison); ~45–50% overall, because they do vendor procurement only — no tasks, expenses, family workspace or learning.
## Where DailySarvam differs

- One call at a time (sequential, stop at first match): enforced by the unique partial index `call_attempts_one_active_per_workspace` (supabase/migrations/0002_service_engine.sql) plus `canStartCall()` / `nextQueued()` in js/service-engine.js. Mighto calls many vendors in parallel.
- Strict rules: `hardGates()` on service type, radius, min experience; hard budget cap (`OVER_BUDGET` in `evaluateOutcome`); address masked until release (`maskAddress`, `bookingGate`). Mighto's privacy promise is phone-number masking by default — similar intent, different mechanism.
- Shared commitment memory: `commitments` table + js/memory.js.
- Expenses, learning and family workspace (money.html, learn.html, family.html); 10 Indian languages + English (i18n/*.json).

## What to borrow (pattern only, no code)

1. Quote comparison layout — side-by-side, line-item breakdown per vendor, one-tap award.
2. Negotiation stages — target/ceiling, counter on the call, best-and-final round against the best quote, names never shared.
3. Call evidence — every call recorded and transcribed, each quote traceable to its conversation.
## Current status of that pattern in DailySarvam

- `vendor_quotes` table: exists (supabase/migrations/0002_service_engine.sql) — visit_fee_inr, labour_inr, materials_inr, travel_inr, tax_inr, total_inr, is_fixed, availability, warranty, notes. The quote card (js/service.js ~L145–160) renders one card per vendor with stacked line bars: a list, not a true side-by-side comparison; no one-tap award from it. Breakdown field set came from lumiquote (research/FEATURE_REUSE_MATRIX.md), not Mighto.
- `evaluateOutcome` (js/service-engine.js L187): checks required quote fields, total = sum of parts (±1 tolerance), then budget cap, time-window overlap, recording consent and `hardGates` → MATCH / NOT_MATCH / PARTIAL_MATCH / NO_ANSWER / BUSY / FAILED. Covered in tests/service-engine.test.js.
- Negotiation stages: absent — no "negotiat*" reference anywhere in js/, html or migrations; only single-pass quote evaluation.
- Call evidence: `call_attempts` stores status, duration_sec, provider (demo|sarvam) and a structured `outcome` jsonb; no recording URL or transcript column, and the call is still a simulator (`simulateCall`). This is the biggest gap of the three.
