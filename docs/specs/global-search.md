# Global Search — build spec
Status: not built (no search exists today). One client-side search over the workspace's own rows — no new table, no new proxy action, no SQL migration. Files: `js/search.js` (new, pure) · `js/app.js` (dashboard UI) · `i18n/*.json` · `tests/search.test.js` (new).
## 1. What to search
Five sources, each loaded per active workspace (`state.workspace.id`) from the existing `db` helpers:

| kind | source | indexed fields (weight) | link target |
|---|---|---|---|
| `commitment` | `commitments` | title (3), counterparty (2), category (1), kind (1), status (1), amount (1, stringified) | `money.html?open=<id>` for expense/payment kinds, else `dashboard.html?open=<id>` |
| `service` | `service_requests` | title (3), description (2), locality (1) | `service.html?open=<id>` |
| `vendor` | `vendors` | name (3), service_types (2), locality (1) | `service.html?open=<id>` |
| `memory` | `memory_items` | key (3), text_value (2), kind (1) | `more.html?open=<id>` |
| `learning` | `learning_sessions` | lesson_id (3), feedback (1) | `learn.html?open=<id>` |
A source that fails to load (missing table in demo mode) is skipped with `catch {}` and never blocks the other four. `?open=<id>` is a new convention: the target page, after first render, scrolls to `[data-id="<id>"]` and adds `.is-highlight` for 2s; an unknown id is ignored.
## 2. Pure search function (`js/search.js` — no DOM, no network, no Supabase import)
```js
export const TOKEN_RE = /[\p{L}\p{M}\p{N}]+/gu;   // Unicode-aware: letters + combining marks (Indic matras) + digits
export function tokenise(text) {                  // NFC-normalise, lowercase; marks stay attached to their letter
  return (String(text ?? '').normalize('NFC').toLowerCase().match(TOKEN_RE) || []);
}
export function searchAll(query, sources, opts = {}) {}  // sources = {commitments, serviceRequests, vendors, memory, learning}
```
- Query tokens shorter than 2 chars are dropped; no usable token → `[]`. A term matches a field token by `startsWith` — no stemming, no fuzzy distance.
- Score: per term take the highest-weight matching field, sum over terms (so an entry matching 2 of 3 terms still ranks). Ties break by table order above, then `updated_at || created_at` desc, then `id` asc.
- Returns at most `opts.limit ?? 20` items: `{ kind, id, title, subtitle, href, score }`.
- `subtitle`: commitment → `counterparty · status`; service → `locality`; vendor → `locality · service_types.join(', ')`; memory → `text_value` cut to 80; learning → `lesson_id`. Every field is `esc()`-ed at render time.
## 3. Dashboard UI (`renderDashboard` in `js/app.js`)
- One `<section class="card section" id="gs-card">` under the hero: labelled `<input type="search" id="gs-input" data-i18n-ph="search_ph" data-i18n-aria="search_label">` + `<div id="gs-results" role="listbox" aria-live="polite">`.
- 200 ms debounce; an empty query clears results and leaves only the input. Enter does not navigate.
- Result row: `<a class="gs-row" href="<href>" data-kind="<kind>">` with title, `subtitle`, and `<span class="chip gs-kind">${t('search_kind_' + kind)}</span>`.
- Each source is fetched once per dashboard render and cached in the closure, so typing never re-queries. Zero hits for a ≥2-char query → `t('search_empty')`. Re-render on `ds:lang` via the existing `onRerender` hook.
## 4. Optional Sarvam Embeddings upgrade (semantic)
- Off by default; guard with `proxyReady()` from `js/sarvam.js` (false in demo/local mode → keyword-only).
- Adapter already exists: `sarvam.embed(texts)` → proxy action `embed` → model `embeddinggemma-2` → `{ vectors: [[…768]] }`. Reuse `cosineSimilarity` / `rankByEmbedding` from `js/memory.js`; no second embed client, no new proxy action.
- First semantic search of a session: embed the ≤200 newest items per kind in one batched call, cache `{id, vector}` in `localStorage` (`ds_gs_vec_v1`, cleared on workspace switch), embed the query the same way, then merge — keyword hits first, vector hits with `cosineSimilarity ≥ 0.72` after, deduped on `kind:id`, still capped at 20.
- Any failure (`NO_AUTH`, 429, timeout, missing vectors) falls back silently to keyword results — no blocking error, no toast. One embed call per debounced query, through the existing quota path.
## 5. i18n keys (add to all 11 files; Gujarati values shown — `gu.json` is the fallback table)
- `search_title`: શોધો · `search_label`: બધું શોધો · `search_ph`: કામ, વેન્ડર, યાદ… શોધો
- `search_empty`: કંઈ મળ્યું નહીં — બીજા શબ્દથી પ્રયત્ન કરો. · `search_semantic_on`: અર્થ આધારિત શોધ ચાલુ છે
- `search_kind_commitment`: કામ / પેમેન્ટ · `search_kind_service`: સેવા વિનંતી · `search_kind_vendor`: વેન્ડર
- `search_kind_memory`: યાદ · `search_kind_learning`: શીખવું
`tests/i18n.test.js` parity: the same 10 keys must exist in every locale file.
## 6. Tests (`tests/search.test.js`, `node:test` + `node:assert/strict`, fixed fixture rows)
1. `tokenise` keeps Indic matras and drops punctuation: `'કાલે સવારે 10 વાગ્યે, Plumberને'` → includes `કાલે`, `વાગ્યે`, `plumberને`, `10`; no `,`.
2. Weight order: a `title` hit outranks the same term in `category`, and both outrank a `learning` `feedback` hit.
3. Multi-term: `'plumber ફોન'` ranks the entry matching both terms above one matching only `ફોન`.
4. Cap and shape: 40 matching fixtures → exactly 20 results, each `{kind, id, title, href}` with `href` matching the link target for its kind.
5. Edge queries: `''`, `'  '`, `'!!'`, `'a'` → `[]`; a source passed as `undefined`/`null` does not throw.
6. Determinism: equal-score rows return in kind-then-recency order across two runs; `learning: []` never throws.
## 7. Acceptance criteria
- Typing a Gujarati, Hindi, Tamil or English term in the dashboard box shows matching rows from all five sources within 200 ms of the last keystroke, each with its kind chip, max 20.
- Clicking a result opens the right page and highlights the row (`?open=<id>`); an unknown id opens the page normally with no error.
- No match shows `search_empty`; a missing or empty table never throws into the console and never leaves a stuck spinner.
- Demo/local mode works keyword-only; with Sarvam configured a semantic hit may appear, and any error degrades to keyword results.
- All 10 i18n keys exist in all 11 locale files; `npm run check` and `npm test` pass, including the 6 new tests.
- No new Supabase table, no new proxy action, no edit to `api/sarvam-proxy.js`, no direct Sarvam URL in client code.
