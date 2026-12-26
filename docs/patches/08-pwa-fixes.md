# 08 — PWA fixes: manifest, service worker, offline queue
Line refs from the clone (2026-12-26). §1–§4 applied to a scratch copy: `npm test` 82/82 pass, `node --check` ok, manifest parses. No browser here, so no runtime PWA check.
## 1. manifest.json — `id`, separate maskable icons, `lang`
Before: `manifest.json:5` `"lang": "gu",`; `manifest.json:14-15` are `{ "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },` and the same entry for `icon-512.png`.
After: insert `"id": "/dashboard.html",` before `"start_url"` (`manifest.json:7`); replace lines 14-15 with:
```json
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-192-maskable.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "icons/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
```
Prereq: both `*-maskable.png` must be created (only `icon-192.png`/`icon-512.png` exist; artwork inside the 80% safe zone) and added to `SHELL` (`service-worker.js:12`). `lang` stays `"gu"` = `CONFIG.DEFAULT_LANG` (`js/config.js:14`), matching `<html lang="gu">` (`index.html:2`); a static manifest cannot follow `ds_lang`, so the follow-up is `manifest.<lang>.json` per locale (11 `LANGS`) plus, on the `ds:lang` event (`js/i18n.js:52`), `document.querySelector('link[rel="manifest"]').href = '/manifest.' + lang + '.json'` in `js/app.js`.
## 2. service-worker.js:38-47 — navigation: `res.ok` guard, fallback by page
Before: `caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; }).catch(() => caches.match('/dashboard.html')))` — a 404/5xx page is cached and the fallback is always the dashboard. After:
```js
  if (req.mode === 'navigate') {                           // pages: cache-first shell, then network
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }  // never cache 404/5xx
      return res; }).catch(() => caches.match(url.pathname).then((page) => page || caches.match('/dashboard.html')))));
    return; }
```
## 3. service-worker.js:48-53 — static fetch: add `.catch`
Before: `caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; }))` — an offline miss rejects. After (inner chain only):
```js
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res; }).catch(() => new Response('', { status: 504, statusText: 'OFFLINE' })))
```
Also bump `VERSION` `'ds-shell-v7'` → `'ds-shell-v8'` (`service-worker.js:2`) so the new shell ships; there is still no update/`message` flow (`skipWaiting()` at `:17` activates it on next load).
## 4. Offline queue for reminders — `js/supabase.js` (same `queueAdd`/`flushQueue` pattern)
`:40` before `const QKEY = 'ds_queue_v1';` → after `const QKEYS = { commitments: 'ds_queue_v1', reminders: 'ds_queue_v2' };` (v1 key unchanged, so an existing queue survives). `:77-100` before: `queueAdd(rows)` / `queueSize()` / `flushQueue()` hardwired to `QKEY` and `'commitments'`. After (tested):
```js
export function queueAdd(rows, table = 'commitments') { const key = QKEYS[table]; if (!key) return;
  try { const q = JSON.parse(localStorage.getItem(key) || '[]'); q.push(...rows); localStorage.setItem(key, JSON.stringify(q)); } catch { /* ignore */ } }
export function queueSize(table) { const keys = table ? [QKEYS[table]] : Object.values(QKEYS);
  try { return keys.reduce((n, k) => n + JSON.parse(localStorage.getItem(k) || '[]').length, 0); } catch { return 0; } }
export async function flushQueue(table) { if (isLocal()) return 0; const c = await getClient(); if (!c) return 0; let flushed = 0;
  for (const tb of (table ? [table] : Object.keys(QKEYS))) { let q = [];
    try { q = JSON.parse(localStorage.getItem(QKEYS[tb]) || '[]'); } catch { continue; }
    if (!q.length) continue; const { error } = await c.from(tb).insert(q); if (error) continue;
    try { localStorage.removeItem(QKEYS[tb]); } catch { /* ignore */ } flushed += q.length; }
  return flushed; }
```
`:320-322` (`db.reminders.insert`) before: `const { data, error } = await c.from('reminders').insert(rows).select(); if (error) throw error; return data || [];` — after, same guard as `insertCommitments` (`:187`):
```js
      if (typeof navigator !== 'undefined' && navigator.onLine === false) { queueAdd(rows, 'reminders'); return { data: null, queued: true }; }
      try { const { data, error } = await c.from('reminders').insert(rows).select(); if (error) throw error; return data || []; } catch (err) { if (typeof navigator !== 'undefined' && navigator.onLine === false) { queueAdd(rows, 'reminders'); return { data: null, queued: true }; } throw err; }
```
`js/app.js:107` needs no change: `flushQueue()` with no arg now flushes both tables and `queueSize()` (`:102`) counts both. Gap: `db.reminders.list` (`:304`) does not merge queued rows, so an offline reminder appears only after reconnect, and `js/app.js:459` ignores `queued`.
## 5. Tests — new `tests/offline-queue.test.js` (picked up by `npm test` = `node --test tests/`)
```js
import test from 'node:test'; import assert from 'node:assert/strict';
const store = new Map(); globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { queueAdd, queueSize, flushQueue } = await import('../js/supabase.js');
test('reminders queue separately from commitments', () => {
  queueAdd([{ id: 'r1', title: 'દવા' }], 'reminders'); assert.equal(queueSize('reminders'), 1); assert.equal(queueSize('commitments'), 0); assert.equal(queueSize(), 1);
  queueAdd([{ id: 'c1', title: 'બિલ' }]); assert.equal(queueSize('commitments'), 1); assert.equal(queueSize(), 2); });
test('flushQueue is a no-op in local demo mode', async () => { assert.equal(await flushQueue(), 0); assert.equal(await flushQueue('reminders'), 0); });
```
Run `npm test` (82/82 pass with §4 applied) and `npm run check`.
