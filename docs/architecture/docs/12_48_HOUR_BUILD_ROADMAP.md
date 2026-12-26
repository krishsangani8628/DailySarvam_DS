# 48-Hour Hackathon Build Roadmap

## Goal of the 48-hour sprint

Deliver one credible, working end-to-end vertical slice of DailySarvam for the demo. Do not claim every DailySarvam module is production-ready in 48 hours. The full product includes multiple workflows; the sprint prioritizes the service-execution loop and the commitment-memory foundation.

## P0 demo scope

- Gujarati voice/text intake.
- Parsed request confirmation.
- Local vendor discovery adapter (one permitted provider + manual test fallback).
- One-at-a-time Sarvam Voice Agents Instant Outbound calls.
- Webhook processing and hard-gate matching.
- Exact address privacy gate.
- Booking state and commitment record.
- Recording + original-language transcript + structured result.
- Gujarati Bulbul final audio summary.
- Dashboard activity timeline.

## Schedule

| Time | Build block | Deliverable / exit check |
|---|---|---|
| H0–H2 | Repo scaffold, Vite vanilla app, Vercel project, Neon, Upstash | App builds; secrets in environment only |
| H2–H5 | Auth/session, workspaces, SQL migration, request model | User can create/read a request securely |
| H5–H8 | Voice/text intake + 105B structured extraction | Gujarati sentence becomes editable JSON draft |
| H8–H11 | Request confirmation, location masking, permissions | Confirmation UI and privacy-safe payload |
| H11–H14 | Vendor source adapter, candidate list, radius filter | Candidate rows with sources and distance |
| H14–H18 | Sarvam Voice Agent setup, test number and Instant Outbound adapter | One controlled test call works |
| H18–H22 | Webhook, idempotency, attempt storage | Call completion updates correct request |
| H22–H26 | Sequential orchestrator + hard-gate matching | Vendor 1 fails then vendor 2 starts; no overlap |
| H26–H29 | Match stop logic, address-approval and booking | One matching test vendor stops queue; booking state saved |
| H29–H33 | Analytics WAV/transcript fetch + private storage | Recording and transcript appear in request view |
| H33–H36 | Saaras Batch / timestamps / DOCX report | Speaker-labelled original transcript is generated |
| H36–H38 | Bulbul MP3 final summary | Gujarati audio report generated and playable |
| H38–H42 | UI polish, call timeline, error/empty states | Complete user journey in browser |
| H42–H45 | Integration, safety, privacy and concurrency tests | P0 acceptance matrix passes |
| H45–H48 | Demo rehearsal, README, track story, video capture | Repeatable demo with fixtures/fallback plan |

## Parallel workstreams (if multiple developers)

- **Frontend:** voice intake, request review, call timeline, candidate/booking cards, report panel.
- **Backend:** schema, API endpoints, orchestrator, matching engine, webhook/idempotency.
- **Voice/Sarvam:** Laxmi prompt, agent variables, telephony setup, language tests, audio recording.
- **QA/Product:** category question packs, test fixtures, demo scenario, privacy review and track pitch.

## Do not spend the sprint on

- A full custom LiveKit/Pipecat infrastructure if Sarvam Voice Agents works for the required call flow.
- Every marketplace integration or unrestricted web scraping.
- Auto signup on multiple platforms.
- Full payments or escrow.
- Every possible service category; do plumbing first and parameterize the rest.
- An elaborate multi-agent framework that duplicates the backend state machine.
- Building all 11 Sarvam products into the live call path just to demonstrate usage.

## Post-hackathon production hardening

1. Complete telecom classification/provider approvals and legal review.
2. Add robust auth, RLS/tenant isolation, KMS encryption, file retention and user deletion/export.
3. Expand vendor-source connectors under provider terms.
4. Field-test call quality with real vendors and multiple languages.
5. Add service-specific safety rules and human escalation.
6. Build vendor cancellation/no-show and dispute flows.
7. Add expenses, family coordination, commitments, savings and learning modules incrementally.
8. Load test webhooks/queue, provider rate limits and cost ceilings.
9. Independent security assessment and disaster-recovery drill.

## Definition of done for the sprint

A test user can speak a request, approve exact constraints, watch a source-backed vendor search, make two sequential test calls where the first fails a hard condition and the second matches, see the backend stop further calls, approve/confirm a booking, and open the WAV, transcript and Gujarati summary. All simulated data is clearly marked.
