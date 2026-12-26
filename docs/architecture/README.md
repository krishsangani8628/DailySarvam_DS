# DailySarvam — Complete Project & End-to-End Architecture Pack

**Version:** 1.0-draft  
**Prepared:** 26 December 2026  
**Primary hackathon track:** Open Initiative (proposed; organizer confirmation required)  
**Document language:** Gujarati; code, identifiers and API examples in English.

## આ પેક શું છે?

આ પેક DailySarvamના અત્યાર સુધીના વિચારોને એક જ implementation baselineમાં ગોઠવે છે: project brief, Open Initiative track framing, product requirements, system architecture, sequential vendor-calling workflow, vendor discovery and matching, Sarvam integration map, agent prompts, data model, API contracts, privacy, deployment, testing અને build roadmap.

અપલોડ કરેલી `knowledge_THEME-SPEC.md.md` અને `knowledge_PROJECT-BRIEF.md.md` ફાઇલો મૂળભૂત placeholders હતી. તેમાં વાસ્તવિક project details ભરેલી નહોતી. આ પેકમાં તેમની completed versions `PROJECT-BRIEF.md` અને `THEME-SPEC.md` તરીકે છે. જ્યાં તમારી વાતચીતમાં માહિતી નક્કી નહોતી, ત્યાં `TBD`/`Proposed` બતાવ્યું છે.

## Read order

1. `MASTER_ARCHITECTURE.md` — single-file overview of the product and entire system.
2. `AGENTS.md` — implementation rules for coding agents.
3. `PROJECT-BRIEF.md` — project and track baseline.
4. `docs/00_SOURCE_INPUTS_AND_DECISIONS.md` — source-file audit and confirmed/proposed/TBD decisions.
5. `docs/01_OPEN_INITIATIVE_TRACK.md` — track framing.
6. `docs/02_PRODUCT_REQUIREMENTS.md` — scope and requirements.
7. `docs/03_END_TO_END_ARCHITECTURE.md` — overall architecture.
8. `docs/04_SERVICE_EXECUTION_STATE_MACHINE.md` — sequential calling and booking invariants.
9. `docs/05_VENDOR_DISCOVERY_AND_MATCHING.md` — vendor discovery and matching rules.
10. `docs/06_SARVAM_INTEGRATION_MAP.md` — Sarvam product roles.
11. `docs/07_AGENT_PROMPTS.md` — voice-agent prompt and output contract.
12. `docs/08_API_CONTRACTS.md` — frontend, backend and webhook contracts.
13. `docs/09_SECURITY_PRIVACY_COMPLIANCE.md` — privacy and release blockers.
14. `docs/10_DEPLOYMENT_OPERATIONS.md` — deployment and operations.
15. `docs/11_TEST_PLAN.md` — tests and acceptance criteria.
16. `docs/12_48_HOUR_BUILD_ROADMAP.md` — hackathon build plan.
17. `docs/13_ASSUMPTIONS_AND_OPEN_DECISIONS.md` — unresolved decisions.
18. `docs/14_DEMO_SCRIPT.md` — pitch and demo.
19. `docs/15_ARCHITECTURE_REFERENCE_LINKS.md` — official technical links.
20. `docs/16_SCREEN_MAP.md` — application screens and journeys.
21. `docs/17_EVENT_CATALOG_AND_DATA_FLOWS.md` — events, webhook flow and idempotency.
22. `docs/18_FAILURE_MODES_AND_RECOVERY.md` — failure behaviour and recovery.
23. `docs/19_COST_MODEL_AND_USAGE_GUARDS.md` — cost formula and limits.
24. `docs/20_VENDOR_QUESTION_LIBRARY.md` — call question packs.
25. `docs/21_IMPLEMENTATION_CHECKLIST.md` — implementation and release checklist.
26. `docs/22_TECHNICAL_DECISIONS.md` — ADRs.
27. `db/001_initial_schema.sql` and `db/002_daily_life_modules.sql` — PostgreSQL starter migrations.
28. `config/.env.example` — environment variable inventory.
29. `docs/23_DATA_MODEL_AND_ERD.md` — entity relationships and data ownership.
30. `docs/24_TRACKS_CLARITY.md` — ચારેય tracks ની સ્પષ્ટતા: 10 મુખ્ય બાબતો, હેતુ અને ચકાસણી.
31. `ui/tokens.css` — initial CSS theme tokens.

## Core architecture decision

DailySarvam backend owns the workflow and the sequential-call lock. Sarvam Voice Agents owns the live voice conversation and telephony execution. A single vendor call is started through Sarvam's Instant Outbound API; the call-ended webhook is processed, the vendor is evaluated, and only then may the backend start the next call. Never rely on an LLM prompt alone to enforce single-call concurrency.

## Technology baseline

- Frontend: Vite + Vanilla HTML/CSS/JavaScript.
- API/webhooks: Node.js JavaScript on Vercel Functions.
- Database: Neon PostgreSQL (pooled connection for serverless requests).
- Queue/scheduling/locks: Upstash Redis + QStash (webhook-driven orchestration; no long-running request waiting for a call).
- Voice calls: Sarvam Voice Agents Instant Outbound + approved telephony connection.
- Speech files: Sarvam Analytics API + Saaras Batch (verbatim/original-language transcript, diarization and timestamps).
- Audio summary: Bulbul v4 Flash.
- Private file storage: S3-compatible private object storage (provider TBD); never store recordings in public buckets.
- Hosting: Vercel for web frontend/API. Use event-driven webhook processing; deploy a separate worker only if later workloads require it.

## Important limitations

- This is an architecture and implementation-specification pack, not a deployed working application.
- Live outbound calling requires a Sarvam Voice Agents workspace, agent deployment, approved telephony connection/number and valid API credentials.
- Vendor discovery requires a permitted provider/source connector and location data. No universal open API for every marketplace is assumed.
- A vendor's self-reported years of experience are not independently verified unless supporting evidence is found.
- Exact house address and payments remain protected. No payment or irreversible purchase is made without explicit authorization.
- Open Initiative acceptance is not guaranteed by this document. Confirm the track framing with the hackathon organizers.

## Project status labels

- **Confirmed from user:** directly stated in the conversation or supplied template.
- **Proposed:** recommended product/technical decision to make implementation coherent.
- **TBD:** requires user's choice, provider credentials, or organizer/provider confirmation.
