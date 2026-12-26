# DailySarvam — Master Product and End-to-End Architecture

**Prepared:** 26 December 2026  
**Primary track:** Open Initiative (proposed; eligibility must be confirmed with organisers)  
**Status:** Implementation specification and starter data model; not a deployed application.

## 1. What DailySarvam is

DailySarvam is a multilingual, voice-first everyday-life companion for individuals, working professionals, families and micro-businesses. A person speaks naturally once; DailySarvam turns that instruction into structured responsibilities, retains context, assigns ownership and due dates, performs user-authorised repetitive work and follows commitments through to confirmed completion.

The central problem is fragmented everyday responsibility: tasks, household issues, payments, suppliers, service providers, promises, appointment times and documents are split across memory, calls, chat threads and apps. People have to remember who said what, when someone will arrive, how much was agreed and what to do next. This causes missed follow-ups and unnecessary mental load.

The product is not only a chatbot, task list or plumber marketplace. It is a shared commitment memory plus an execution system. The app can accept requests 24×7×365, but outbound vendor calls must run only inside the user's chosen time window and the permitted calling hours confirmed with the telecom provider and applicable rules; off-window work remains queued.

## 2. Hackathon track framing

**Proposed primary track: Open Initiative.** Present one overarching problem: fragmented everyday responsibilities and commitments lack continuity, ownership, context and follow-through across personal life, family and micro-business.

- Stop Procrastinating is supported by next-action capture, blockers and reminders.
- Save More Money is supported by expenses, budgets, supplier quotes, dues and payment commitments.
- Learn a New Skill is supported by daily voice-guided practice and learning goals.
- Service Execution demonstrates an agent converting spoken intent into real-world research, calls, negotiation, booking and follow-up.

These are connected capabilities of one product, not three unrelated mini-apps. Open Initiative eligibility is not guaranteed; obtain written confirmation from hackathon organisers.

## 3. User segments and workspaces

1. **Personal / working professional:** personal tasks, appointments, home-service jobs, bills, routines and goals.
2. **Family / household:** shared chores, bills, service requests, family commitments and expense visibility.
3. **Micro-business:** supplier quotes/orders, customer follow-ups, receivables, payables and operational commitments.
4. **Small organisation (later):** assigned responsibilities, shared workflows and weekly accountability.

Every workspace has an owner and members with roles. A shared Commitment object records who promised what, to whom, by when, for what amount/document, the next action and completion evidence.

## 4. Product modules

| Module | Responsibility | Delivery priority |
|---|---|---|
| Voice Home / Capture | Gujarati and other supported speech/text capture; request extraction and confirmation | P0 |
| Shared Commitment Memory | People, promise, owner, due time, money/docs, next action and evidence | P0 foundation |
| Service Execution | Discover vendor, call sequentially, qualify, negotiate, book and follow up | P0 flagship |
| Recordings & Reports | WAV, original-language transcript, quote JSON, DOCX/PDF and one audio summary | P0 for service demo |
| Tasks / Reminders | Next action, prioritisation, due dates, assignment, snooze and completion | P1 |
| Expenses / Savings | Voice expense capture, category, budgets, bills, receivables and payables | P1 |
| Family / Business | Shared workspace, roles and responsibilities | P1 |
| Learning | Daily voice-guided short practice | P2 |
| Small organisation ops | Broader assignments and weekly visibility | P2 |

## 5. Flagship end-to-end service workflow

### User instruction

Example: “લક્ષ્મી, ઘરમાં પાઇપ લીકેજ છે. ઓછામાં ઓછા પાંચ વર્ષનો અનુભવ ધરાવતો પ્લમ્બર જોઈએ. ₹5,000–₹10,000થી વધારે નહીં. મારા વિસ્તારથી વધુમાં વધુ 50 kmની અંદર શોધ. આજે 3થી 6 વાગ્યે આવી શકે. શરૂઆતમાં ઘરનું exact address કોઈને આપતી નહીં.”

### Processing

1. Record/receive audio or text.
2. Saaras transcribes voice input; Sarvam 105B extracts typed fields into a strict schema.
3. User reviews and confirms service category, problem, minimum experience, radius, budget max, time window, search area, call permission, recording policy, address release and auto-book policy.
4. Backend searches only permitted sources and persists source evidence, listing URL/ID, captured time and approximate distance.
5. Eligibility engine filters invalid/out-of-radius/blocked vendors and orders the remaining list.
6. Backend creates one internal call attempt and atomically acquires both request and workspace call locks. This enforces one active vendor call across the workspace by default.
7. Before a real call is enabled, the deployment must pass the recording-consent timing gate: the provider must prove that recording can start only after affirmative consent, or the call must use a compliant non-recorded flow. If neither is available, full-recording real-vendor calling stays disabled.
8. Sarvam Instant Outbound calls exactly one vendor. If no phone number exists, the system may submit an approved platform contact/appointment request; this remains `CONTACT_REQUEST_PENDING`, not a booking.
9. Laxmi identifies as an automated assistant, uses the vendor's supported language and gives the recording notice before any recording begins. She asks concise category-specific questions.
10. Agent records possible cause as a vendor opinion, experience as a vendor claim, and quote/availability/terms as sourced facts.
11. Sarvam sends the call-ended webhook. Backend validates and deduplicates it, maps provider `attempt_id` to the internal attempt UUID, stores results and releases the locks.
12. Deterministic matching checks every hard condition. Any mandatory unknown is partial/review; any hard-gate failure rejects the candidate. If all gates pass, queue progression stops immediately.
13. User reviews terms and separately approves exact-address release unless a prior scoped policy explicitly covers this exact vendor/request/action.
14. Booking is confirmed only after date/time, locality, scope, visit fee, labour, materials, travel/tax, total cap, additional charges and read-back are explicit, and the configured user-approval/auto-book policy passes.
15. System links the confirmed booking to a commitment and schedules arrival/completion follow-up.
16. Recording is fetched privately, Saaras creates an original-language transcript with speakers/timestamps, and reports are generated.
17. Bulbul creates one selected-language MP3 summary for the user.

## 6. Non-negotiable service rules

- One active outbound vendor call at a time per workspace by default (and therefore per request). Never call 2–3 vendors in parallel.
- The next vendor starts only after previous call-end webhook has been stored and evaluated.
- `budget_max_inr` is a server-side hard cap; do not silently increase it.
- Do not disclose maximum budget at opening; first ask the vendor's quote, then negotiate without exceeding the cap.
- All-in costs include visit fee, labour, materials/parts, travel, tax and extra charges.
- Unknown total/charges or vague timing means no booking.
- Experience is “vendor-reported” unless independently evidenced.
- Possible cause is “vendor preliminary opinion”, not diagnosis.
- Exact address/flat/house number/precise coordinates are never included in initial discovery or call variables.
- Vendor gets only coarse locality or approved society label until match and scoped approval.
- No payment, deposit, purchase order or material purchase without a separate explicit authorization flow.
- Recording refusal and vendor opt-out are respected.
- Agent never claims to be human. When asked, it says it is an automated assistant.
- Electrical/gas/fire/smoke/sparking/serious flooding symptoms trigger safety escalation, not ordinary bargaining.

## 7. Runtime architecture

```mermaid
flowchart TB
  U[User voice / text] --> UI[Vite + HTML/CSS/JS]
  UI --> API[Vercel Node.js API]
  API --> AUTH[Auth + Workspace ACL]
  API --> INTAKE[Saaras intake + 105B parsing]
  INTAKE --> DB[(Neon PostgreSQL)]
  DB --> ORCH[Request State Machine]
  ORCH --> SEARCH[Approved vendor-source adapters]
  SEARCH --> RULES[Deterministic eligibility rules]
  RULES --> Q[Upstash QStash / Redis]
  Q --> OUT[Server-side Sarvam adapter]
  OUT --> VA[Sarvam Voice Agents Instant Outbound]
  VA --> TEL[Approved telephony provider]
  TEL --> V[One vendor at a time]
  V --> VA
  VA --> WH[Call-ended webhook]
  WH --> API
  API --> DB
  DB --> MATCH[Hard gates + soft ranking]
  MATCH -->|No match| Q
  MATCH -->|Match| BOOK[Booking/address approval]
  BOOK --> DB
  DB --> ANALYTICS[Sarvam Analytics]
  ANALYTICS --> WAV[Private WAV store]
  WAV --> SAARAS[Saaras Batch original transcript]
  SAARAS --> REPORT[DOCX / PDF / JSON]
  REPORT --> TTS[Bulbul summary]
  TTS --> UI
  DB --> COMMIT[Commitments / tasks / reminders / finance]
```

### Technology baseline

- Frontend: Vanilla HTML/CSS/JavaScript with Vite.
- Hosting/API: Vercel static app and short Node.js Functions.
- Database: Neon PostgreSQL; pooled connections for serverless runtime.
- Queue/cache: Upstash QStash and Redis; PostgreSQL remains source of truth.
- Calls: Sarvam Voice Agents Instant Outbound + approved telephony connection.
- Request parsing: Sarvam 105B via Token Factory.
- Intake and evidence transcription: Saaras v4.
- Final audio: Bulbul v4 Flash.
- Private file store: S3-compatible object storage (provider TBD).
- Authentication: provider TBD; Clerk is only an example in `.env.example`, not user-confirmed.

## 8. Sequential orchestration and identifiers

`service_requests.active_attempt_id` is an internal UUID referencing `call_attempts.id`. Sarvam's provider-returned `attempt_id` is a TEXT value stored in `call_attempts.sarvam_attempt_id`. On successful call creation, store the provider ID before releasing any subsequent action.

A webhook is correlated by the provider `attempt_id` and echoed `webhook_config.metadata` (`request_id`, `candidate_id`, `call_attempt_id`). The webhook is idempotent. The queue only advances when the previous attempt is terminal and its event processing transaction has committed. Default concurrency is one active outbound vendor call per workspace across all its requests, not merely one per request.

Vercel must never hold an HTTP request open for the duration of a call. The API starts a call and returns; webhook and queued jobs continue the workflow.

## 9. Sarvam ecosystem mapping

| Product | Appropriate role | Keep out of critical path? |
|---|---|---|
| Voice Agents | Live vendor conversation and outbound calling | No — core |
| Sarvam 105B | Intake parsing, report reasoning and summaries | No — core |
| Token Factory | Model API access/gateway | No — core API surface |
| Saaras | User voice input and post-call original-language transcript | No — core evidence path |
| Bulbul | Final user-language audio summary | No — core output path |
| Prism | Optional structured classification/scoring | Yes — rules engine wins |
| Dictate | Optional polished transcription | Yes |
| Mayura | Conditional conversational translation | Yes |
| Sarvam Translate | Formal written translation | Yes |
| Document AI | Quote/invoice extraction from uploaded documents | Yes |
| Content Studio | Learning/onboarding content | Yes |
| Managed Agents | Optional background research workflows | Yes — backend orchestrator remains authoritative |
| Cowork | Internal work/research surface; not presumed to be a production runtime API | Yes |

The earlier discussion called these “11 groups” while listing 12 named products because Mayura and Sarvam Translate were grouped; this master file keeps all names visible and does not force integrations without an appropriate API/entitlement.

## 10. Evidence and output package

For every connected call:
- Original provider WAV recording (dual-channel if available), stored privately.
- Original-language transcription via Saaras, with speaker labels and word/segment timestamps where the model/API response provides them.
- JSON record with vendor answers, quote fields, confidence, unknowns and per-gate results.
- DOCX transcript with speakers, timestamps and question/answer turns.
- Optional PDF comparison/report.

For the full request:
- One final MP3 summary in the user's selected language.
- One comparison of attempted vendors and match/reject reasons.
- One booking + linked commitment + follow-up timeline.

Do not present Sarvam webhook `interaction_transcript[].en_text` as the original spoken words: current API docs describe it as English text translated when the call was in another language. Retrieve the recording and transcribe separately for original-language evidence.

## 11. Privacy and compliance gates

- Encrypt exact address, house/flat number, coordinates, phone numbers and sensitive documents at application layer.
- Keep private files in non-public storage; issue short-lived authenticated downloads.
- Keep Sarvam public recording URLs off by default; configure platform data retention deliberately.
- Store purpose-specific user permission and vendor recording consent.
- The vendor call script discloses that Laxmi is automated and recording is taking place, where applicable.
- Use approved telecom number/provider, check current TRAI A2P/DND/number/calling-hour requirements with the provider and counsel.
- Map the then-effective DPDP Act/Rules provisions at launch; commencement is phased.
- Do not scrape or sign up to every marketplace indiscriminately. Use permitted APIs or sources and respect terms/access controls.
- Release is blocked until auth, RLS, webhook controls, encryption, consent, opt-out, retention and restore tests pass.

## 12. Build priority

1. P0: voice intake → requirement review → vendor discovery → one-at-a-time calling → webhook → match/stop → booking review → private recording/transcript → final audio summary.
2. P1: commitments, tasks, reminders, expenses, financial obligations and family/business workspaces.
3. P2: daily learning, Content Studio, expanded vendor providers and organisation-level workflows.

The 48-hour sprint should deliver a reliable demo vertical slice, not claim full production readiness for every feature, carrier and Indian city.

## 13. Source files and decision status

The original uploaded `knowledge_THEME-SPEC.md.md` and `knowledge_PROJECT-BRIEF.md.md` were placeholder templates. They are preserved byte-for-byte in `source-originals/`. The completed `THEME-SPEC.md` and `PROJECT-BRIEF.md` were filled using established project context and mark unconfirmed choices as `Proposed` or `TBD`.

See `docs/00_SOURCE_INPUTS_AND_DECISIONS.md` and `docs/13_ASSUMPTIONS_AND_OPEN_DECISIONS.md` before treating any proposed value as final.

## 14. Detailed documents

- Track: `docs/01_OPEN_INITIATIVE_TRACK.md`
- PRD: `docs/02_PRODUCT_REQUIREMENTS.md`
- Architecture: `docs/03_END_TO_END_ARCHITECTURE.md`
- Sequential state machine: `docs/04_SERVICE_EXECUTION_STATE_MACHINE.md`
- Vendor search and matching: `docs/05_VENDOR_DISCOVERY_AND_MATCHING.md`
- Sarvam integrations: `docs/06_SARVAM_INTEGRATION_MAP.md`
- Agent prompts: `docs/07_AGENT_PROMPTS.md`
- API contracts: `docs/08_API_CONTRACTS.md`
- Security/privacy: `docs/09_SECURITY_PRIVACY_COMPLIANCE.md`
- Deployment: `docs/10_DEPLOYMENT_OPERATIONS.md`
- Test plan: `docs/11_TEST_PLAN.md`
- Sprint plan: `docs/12_48_HOUR_BUILD_ROADMAP.md`
- Decisions still open: `docs/13_ASSUMPTIONS_AND_OPEN_DECISIONS.md`
- Demo: `docs/14_DEMO_SCRIPT.md`
- Official technical links: `docs/15_ARCHITECTURE_REFERENCE_LINKS.md`
- Screens: `docs/16_SCREEN_MAP.md`
- Events/data flows: `docs/17_EVENT_CATALOG_AND_DATA_FLOWS.md`
- Failures/recovery: `docs/18_FAILURE_MODES_AND_RECOVERY.md`
- Cost model: `docs/19_COST_MODEL_AND_USAGE_GUARDS.md`
- Service question packs: `docs/20_VENDOR_QUESTION_LIBRARY.md`
- Implementation checklist: `docs/21_IMPLEMENTATION_CHECKLIST.md`
- Architecture decisions: `docs/22_TECHNICAL_DECISIONS.md`
- Data model/ERD: `docs/23_DATA_MODEL_AND_ERD.md`
