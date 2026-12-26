# Reports page — build spec (DailySarvam)
Scope: `reports.html`, `js/reports.js`, `js/app.js`, `js/supabase.js`, `js/workspace.js`, `service-worker.js`, `i18n/*.json`, `tests/reports.test.js`. Locked stack only — no new table, migration, dependency or paid service; the page is read-only.
## 1. Purpose
One read-only screen answering "how did my week / month go?" for the current workspace: what got done vs still pending, what is overdue, where money went against budget, which payments are due, what vendor calling and quotes produced, and whether learning is improving. Period toggle: **weekly** = last 7 days ending now; **monthly** = 1st of the current calendar month to now. Every number is derived from existing rows; nothing is written.
## 2. What the report shows (7 cards, scoped to the period unless noted)
- **Tasks done vs pending** — `commitments` kind `task` (+ `practice`): done = status `done`/`verified`, pending = the rest, plus done %.
- **Overdue** — non-done commitments with `due_at` < now (reuses `isOverdue`), count + top 5 by `due_at` with days late.
- **Spending by category** — sum of `amount` for kind `expense` grouped by `category`, largest first, bar + ₹.
- **Budget status** — `budgetStatus(monthlyTotal(expenses), getBudget())`: spent / budget / pct / remaining / over. Budget is `localStorage ds_budget_<wsId>` (js/app.js), not a table.
- **Payments due** — `pendingPayments()`: kind `payment`, status not `done`/`verified`; total, split payable vs receivable via `paymentDirection()`.
- **Vendor calls & quotes** — `call_attempts` in period by status (COMPLETED / NO_ANSWER / BUSY / FAILED), quote count, average and lowest `total_inr`, bookings count.
- **Learning score trend** — average `score` per day from `learning_sessions` in period (sparkline) + delta vs the previous equal-length period. Each card has an empty state ("—" / `reports_empty`); all money via `formatINR`.
## 3. Exact queries (PostgREST via the `db` facade in js/supabase.js; RLS already scopes workspace / own user)
No new SQL. One query per table per page load; period filtering happens in JS:
- `commitments` — existing `db.listCommitments(wsId)`: `.from('commitments').select('id,kind,title,amount,category,counterparty,due_at,status,meta,created_at').eq('workspace_id', wsId)`.
- `learning_sessions` — existing `db.listSessions(userId)`: `.select('score,lesson_id,created_at').eq('user_id', userId).order('created_at',{ascending:false})`; its `.limit(30)` must become a `limit(200)` parameter for reports.
- `call_attempts` — existing `db.service.listAttempts(wsId)`: `.select('id,request_id,vendor_id,status,started_at,duration_sec,outcome').eq('workspace_id', wsId).gte('started_at', sinceIso)`.
- `vendor_quotes` — **new** `db.service.listQuotesByWorkspace(wsId)`: `.from('vendor_quotes').select('id,request_id,vendor_id,total_inr,created_at').eq('workspace_id', wsId).gte('created_at', sinceIso)` (existing `listQuotes` is per `request_id` only, so it cannot serve a workspace report).
- `bookings` — existing `db.listBookings(wsId)`: `.select('id,status,agreed_total_inr,scheduled_at,created_at').eq('workspace_id', wsId)`; `service_requests` — existing `db.service.listRequests(wsId)`: `.select('id,service_type,status,created_at')`, used only to label vendor activity. Local (demo) mode must carry the same fields in the localStorage seed so the page renders with Supabase unconfigured.
## 4. New pure functions — js/reports.js (no DOM, no deps; import from expenses.js / commitments.js). `buildReport` is the entry the page calls; `renderReports` (async, DOM) lives in the same file and is wired in reports.html.
```js
export const PERIODS = ['weekly', 'monthly'];
export function periodRange(period, now = new Date())            // { start, end, label }; weekly = now-7d..now, monthly = 1st of month..now
export function inPeriod(row, range, field = 'created_at')       // boolean
export function taskSummary(commitments, range)                  // { done, pending, total, donePct }
export function overdueList(commitments, now, limit = 5)         // [{ id, title, due_at, daysLate }]  (uses isOverdue)
export function spendByCategory(commitments, range)              // [{ category, total }] desc  (uses sumByCategory)
export function budgetCard(commitments, range, budget)           // budgetStatus() shape + { periodSpent }
export function paymentsDue(commitments)                         // { total, payable, receivable, count }  (uses pendingPayments, paymentDirection)
export function vendorActivity(attempts, quotes, bookings, range) // { calls, byStatus, quotes, avgQuote, minQuote, bookings }
export function learningTrend(sessions, range, now)              // { points:[{date,avg}], avg, delta }  (delta vs previous period, null if none)
export function buildReport({ commitments, sessions, attempts, quotes, bookings, budget, period, now = new Date() }) // { period, range, tasks, overdue, spend, budget, payments, vendors, learning }
export function reportToText(report)                             // plain-text copy for WhatsApp / share
```
## 5. reports.html and the bottom nav
- `reports.html` clones the `money.html` shell: same head and CSS links, `<body data-page="reports">`, `#offline-banner`, `#app-header`, `<main id="main" class="page" tabindex="-1">`, `<nav id="app-nav">`, then `<script type="module">import { boot } from './js/app.js'; import { renderReports } from './js/reports.js'; boot().then(renderReports);</script>`.
- Bottom nav is already full: home, money, **mic**, workspace, learn, more (js/app.js `NAV`). Do **not** add a sixth item. Reports is reached as a row in the `more.html` hub (`renderMore` in js/workspace.js → `<a class="btn" href="reports.html">${t('nav_reports')}</a>`) and as a link in the header `.side-nav` in `renderShell`/`navLinks()`, exactly like `service.html`. `data-page="reports"` plus that `data-nav="reports"` link gives `aria-current="page"` for free; call `onRerender` and `applyI18n` like other pages, and add `/reports.html` to the PRECACHE list in service-worker.js.
## 6. i18n keys (add to all 11 i18n files; Gujarati values below; placeholders must match across languages)
| key | gu | key | gu | key | gu | key | gu |
|---|---|---|---|---|---|---|---|
| nav_reports | રિપોર્ટ | reports_title | રિપોર્ટ | reports_weekly | આ અઠવાડિયું | reports_monthly | આ મહિનો |
| reports_period | સમયગાળો | reports_tasks | કામ: થયું vs બાકી | reports_done_pct | {pct}% પૂરું | reports_overdue | મુદત વીતી ગઈ |
| reports_overdue_days | {days} દિવસ મોડું | reports_spend_cat | ખર્ચ (વિભાગ પ્રમાણે) | reports_budget | બજેટ સ્થિતિ | reports_payments_due | ચૂકવવાના બાકી |
| reports_payable | આપવાના | reports_receivable | લેવાના | reports_vendor_calls | વેન્ડર કૉલ | reports_quotes | ક્વોટ |
| reports_quote_avg | સરેરાશ ક્વોટ | reports_bookings | બુકિંગ | reports_learning | શીખવાનો સ્કોર | reports_learning_delta | ગયા સમયથી {delta} |
| reports_empty | આ સમયગાળામાં કોઈ માહિતી નથી | reports_copy | રિપોર્ટ કૉપી કરો | | | | |
Reuse the existing `cat_*`, `status_*`, `kind_*` families — do not duplicate them.
## 7. Test cases (tests/reports.test.js, node:test, fixed NOW = 2026-12-26T09:00:00Z)
1. `periodRange('weekly', NOW)` → start NOW−7d, end NOW; `periodRange('monthly', NOW)` → start 2026-12-01 local, end NOW.
2. `taskSummary`: 5 in-period commitments (done, verified, 3 pending) → `{ done:2, pending:3, total:5, donePct:40 }`; a done row dated outside the range is excluded.
3. `overdueList`: pending task due 3 days ago + done task due 3 days ago + future task → only the pending one, `daysLate: 3`; `limit` respected.
4. `spendByCategory` + `budgetCard`: expenses 450 groceries, 300 fuel, 250 food, 100 food → `[{groceries,450},{food,350},{fuel,300}]` sorted desc, total 1100; budget 2000 → `{ set:true, spent:1100, pct:55, remaining:900, over:0 }`; budget 0 → `set:false`.
5. `paymentsDue`: 1000 payable due yesterday, 500 receivable, 200 verified → `{ total:1500, payable:1000, receivable:500, count:2 }`.
6. `learningTrend` + `vendorActivity`: in-period scores [40, 60], previous-period [20] → avg 50, delta +30, two day-points; attempts [COMPLETED, NO_ANSWER] and quotes [1200, 800] → `calls:2`, byStatus counts, `avgQuote:1000`, `minQuote:800`. (i18n key parity is already enforced by tests/i18n.test.js — the new keys must keep it green.)
## 8. Acceptance criteria
- `npm test` and `npm run check` pass; tests/reports.test.js covers the 6 cases above; the i18n parity and "every literal t() key exists in gu.json" tests stay green.
- reports.html renders in demo/local mode and with Supabase configured, with no console errors; it works offline after first load (precached) and shows the existing offline banner.
- The weekly/monthly toggle changes every card; a row exactly at the range end is included, exactly at the start boundary is included, one second earlier is not.
- All amounts go through `formatINR`; no hardcoded Gujarati strings in js/reports.js — every label comes from `t()`; no new table, column, migration, dependency or paid service; reads only and RLS untouched; the only new data call is `listQuotesByWorkspace`.
- Each card has an empty state; one `<h1>`; reuses `.card` / `.stat` / `.progress` / `.bottom-nav` classes; tap targets ≥ 44px; usable at 360px width.
