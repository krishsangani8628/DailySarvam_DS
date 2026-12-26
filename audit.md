# DailySarvam — Audit & Change Report

| Field | Value |
| --- | --- |
| Repository | `krishsangani8628/DailySarvam_DS` (public, branch `main`) |
| Date | 26 Dec 2026 (IST) |
| Baseline commit | `7b31e86` |
| Scope | Full repo — 8 HTML pages, 11 JS modules, `/api/sarvam-proxy.js`, SQL migration, 3 i18n files, service worker, manifest, `vercel.json`, tests |
| Result | 6 fixes, 5 new regression tests, baseline green before and after |

---

## 1. Summary of findings

| ID | Severity | Area | Finding | Status |
| --- | --- | --- | --- | --- |
| FIX-01 | High | Logic — SAVE (money) | Amounts written with a thousands comma (₹1,200, ₹12,000, ₹1,20,000) were split at the comma and saved as two wrong entries (₹1 + ₹200) | Fixed |
| FIX-02 | Medium | Logic — SAVE (payments) | The payment line shown in the README (`ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending`) produced two broken payments instead of one correct payment | Fixed |
| FIX-03 | Medium | Accessibility | The "current page" marker (`aria-current="page"`) was never applied on the home/dashboard page | Fixed |
| FIX-04 | Low | Accessibility | The navigation landmark was labelled "Home" instead of "Main navigation" | Fixed |
| FIX-05 | Low | Accessibility | The record button kept the label "Record" while recording (the "Stop" string existed but was never used) | Fixed |
| FIX-06 | Low | PWA cache | Service-worker cache version was not bumped, so returning users would keep the old (buggy) JS | Fixed |

No Critical or security defects were found. Security baseline checks still pass (see §5).

---

## 2. What was checked (end to end)

1. **Static baseline** — `npm run check` (`node --check` on every `.js`): pass.
2. **Unit tests** — `npm test` (`node --test tests/`): 47/47 pass before any change.
3. **Browser smoke test** — every page served locally and rendered in headless Chromium: 0 console errors, header + bottom nav + page content rendered on all pages.
4. **Interactive flow** — voice sheet → text input → extract → confirm sheet → save: 3 expenses created, total ₹1,000, saved to the local store.
5. **Security static tests** — RLS enabled on all 6 tables with policies (no `using (true)`), no secret material in the repo, browser code never calls Sarvam directly, proxy requires a bearer token and enforces quota, errors masked.
6. **i18n parity** — gu/hi/en have identical keys and identical `{placeholders}` (178 keys before, 179 after).
7. **PWA** — manifest fields, icons exist, every file in the service-worker shell list exists.

---

## 3. Findings in detail

### FIX-01 — Comma inside an amount was treated as a list separator (High)

**Where:** `js/expenses.js` `parseExpenseText()` and `js/commitments.js` `localExtract()`.

**Evidence (before):**

```js
// js/expenses.js (before)
for (const seg of raw.split(/[,\n;।]+/)) {

// js/commitments.js (before)
for (const seg of raw.split(/[,\n;।]+/)) {
```

The splitter treated **every** comma as a separator, including the comma inside an Indian-grouped amount.

**Observed (before fix):**

| Input | Result before | Expected |
| --- | --- | --- |
| `દૂધ ₹1,200 થયું` | 2 expenses: ₹1 + ₹200 | 1 expense: ₹1,200 |
| `બિલ ₹12,000 થયું` | expense ₹12 + task "000 થયું" | 1 expense: ₹12,000 |
| `પેટ્રોલ ₹1,500 અને દૂધ ₹450` | ₹1 + ₹450 | ₹1,500 + ₹450 |

**Why it was changed:** This is the core SAVE capability. Any amount of ₹1,000 or more typed with a comma was saved wrong, so daily totals, the monthly total, the budget bar and the category breakdown were all wrong.

**Change:** new shared helper `splitSegments()` in `js/expenses.js` — it hides a comma that sits between two digits (`(\d),(?=\d)`) before splitting, then restores it. Both parsers now use it.

```js
// js/expenses.js (after)
export function splitSegments(text) {
  const guarded = String(text || '').replace(/(\d),(?=\d)/g, '$1\u0000');
  return guarded.split(/[,\n;।]+/).map((s) => s.replace(/\u0000/g, ','));
}
```

**Observed (after fix):** `દૂધ ₹1,200 થયું` → 1 expense ₹1,200 · `બિલ ₹12,000 થયું` → 1 expense ₹12,000 · `બિલ ₹1,20,000 થયું` → 1 expense ₹1,20,000 · `પેટ્રોલ ₹1,500 અને દૂધ ₹450` → ₹1,500 + ₹450 · the original ₹450/₹300/₹250 sentence still gives 3 expenses, total ₹1,000.

---

### FIX-02 — README payment line was not parsed by the payment parser (Medium)

**Where:** `js/commitments.js` `localExtract()`.

**Evidence:** `parsePaymentLine()` exists (js/commitments.js:223) and is tested, but nothing in the app called it. The README tells users to type/say `ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending` on the Money page. `localExtract()` ran the generic classifier on it instead.

**Observed (before fix):** 2 payment rows — one with amount `₹12` and title `ABC Stores / INV-001 / ₹12`, another with no amount and title `000 / due / Pending`; no counterparty, no due date.

**Change:** `localExtract()` now detects a structured payment line (contains `/` or `|` **and** a payment keyword such as invoice/due/pending) and delegates to `parsePaymentLine()`.

```js
// js/commitments.js (after)
if (/[\/|]/.test(raw) && PAYMENT_RE.test(raw)) {
  const line = parsePaymentLine(raw, now);
  if (line) return [line];
}
```

**Observed (after fix):** one payment — counterparty `ABC Stores`, invoice `INV-001`, amount `₹12,000`, due `28 Dec 2026`, status `pending`. A slash date alone (`10/12 મિટિંગ છે`) still parses as a task, not a payment.

---

### FIX-03 — Home page never marked as the current page (Medium, accessibility)

**Where:** `js/app.js` `renderShell()`.

**Evidence:** each page sets `<body data-page="...">`; the nav keys are `home / money / workspace / learn / more`. `dashboard.html` sets `data-page="dashboard"`, so `a.dataset.nav === page` (`"home" === "dashboard"`) was never true.

**Observed (before fix, headless DOM):** `aria-current="page"` present on money.html, family.html, learn.html, more.html — **absent on dashboard.html**.

**Change:**

```js
// js/app.js (after)
const rawPage = document.body.dataset.page || '';
const page = rawPage === 'dashboard' ? 'home' : rawPage;
```

**Observed (after fix):** `dashboard.html` now emits `<a href="dashboard.html" data-nav="home" aria-current="page">` for the bottom nav and the side nav. Screen readers and the `.bottom-nav a[aria-current="page"]` highlight both work again.

---

### FIX-04 — Navigation landmark was labelled "Home" (Low, accessibility)

**Where:** `js/app.js` `renderShell()` (bottom nav + side nav), i18n files.

**Evidence (before):** `nav.setAttribute('aria-label', t('nav_home'))` → label read "હોમ / होम / Home" on the whole `<nav>` landmark.

**Change:** added key `nav_main` to `i18n/gu.json`, `i18n/hi.json`, `i18n/en.json` (line 58 in each) and used it for both nav landmarks:

| Language | `nav_main` |
| --- | --- |
| gu | મુખ્ય નેવિગેશન |
| hi | मुख्य नेविगेशन |
| en | Main navigation |

---

### FIX-05 — Record button label never changed while recording (Low, accessibility)

**Where:** `js/app.js` `openVoiceSheet()`.

**Evidence:** the button's `aria-label` was fixed to `t('mic_record_start')`. The string `mic_record_stop` existed in all three languages but was unused.

**Change:** added `setRecLabel(recording)` and call it when recording starts (`mic_record_stop`) and stops (`mic_record_start`).

---

### FIX-06 — Service-worker cache version bumped (Low)

**Where:** `service-worker.js:2`.

**Change:** `const VERSION = 'ds-shell-v2'` → `'ds-shell-v3'`. The service worker is cache-first for the app shell; without a version bump, existing installs would keep serving the old JS with FIX-01…FIX-05.

---

## 4. Files changed

| File | Lines | Change |
| --- | --- | --- |
| `js/expenses.js` | +8 / −1 | new `splitSegments()`; `parseExpenseText()` uses it |
| `js/commitments.js` | +8 / −2 | imports `splitSegments`; `localExtract()` uses it and routes payment lines to `parsePaymentLine()` |
| `js/app.js` | +8 / −3 | nav `aria-current` mapping; `nav_main` label; record button label toggle |
| `i18n/gu.json` | +1 | `nav_main` |
| `i18n/hi.json` | +1 | `nav_main` |
| `i18n/en.json` | +1 | `nav_main` |
| `service-worker.js` | +1 / −1 | cache `VERSION` → `ds-shell-v3` |
| `tests/regression.test.js` | new | 5 regression tests for FIX-01…FIX-04 |
| `audit.md` | new | this report |

---

## 5. Test & verification evidence

| Check | Before | After |
| --- | --- | --- |
| `npm run check` (syntax, all JS) | syntax ok | syntax ok |
| `npm test` | 47 pass / 0 fail | **52 pass / 0 fail** |
| Headless Chromium, all 8 pages | 0 console errors | 0 console errors |
| `aria-current` on dashboard.html | missing | present (bottom nav + side nav) |
| `દૂધ ₹1,200 થયું` | ₹1 + ₹200 | ₹1,200 |
| README payment line | 2 broken payments | 1 payment, ₹12,000, INV-001, 28 Dec |
| i18n key parity gu/hi/en | 178 keys, equal | 179 keys, equal |

New tests in `tests/regression.test.js`:

1. comma inside ₹1,200 / ₹1,20,000 is not a list separator (`splitSegments`, `parseExpenseText`, `localExtract`);
2. structured payment line goes through `parsePaymentLine`;
3. a slash date alone is not mistaken for a payment line;
4. `nav_main` exists and differs from `nav_home` in all three languages; `app.js` uses `nav_main`;
5. `app.js` maps `data-page="dashboard"` to the `home` nav key.

---

## 6. Residual risks / recommendations (not changed)

| # | Risk | Recommendation |
| --- | --- | --- |
| 1 | Daily quota in `api_usage` is written with the caller's own JWT (api/sarvam-proxy.js), and the RLS policy lets a user update their own row — a signed-in user could reset their own counter through PostgREST. | Move the counter to a `SECURITY DEFINER` RPC (e.g. `bump_api_usage()`) so only the database function can change `calls`. Needs a new migration (additive, reversible). |
| 2 | `vercel.json` CSP allows `'unsafe-inline'` for scripts and styles. | Required today by the inline `<script type="module">` boot snippet and inline `style=""` attributes. Move boot code to a file to drop `'unsafe-inline'` for scripts. |
| 3 | Voice flow depends on Sarvam credits. | Fallback chain (browser SpeechRecognition → typed text → local rule extractor) already works; keep the local extractor in sync with new phrases. |
| 4 | No DOM-level automated test (browser flow is a manual smoke test). | The headless Chromium script used in this audit can be kept in `tests/` as an optional check. |
| 5 | Indian-language digits (૧૦૦) are not parsed as amounts. | Documented behaviour; add a digit-normalisation step if users dictate numbers in Gujarati numerals. |

---

## 7. How to reproduce this audit

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
npm run check      # node --check on every JS file
npm test           # node --test tests/  → 52 pass
python3 -m http.server 8080   # then open http://localhost:8080/index.html
```

Manual spot-checks in the app (demo mode, no setup needed):

1. On the dashboard, tap 🎤 → type `દૂધ ₹1,200 થયું` → confirm → the expense is **₹1,200**, not ₹1 + ₹200.
2. Type `આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું.` → 3 expenses, total ₹1,000.
3. On Money, type `ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending` → one payment, ABC Stores, ₹12,000, due 28 Dec.
4. On the dashboard, the "હોમ" nav item is highlighted (aria-current="page").
