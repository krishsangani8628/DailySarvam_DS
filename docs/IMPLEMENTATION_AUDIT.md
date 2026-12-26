# DailySarvam — Open Initiative implementation audit

| Field | Value |
| --- | --- |
| Repository | `krishsangani8628/DailySarvam_DS` |
| Date | 26 Dec 2026 (IST) |
| Baseline | commit `43e4a40` (394 tests passing) |
| Result | 415 tests passing, 0 failing · browser flow verified in headless Chromium |
| Statuses used | **Working** · **Partial** · **Demo** · **Missing** |

This file covers the repositioning work (the Open Initiative issue engine). The earlier baseline
audit of the task/expense/learn app stays in `audit.md`.

---

## 1. Product positioning

| Item | Status | Evidence |
|---|---|---|
| DailySarvam is an Open Initiative: a voice-first everyday problem resolution platform | Working | `README.md`, `docs/ISSUE_ENGINE.md`, home hero on `dashboard.html` |
| The central unit is an issue, not a task or expense | Working | `issues` table, `js/issue-engine.js`, `issues.html` |
| Not presented as a combination of hackathon tracks | Working | navigation rebuilt: Home · My issues · 🎤 Report · Home & services · More; Money/Learn moved out of the primary nav |
| Stop Procrastinating / Save More Money / Learn a New Skill are no longer main sections | Working | `NAV` + `SIDE_NAV` in `js/app.js`; the pages still exist and stay reachable |
| Outcomes (remembering, saving, learning) are secondary and contextual | Working | dashboard keeps the existing commitment/money cards below the issue card |
| Useful for people who have never used an AI assistant | Working | one big microphone, one screen, plain-language confirmation sheet |

## 2. The universal issue engine

| Item | Status | Evidence |
|---|---|---|
| Universal issue record with all required fields | Working | `issues` table + `normalizeIssue()` |
| Typed extension for specialised fields | Working | `issues.details` jsonb |
| 20 issue categories, user-correctable, `other` always available | Working | `CATEGORIES` in `js/issue-engine.js`, category select in the confirmation sheet |
| Full lifecycle (16 states) with enforced transitions | Working | `canTransition()`, `applyEvent()`, tests |
| Issue is not closed until the user confirms | Working | `confirmClosure()` only path; DB check constraint; TEST 9 |
| Reopen + linked repeat issue | Working | `reopen()`, `linkRepeat()`, `findRepeatCandidates()`; TEST 10 |
| Immutable event history | Working | `issue_events` has no update/delete policy + immutability trigger; store only appends |
| Commitment tracking (who / what / when / evidence / fallback) | Working | `issue_commitments`, `commitmentState()`; TEST 3, 5 |
| Cost tracking (quote, revised quote, approved, invoice, payment, refund) | Working | `issue_costs`, `costSummary()`, `quoteDelta`; TEST 2, 6 |
| Related people and organisations | Working | `issue_parties` |
| Documents and photos with extraction + user confirmation | Partial | `issue_documents` + `doc_extract` for images; non-image files are recorded without extraction, and the Document AI response we handle carries no confidence score (a fixed 0.6 is stored) |
| Attention lists (today / waiting / follow-ups due / recently resolved) | Working | `attentionToday()`, `issues.html`, home card |
| Repeat detection | Partial | lexical (token overlap + category + party), not embedding-based |
| Browser notification for an issue follow-up | Missing | issue follow-ups are shown on the home screen; the existing `js/notify.js` is wired to `reminders`, not to issues |

## 3. Screens

| Screen | Status | Notes |
|---|---|---|
| Report a problem (`report.html`) — voice + text, clarification prompts, editable confirmation | Working | browser-verified end to end |
| My issues (`issues.html`) | Working | attention, waiting, follow-ups due, open, resolved |
| Issue detail (`issue.html`) | Working | next step, promises, costs, documents, history, actions |
| My records (`records.html`) | Working | documents, resolved issues, JSON backup |
| Home (`dashboard.html`) repositioned | Working | issue card first, existing commitment card below |
| Society / Business / Organisation workspaces | Working (pre-existing) | unchanged; reachable from the header |
| Home & services (`service.html`) | Demo (pre-existing) | vendor call flow is simulated and marked `is_test` |
| Money / Learn / Reports | Working (pre-existing) | secondary, out of the primary nav |

## 4. Sarvam integration

| Capability | Status | Where |
|---|---|---|
| Saaras v4 speech to text | Working | `api/sarvam-proxy.js:334`, `js/voice.js` |
| Sarvam 105B issue understanding → strict JSON | Working | `issue_extract` action, `buildIssueMessages`, `parseIssueJson`, `js/issue-ai.js` |
| Sarvam 105B follow-up draft (polite / firm) | Working | `issue_followup` action |
| Bulbul v3 text to speech | Working (pre-existing) | `tts` action |
| Mayura / Sarvam Translate | Working (pre-existing) | `translate` action; also used to seed the 9 translated language files |
| Document AI (Sarvam Vision) extraction | Partial | `doc_extract` wired to the issue page; only image inputs; no confidence from the API response |
| EmbeddingGemma 2 | Working (pre-existing) | memory search; not yet used for issue similarity |
| Dictate | Working (pre-existing) | `dictate` action |
| Prism | Working (pre-existing) | `decisions` action |
| Managed Agents | Missing | not used; the backend owns authorisation and records |
| Honest failure handling (no fabricated success) | Working | local rule fallback + explicit "AI unavailable" chip; TEST 12 |

## 5. Multilingual

| Item | Status |
|---|---|
| Gujarati, Hindi, English — UI, voice input, voice output | Working (pre-existing) |
| 11 language files carry the same 452 keys | Working — `tests/i18n.test.js` |
| New issue-engine strings in Gujarati | Working — hand-written |
| New strings in Hindi + 8 other languages | Partial — machine-translated with Sarvam Translate; needs a native-speaker review before launch |
| Code-mixed speech, spoken amounts, relative dates | Working — `detectDue`, `parseAmounts`, prompt rules |

## 6. Data, security, tests

| Item | Status |
|---|---|
| Migration `0008_issue_engine.sql` (6 tables, RLS, triggers, check constraint, rollback notes) | Working |
| RLS: member-only on every issue table; events append-only | Working — asserted by tests |
| Workspace isolation (personal / society / business) | Working — TEST 11 |
| No secret in the repo; browser never calls Sarvam directly | Working — existing security tests still pass |
| 12 product scenarios as automated tests | Working — `tests/issue-engine.test.js` |
| Browser-level test of the full flow | Working — `tools/browser-check.mjs` (needs `puppeteer-core`, not a runtime dependency) |
| Screenshots of the working screens | Working — `docs/assets/screenshots/` |
| Service worker shell updated (v10) | Working |
| Deployment documentation | Working — `docs/DEPLOYMENT.md` |
| Server-side validation of event payloads | Missing — only table constraints |
| Per-issue permissions inside a workspace | Missing — any member of the workspace can open any issue in it |
| Real outbound messaging (WhatsApp / SMS / email), booking, payments | Missing by design — drafts + copy + manual status, see `docs/ISSUE_ENGINE.md` §9 |

## 7. What was deliberately left out

- No fake booking, fake phone call or fake "message sent" state. A follow-up is a draft with a copy
  button and a line saying it has not been sent.
- No invented vendor directory or "verified provider" claims.
- No fabricated financial transactions: only amounts the user typed or confirmed after extraction.
- No claim that every Indian dialect is understood — the 11 supported languages are what the
  product claims.

## 8. How to verify

```bash
npm run check
npm test                       # 415 pass
python3 -m http.server 8123    # then open /dashboard.html?demo=1
node tools/browser-check.mjs   # after: npm install puppeteer-core --no-save
```
