# DailySarvam — architecture

DailySarvam is an **Open Initiative**: a voice-first everyday problem resolution and coordination
platform for India. A person speaks a problem in Gujarati, Hindi or English; the app understands it,
keeps the people, promises, costs and documents together, and moves the issue to a resolution the
person confirms themselves.

This file is the map of the whole system. The issue engine in detail is in
[`docs/ISSUE_ENGINE.md`](docs/ISSUE_ENGINE.md); what is built and what is not is in
[`docs/IMPLEMENTATION_AUDIT.md`](docs/IMPLEMENTATION_AUDIT.md).

---

## 1. Shape of the system

```
            ┌───────────────────────────────────────────────────────────┐
            │  Browser — static PWA (vanilla HTML + ES modules)         │
            │  index → dashboard / report / issues / issue / records    │
            │          money / family / business / organisation /       │
            │          service / learn / more / reports                 │
            │                                                           │
            │  js/issue-engine.js   pure issue logic (no I/O)           │
            │  js/issue-store.js    the only writer to the issue tables │
            │  js/issue-ai.js       understanding + follow-up drafts    │
            │  js/voice.js          mic → text, text → speech           │
            └───────────────┬───────────────────────────┬───────────────┘
                            │ Supabase JS client        │ POST /api/sarvam-proxy
                            │ (user JWT, RLS enforced)  │ (user JWT, quota charged)
                            ▼                           ▼
            ┌───────────────────────────┐   ┌──────────────────────────────┐
            │ Supabase                  │   │ Vercel serverless function   │
            │  Auth (email OTP)         │   │ api/sarvam-proxy.js          │
            │  Postgres + RLS           │◄──│  verify JWT → quota RPC →    │
            │  migrations 0001 … 0008   │   │  Sarvam call → masked error  │
            └───────────────────────────┘   └──────────────┬───────────────┘
                                                           ▼
                                            api.sarvam.ai (Saaras, 105B, Bulbul,
                                            Mayura, Translate, EmbeddingGemma,
                                            Vision/Document AI, Dictate, Prism)
```

Three pieces, no build step, no bundler, no npm runtime dependencies:

| Piece | What it is | Where |
|---|---|---|
| Static app | HTML pages + ES modules + 3 CSS files, installable PWA with a service worker | repo root, `js/`, `css/`, `i18n/` |
| Serverless proxy | One Node 20 function; the only place `SARVAM_API_KEY` exists | `api/sarvam-proxy.js` |
| Data + auth | Supabase Postgres with row-level security, email OTP | `supabase/migrations/` |

Without Supabase configured the app runs in **demo mode**: the same `db` facade is backed by
`localStorage`, so every screen and every test path works with no backend.

---

## 2. Frontend modules

### Shell

| File | Responsibility |
|---|---|
| `js/app.js` | boot, workspace + language shell, header/bottom navigation, the home dashboard, the money page, the voice sheet and the confirmation sheet for quick commitments |
| `js/config.js` | public config (`SUPABASE_URL`, anon key), 11 languages, BCP-47 voice codes |
| `js/i18n.js` | loads `i18n/<lang>.json`, `t(key, vars)`, `applyI18n()` |
| `js/locale.js` | locale-aware dates and numbers |
| `js/voice.js` | MediaRecorder → proxy STT (Saaras) → browser SpeechRecognition fallback; Bulbul TTS with `speechSynthesis` fallback |
| `js/sarvam.js` | the browser's only Sarvam client — every call goes through the proxy |
| `js/supabase.js` | the `db` facade: Supabase when configured, `localStorage` otherwise; offline write queue |
| `service-worker.js` | cached shell (v10), network-first `/api/`, cache-first static assets |

### The issue engine (the product's centre)

| File | Responsibility |
|---|---|
| `js/issue-engine.js` | **pure**: categories, 16-state lifecycle and `canTransition`, `applyEvent` projection, `costSummary` (quote → revised quote delta, outstanding), `commitmentState` (overdue ≠ fulfilled), `findRepeatCandidates`, `attentionToday`, `progress`, `draftFollowupLocal`, row mapping |
| `js/issue-store.js` | **the only writer**: `create`, `addCommitment`, `settleCommitment`, `addCost`, `updateDetails`, `setStatus`, `proposeResolution`, `confirmClosure`, `reopen`, `linkRepeat`, `addDocument`. Every write appends an event, then updates the issue row |
| `js/issue-ai.js` | understanding: proxy `issue_extract` (Sarvam 105B) with strict-JSON validation, plus a rule-based `localIssueExtraction` fallback; `draftFollowup` with a local template fallback |
| `js/report.js` | "Tell us your problem": mic or text → editable confirmation sheet → save |
| `js/issues-ui.js` | My issues: needs attention today, waiting for someone, follow-ups due, open, recently resolved |
| `js/issue-detail.js` | One issue: next step, promises (kept / not kept / draft follow-up), costs, documents (Document AI + confirmation), history, propose → user-confirm → reopen |
| `js/records.js` | My records: documents, resolved issues, JSON backup |
| `js/demo-seed.js` | `?demo=1` writes four sample issues to this device only |

### The rest of the app (secondary outcomes)

| File | Responsibility |
|---|---|
| `js/commitments.js` | one sentence → structured commitments (task / expense / payment), local extraction rules |
| `js/expenses.js` | spending, categories, budget, receivables/payables, Indian number parsing |
| `js/reminders.js`, `js/notify.js`, `js/recurrence.js` | reminders, browser notifications, repeating commitments |
| `js/memory.js` | user memory facts + EmbeddingGemma 2 vectors for semantic search |
| `js/search.js` | cross-feature search |
| `js/workspace.js` | shared workspaces: members, join by code, assignment, weekly account |
| `js/learning.js` + `learn-content/lessons.json` | daily 5-minute speaking practice with feedback and a score |
| `js/service.js`, `js/service-engine.js` | the service flow: request → candidates → one call at a time → quotes → booking only after the address is released; the vendor flow is a **demo** and is marked `is_test` |
| `js/receipt.js` | pure logic: Document AI response → receipt fields → expense |
| `js/reports.js`, `js/reports-ui.js`, `js/insights.js`, `js/export.js` | reports, insights, export/backup |

### Pages

| Page | Data page | Script |
|---|---|---|
| `index.html` | landing / login | `initLanding` |
| `dashboard.html` | home | `renderDashboard` |
| `report.html` | report a problem | `renderReport` |
| `issues.html` | my issues | `renderIssues` |
| `issue.html` | one issue | `renderIssueDetail` |
| `records.html` | my records | `renderRecords` |
| `money.html`, `family.html`, `business.html`, `organisation.html` | money / shared workspaces | `renderMoney`, `renderWorkspace` |
| `service.html`, `learn.html`, `more.html`, `reports.html` | services, learning, settings, reports | their modules |

Navigation (`js/app.js`): bottom bar **Home · My issues · 🎤 Report · Home & services · More**;
header map adds Society, Business and My records. Money, Learn and Reports stay reachable as
outcomes of resolving problems, not as the product's identity.

---

## 3. Data model

Nine migrations, all additive, each with rollback notes in its header.

| Migration | Adds |
|---|---|
| `0001_init.sql` | `profiles`, `workspaces`, `workspace_members`, `commitments`, `learning_sessions`, `api_usage`, `is_member()`, signup trigger, `join_workspace()` |
| `0002_service_engine.sql` | `service_requests`, `vendors`, `service_request_candidates`, `call_attempts`, `vendor_quotes`, `bookings` |
| `0003_memory.sql` | `memory_items` (+ embeddings) |
| `0004_reminders.sql` | `reminders` |
| `0005_quota_guard.sql` | closes the quota write hole: `consume_api_call()` SECURITY DEFINER |
| `0006_engine_tenant_guard.sql` | tenant guards on the service engine |
| `0007_reminder_guards.sql` | reminder guards |
| `0008_issue_engine.sql` | **the issue engine**: `issues`, `issue_events`, `issue_commitments`, `issue_costs`, `issue_parties`, `issue_documents` |

The issue tables, in one line each:

- **`issues`** — one row per problem: workspace, category, title, description, language, location,
  reported date, urgency, lifecycle `status`, responsible party, next action + due, follow-up date,
  estimated / approved / actual cost, resolution notes, `closure_confirmed_at`, `reopened_count`,
  `parent_issue_id`, `details` (jsonb extension). A check constraint refuses `CLOSED` without
  `closure_confirmed_at`.
- **`issue_events`** — append-only history; no update or delete policy, plus a `before update or
  delete` trigger that raises `ISSUE_EVENTS_IMMUTABLE`.
- **`issue_commitments`** — who promised what, by when, evidence, fallback plan, status.
- **`issue_costs`** — `quote` / `revised_quote` / `approved` / `invoice` / `payment` / `refund` as
  separate rows, so a price change is history rather than an overwrite.
- **`issue_parties`** — the people and organisations involved.
- **`issue_documents`** — document kind, file name/type/size, `extracted` fields, confidence,
  `confirmed` + `confirmed_by`.

### Security model

- RLS on **every** table. The issue tables use `public.is_member(workspace_id)` on
  select/insert/update/delete — the same gate as `commitments` in `0001`.
- `api_usage` is writable only through the `consume_api_call(int)` RPC (migration 0005), so a signed-in
  user cannot reset their own daily quota through PostgREST.
- The browser never holds `SARVAM_API_KEY` and never calls `api.sarvam.ai`; every Sarvam call goes
  through the proxy, which verifies the Supabase JWT, charges the user's quota, clamps input sizes
  and returns masked errors (`SARVAM_AUTH_FAILED`, `SARVAM_QUOTA_EXCEEDED`, …).
- Personal, society and business workspaces are separate `workspaces` rows; an issue belongs to
  exactly one.

---

## 4. Flows

### 4.1 Report a problem (voice-first)

```
report.html
  🎤 record → js/voice.js → POST /api/sarvam-proxy {action: stt} → Saaras v4 → transcript
         (fallback: browser SpeechRecognition → else type in the text box)
  → js/issue-ai.js extractIssue(text, lang)
        → proxy {action: issue_extract} → Sarvam 105B → strict JSON (validated twice:
          parseIssueJson on the server, parseIssueExtraction in the browser)
        → or localIssueExtraction(text) when the AI is unavailable (UI says so)
  → editable confirmation sheet: title, category, urgency, location, responsible party,
    next step, follow-up date, amounts (quote / revised quote), promises
  → Save → js/issue-store.js create()
        → insert issues (status REPORTED)
        → event created → event understood → costs, commitments, parties (+ their events)
        → status DETAILS_REQUIRED when something is still missing, else NEXT_ACTION_IDENTIFIED
  → issue.html?id=…
```

Nothing is saved before the user presses save, and the model output is a suggestion the user can
edit field by field.

### 4.2 Lifecycle

```
REPORTED → UNDERSTANDING → DETAILS_REQUIRED → NEXT_ACTION_IDENTIFIED →
RESPONSIBILITY_ASSIGNED → COMMITMENT_RECORDED → ACTION_IN_PROGRESS →
FOLLOW_UP_REQUIRED → RESOLUTION_PROPOSED → USER_VERIFICATION → CLOSED
```

Side states: `ON_HOLD`, `DISPUTED`, `ESCALATION_REQUIRED`, `REOPENED`, `CANCELLED`.
`CLOSED` is reachable only from `USER_VERIFICATION` (or `RESOLUTION_PROPOSED`) and only through
`confirmClosure()` — enforced in the store, in `canTransition()` and by the database check.

### 4.3 Promises, costs, documents

- A promise is settled as kept or not kept; a broken promise moves the issue to `FOLLOW_UP_REQUIRED`
  and never closes it. `promised` + past due date = **overdue** (computed, never stored as "done").
- `costSummary()` derives first quote, latest quote, `quoteDelta`, approved, invoiced, paid and
  outstanding from the rows; the issue's cost columns are a projection of them.
- A bill or quotation photo → proxy `doc_extract` (Sarvam Vision) → fields shown for correction →
  saved with `confirmed: true`; the amount can become a cost row in the same step. The file stays on
  the device.

### 4.4 Follow-up draft

`issue_followup` (Sarvam 105B, polite or firm, in the user's language) with a local template
fallback → shown with a **copy** button and an explicit "this message has not been sent" line.
There is no send path, no booking path and no call path in the code.

---

## 5. Sarvam integration

Every model call is one action on the proxy; the key lives only in the Vercel environment.

| Action | Model | Used by |
|---|---|---|
| `stt` | `saaras:v4` | voice input on every screen |
| `extract` | `sarvam-105b` | one sentence → quick commitments (task / expense / payment) |
| `issue_extract` | `sarvam-105b` | problem understanding → strict-JSON issue suggestion |
| `issue_followup` | `sarvam-105b` | follow-up message draft |
| `draft` | `sarvam-105b` | payment follow-up message |
| `feedback` | `sarvam-105b-conversations` | Learn roleplay feedback + score |
| `tts` | `bulbul:v3` | the app speaks its answers |
| `translate` | `mayura:v1` / `sarvam-translate:v1` | text translation (formal mode uses Sarvam Translate) |
| `embed` | `embeddinggemma-2` | memory search vectors |
| `doc_extract` | `sarvam-vision-v1` | bill / quotation / receipt photo → fields |
| `dictate` | `dictate-v1-2026-11-05` | spoken note → text |
| `decisions` | `sarvam-prism` | structured decision questions only |

Proxy contract: `Authorization: Bearer <supabase JWT>` → verify user → atomic quota charge
(`consume_api_call`, 50/day) → body size and text limits → Sarvam call → masked error. The proxy
never logs the body, the transcript or the text.

**What Sarvam does not do:** contact vendors, book services, make calls, send messages, read bank
data or move money. Those stay with the user and any external service they authorise.

---

## 6. Languages

11 UI languages — Gujarati (default), Hindi, Bengali, Tamil, Telugu, Marathi, Kannada, Malayalam,
Punjabi, Odia, English. Each has `i18n/<code>.json` (460 keys, checked for parity and placeholder
equality by `tests/i18n.test.js`), a name and a BCP-47 voice code in `js/config.js`
(Odia is `od-IN` for Sarvam).

Gujarati and English strings are hand-written; the other nine language files were produced with
Sarvam Translate and still need a native-speaker review before a public launch.

---

## 7. Offline, PWA, demo mode

- `service-worker.js` precaches the whole shell (v10), serves pages cache-first, `/api/` network-first.
- Writes that fail while offline go into a local queue (`js/supabase.js`) and flush when the app is
  back online.
- Demo mode (`localStorage`) is a full mirror of the `db` facade, so the app and its tests run with
  no backend. `?demo=1` seeds four sample issues on that device.

---

## 8. Tests and tooling

| Command | What it does |
|---|---|
| `npm run check` | `node --check` on every `.js` file |
| `npm test` | `node --test tests/` — 415 tests |
| `node tools/browser-check.mjs` | headless-Chromium run of the whole issue flow (needs `puppeteer-core` and a local server) |

Test files of note: `tests/issue-engine.test.js` (the twelve product scenarios + lifecycle, event,
migration and privacy rules), `tests/security.test.js`, `tests/i18n.test.js`,
`tests/content.test.js` (README ↔ code sync, service-worker shell, page landmarks).

Documentation: `README.md`, `architecture.md` (this file), `docs/ISSUE_ENGINE.md`,
`docs/DEPLOYMENT.md`, `docs/IMPLEMENTATION_AUDIT.md`, `commit.md` (commit log), `changes.md`
(line-by-line change log), `audit.md` (baseline audit).

---

## 9. Deployment

Static files on Vercel + one serverless function + Supabase. Steps, environment variables and
screenshots: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). Migrations run in order 0001 → 0008.

---

## 10. Known limits

- No outbound messaging, booking or payment integration (by design; drafts only).
- Document extraction handles images; the Document AI response we handle carries no confidence score.
- Repeat detection is lexical, not embedding-based.
- Workspace membership is the only permission level; there is no per-issue permission model.
- Event payloads are validated by table constraints, not by a server-side schema.
- The service/vendor flow is a demo and is marked `is_test`.
