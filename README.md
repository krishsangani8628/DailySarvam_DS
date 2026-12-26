# DailySarvam

**A voice-first everyday problem resolution and coordination platform for India — an Open Initiative.**

Ordinary people face problems that do not belong to one neat category: an AC that stops cooling, a
plumber who promised to come and did not, a quotation that changes after the work starts, a society
with no water for three days, a supplier who misses Friday, a customer who pays part of what they
owe. DailySarvam helps you **understand the problem, organise the people and information around it,
track what was promised, coordinate the next steps and move it to a verified resolution**.

> Everyday problems should not become endless follow-ups. Just speak to DailySarvam, keep
> everything connected, and move towards a real resolution.

The centre of the product is an **issue** — not a task, not an expense. Everything else (remembering
a promise, seeing what a repair really cost, learning how a process works) comes out of resolving it.

![DailySarvam screens](docs/assets/screens.svg)

## The problem it solves

Information, people, commitments, costs, responsibilities and follow-ups live in different places —
a WhatsApp message, a paper bill, a phone call, someone's memory. Nothing is written down where it
can be checked, and nobody knows who is handling the issue. DailySarvam puts the whole
problem-resolution journey in one place, in Gujarati, Hindi or English, by voice.

## How it works

1. **Open DailySarvam** → the home screen asks **"આજે કઈ સમસ્યા ઉકેલવાની છે?"**
2. **Speak** (or type) the problem in your own language.
3. **Sarvam 105B** reads it — category, urgency, who is responsible, what was promised, what it
   costs, what is still missing — and returns **strict JSON** as a *suggestion*.
4. **You check and correct** every field; nothing is saved until you press save.
5. The **issue record** is created: lifecycle stage, next step, promise, cost, documents.
6. **My Issues** shows what needs attention today, who you are waiting for and which follow-ups are due.
7. A **follow-up message is drafted** for you to copy and send — DailySarvam never claims to have
   sent it, called anyone or booked anything.
8. **You confirm the outcome.** An issue is closed only when you say so, and it can be reopened when
   the same problem comes back.

## Navigation

| Screen | File | What it is |
|---|---|---|
| Home | `dashboard.html` | What needs attention today, waiting on someone, recently resolved |
| Report a problem | `report.html` | Voice-first reporting → editable confirmation → issue |
| My issues | `issues.html` | Every open issue, follow-ups due, resolved |
| Issue detail | `issue.html` | Lifecycle, promises, costs, documents, history, next action |
| Home & services | `service.html` | The existing service flow (vendor call demo, quotes) |
| Society | `family.html` | Shared workspace for residents |
| Business | `business.html` | Shared workspace for a shop or small business |
| My records | `records.html` | Documents and confirmed resolutions, plus a JSON backup |
| More | `more.html` | Language, workspaces, install, log out |

Money (`money.html`), learning (`learn.html`) and reports (`reports.html`) remain available as
outcomes of resolving problems — they are not the product's identity.

## The universal issue engine

One flexible, versioned model serves every kind of problem (spec: `docs/ISSUE_ENGINE.md`).

- **Record** (`js/issue-engine.js`, table `issues`): id, owner, workspace, category, title,
  description, language, location, responsible party, reported date, urgency, status, next action,
  follow-up date, estimated / approved / actual cost, resolution notes, user-confirmed closure,
  reopen count, parent issue, typed `details` extension.
- **Lifecycle**: `REPORTED → UNDERSTANDING → DETAILS_REQUIRED → NEXT_ACTION_IDENTIFIED →
  RESPONSIBILITY_ASSIGNED → COMMITMENT_RECORDED → ACTION_IN_PROGRESS → FOLLOW_UP_REQUIRED →
  RESOLUTION_PROPOSED → USER_VERIFICATION → CLOSED`, plus `ON_HOLD`, `DISPUTED`,
  `ESCALATION_REQUIRED`, `REOPENED`, `CANCELLED`. Not every issue visits every stage.
- **Event history** (`issue_events`): append-only. An earlier promise or price is never rewritten —
  a later one is a new event.
- **Commitments** (`issue_commitments`): who promised what, by when, on what evidence, and what
  happens if it is not kept. `promised` + a past due date = **overdue**, never "fulfilled".
- **Costs** (`issue_costs`): `quote`, `revised_quote`, `approved`, `invoice`, `payment`, `refund` as
  separate rows, so ₹1,500 → ₹2,500 keeps both and shows a ₹1,000 difference.
- **Parties** (`issue_parties`) and **documents** (`issue_documents`) with the Document AI fields and
  whether the user confirmed them.
- **20 categories** across home, society, business and other; the AI suggests one and the user can
  correct it. A new kind of problem needs no new workflow.
- **Repeat detection**: a new report is compared with earlier closed issues and can be linked to them.

`js/issue-store.js` is the only writer: every change appends an event and then projects it onto the
issue row. `js/issue-ai.js` is the understanding layer (Sarvam 105B through the proxy, with a
rule-based fallback). `js/report.js`, `js/issues-ui.js`, `js/issue-detail.js` and `js/records.js`
are the screens.

## Sarvam products used

| Product | Model | Where in the code | What it does |
|---|---|---|---|
| Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:25`, `:334` · `js/voice.js:61` | voice → text, mic on every screen |
| Sarvam 105B — issue understanding | `sarvam-105b` | `api/sarvam-proxy.js:26`, `:265` · `js/issue-ai.js` | free speech → strict-JSON issue suggestion, follow-up drafts |
| Sarvam 105B — everyday commitments | `sarvam-105b` | `api/sarvam-proxy.js:26`, `:265` · `js/sarvam.js:37` | one sentence → structured commitments (strict JSON) |
| Sarvam 105B conversations | `sarvam-105b-conversations` | `api/sarvam-proxy.js:27`, `:379` · `js/sarvam.js:54` | Learn roleplay feedback and score |
| Bulbul — text to speech | `bulbul:v3` | `api/sarvam-proxy.js:28`, `:346` · `js/voice.js:92` | the app speaks its answers |
| Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:30`, `:362` · `js/sarvam.js:45` | text translation between languages |
| Sarvam Translate | `sarvam-translate:v1` | `api/sarvam-proxy.js:31` · `js/sarvam.js:45` | same translate action when `formal: true` (22 Indian languages) |
| EmbeddingGemma 2 | `embeddinggemma-2` | `api/sarvam-proxy.js:32`, `:392` · `js/sarvam.js:50` | memory search vectors |
| Document AI (Sarvam Vision) | `sarvam-vision-v1` | `api/sarvam-proxy.js:33`, `:453` · `js/receipt.js` | bill, quotation, receipt and complaint photos → fields |
| Dictate | `dictate-v1-2026-11-05` | `api/sarvam-proxy.js:34`, `:470` · `js/sarvam.js` | a spoken note → clean text |
| Prism (Decisions) | `sarvam-prism` | `api/sarvam-proxy.js:35`, `:485` · `js/sarvam.js` | structured decision questions only |

All actions (`stt`, `extract`, `tts`, `translate`, `feedback`, `draft`, `embed`, `doc_extract`,
`dictate`, `decisions`, `issue_extract`, `issue_followup`) go through `api/sarvam-proxy.js`
(Supabase JWT check → body size limit → 50 calls per user per day → masked errors). The API key
never reaches the browser.

**Sarvam does not act for you.** It understands, drafts and explains. It does not call vendors, book
services, send messages, read bank data or pay anyone. Those actions stay with the user and any
external service the user authorises — see `docs/ISSUE_ENGINE.md` §Authorised external actions.

## Languages

**10 Indian languages + English, end to end** (UI text, voice input and voice output):

| Language | File | Voice code |
|---|---|---|
| Gujarati (default) | `i18n/gu.json` | `gu-IN` |
| Hindi | `i18n/hi.json` | `hi-IN` |
| Bengali | `i18n/bn.json` | `bn-IN` |
| Tamil | `i18n/ta.json` | `ta-IN` |
| Telugu | `i18n/te.json` | `te-IN` |
| Marathi | `i18n/mr.json` | `mr-IN` |
| Kannada | `i18n/kn.json` | `kn-IN` |
| Malayalam | `i18n/ml.json` | `ml-IN` |
| Punjabi | `i18n/pa.json` | `pa-IN` |
| Odia | `i18n/or.json` | `od-IN` |
| English | `i18n/en.json` | `en-IN` |

- Language list, names and voice codes: `js/config.js` (`LANGS`, `LANG_NAMES`, `LANG_BCP`).
- The chosen code is sent to Saaras (speech to text) and Bulbul (text to speech) in `js/voice.js`.
- Every language file has the same 460 keys; `tests/i18n.test.js` fails if a language misses a key,
  a placeholder or a voice code. The Gujarati and English strings are written by hand; the other
  nine were machine-translated with Sarvam Translate and should be reviewed by a native speaker
  before a public launch.

## What you can also do

- **Remembering and acting** — the same issue engine keeps follow-ups attached to the problem.
- **Money** — daily spending, categories, budget, money to receive and to pay, a reminder message.
- **Share** — one workspace for family/society, business or an organisation: members, assignment.
- **Learn** — a 5-minute speaking practice every day, with feedback and a score.
- **Services** — speak a problem; a demo vendor flow with quotes and a booking gate.

## End-to-end flow

1. 🎤 on any screen → `js/voice.js` records → `api/sarvam-proxy.js` (Saaras) → text
2. `js/issue-ai.js` (Sarvam 105B `issue_extract`, or the local rules when the AI is unavailable)
   → editable confirmation → you confirm → `js/issue-store.js` → Supabase (RLS)
3. `issues.html` / `issue.html` / `records.html` read `issues`, `issue_events`, `issue_commitments`,
   `issue_costs`, `issue_parties`, `issue_documents`
4. Dashboard, Money and Workspace read `commitments`; Learn reads `learning_sessions`; Services
   reads `service_requests`, `vendors`, `vendor_quotes`, `call_attempts` and `bookings`

## How to use

1. Open `index.html` → log in with the code sent to your email.
2. Tap the big 🎤 → speak or type your problem → check and correct what was understood → save.
3. **My issues** → what needs attention today, who you are waiting for, follow-ups due.
4. Open an issue → add a promise, an amount, a bill photo; draft a follow-up; propose a resolution;
   confirm the closure yourself.
5. **My records** → every document and confirmed outcome, and a JSON backup.

Try these (say them in Gujarati):

- "AC ઠંડું નથી કરતું. ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું. પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે."
  → an appliance issue, two separate quotations, a ₹1,000 difference, one promise due tomorrow 9 am
- "પ્લમ્બરે ગઈકાલે આવવાનું કહ્યું હતું પણ આવ્યો નહીં." → an overdue promise, issue still open
- "ગ્રાહક પાસે ₹12,000 બાકી છે, આજે ₹4,000 આપ્યા." → ₹8,000 outstanding

## Try it

**Live demo:** <https://krishsangani8628.github.io/DailySarvam_DS/> — opens in demo mode (no Supabase
is configured there, so data stays in your browser and the issue understanding uses the local rules
instead of Sarvam 105B). Add `?demo=1` to any page to load four sample issues.

That address goes live the moment GitHub Pages is switched on for this repository (it is off by
default, and only the repository owner can switch it on):

1. Repository → **Settings → Pages**
2. **Source: Deploy from a branch** → Branch: **main** → folder **/ (root)** → Save
3. Wait about a minute, then open the address above.

(Or choose **Source: GitHub Actions** and run the *Deploy to GitHub Pages* workflow from the
Actions tab — `.github/workflows/pages.yml` is already in the repo.)

## Download

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
python3 -m http.server 8080        # then open http://localhost:8080/index.html
```

No build step, nothing to install. Without any setup the app runs in demo mode (data stays on
that device only).

## Setup (once)

1. Create a new **Supabase** project → run all eight migrations in the SQL Editor, in order:
   `0001_init.sql`, `0002_service_engine.sql`, `0003_memory.sql`, `0004_reminders.sql`,
   `0005_quota_guard.sql`, `0006_engine_tenant_guard.sql`, `0007_reminder_guards.sql`,
   `0008_issue_engine.sql`.
2. Copy **Project URL** and **anon key** from Supabase → Project Settings → API into `js/config.js`.
3. Import this GitHub repo into **Vercel** (Framework: *Other*, build command empty) and add these
   names under Environment Variables:
   - `SARVAM_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
4. Keep Email (OTP) on in Supabase → Authentication, and set the Site URL to your Vercel domain.

`.env.example` lists the variable names only — never commit the values. The same code also runs
on any static host with a self-hosted Supabase. Deployment detail: `docs/DEPLOYMENT.md`.

## Tests

```bash
npm run check     # node --check on every js file
npm test          # node --test tests/  — 394 existing tests + tests/issue-engine.test.js
```

`tests/issue-engine.test.js` runs the twelve product scenarios from the brief (voice report,
quotation change, missed plumber, society water complaint, supplier delay, partial payment, bill
extraction, returning to an old issue, user-confirmed closure, a repeat issue, workspace isolation,
Sarvam unavailable) plus the lifecycle, event and RLS rules. What is built, partial, demo or still
missing: `docs/IMPLEMENTATION_AUDIT.md`.

## Documents

| File | What it is |
|---|---|
| `architecture.md` | the whole system on one page: layers, modules, data model, flows, security |
| `docs/ISSUE_ENGINE.md` | the universal issue engine in detail |
| `docs/DEPLOYMENT.md` | Supabase, Vercel, local run, checks, screenshots |
| `docs/IMPLEMENTATION_AUDIT.md` | Working · Partial · Demo · Missing |
| `commit.md` | the commit log |
| `changes.md` | the line-by-line change log |
| `audit.md` | the earlier baseline audit |

## License

DailySarvam Public Fork & Attribution Licence v1.0 — see `LICENSE` and `COPYRIGHT.md`.


---

## Copyright and Ownership

**DailySarvam — Original Project by Krish Sangani**

Copyright © 2026 Krish Sangani. All rights reserved, subject to the project licence.

Original Repository:  
[https://github.com/krishsangani8628/DailySarvam_DS](https://github.com/krishsangani8628/DailySarvam_DS)

### Project Ownership

DailySarvam is an independently developed project. Original code, implementations, documentation and other original materials created by Krish Sangani remain protected by applicable copyright laws.

### Licence

This project uses the DailySarvam Public Fork & Attribution Licence v1.0.

Public forking and modification are permitted only subject to the terms in the LICENSE file.

### Attribution

Derivative projects and authorised commercial deployments must preserve the original project attribution and source repository reference as required by the licence.

### Third-Party Components

Third-party libraries, tools, APIs, models and other external components retain their respective licences and ownership rights.

### No Endorsement

Use of DailySarvam does not imply any partnership, sponsorship or endorsement by Krish Sangani.
