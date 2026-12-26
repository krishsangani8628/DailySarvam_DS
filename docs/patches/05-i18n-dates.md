# 05 — i18n dates: one locale helper, all 11 languages

Clone: `git clone --depth 1 https://github.com/krishsangani8628/DailySarvam_DS.git` (read-only, not modified). Today only en/hi get a real locale: bn/ta/te/mr/kn/ml/pa/or fall through to `gu-IN`, and 5 sites hardcode `en-IN`.

## 1. Helper — add to `js/i18n.js` after `getLang()` (line 11)

```js
// BCP-47 locale for Intl/Date formatting. NOT CONFIG.LANG_BCP: that maps or→'od-IN' for the
// Sarvam API, and Intl has no 'od' (od-IN silently falls back to English). Locale needs 'or-IN'.
const LOCALES = { gu:'gu-IN', hi:'hi-IN', bn:'bn-IN', ta:'ta-IN', te:'te-IN', mr:'mr-IN',
  kn:'kn-IN', ml:'ml-IN', pa:'pa-IN', or:'or-IN', en:'en-IN' };
export function localeFor(l) { return LOCALES[l] || LOCALES[lang] || 'en-IN'; }
```
`lang` = the existing module-level variable (line 5): unknown/undefined → current UI language, else `en-IN`.
Verified in Node 20 ICU: all 11 render (gu `શનિ, 26 ડિસે, 2026`, or `ଶନି, ଡିସେମ୍ବର 26, 2026`); `od-IN` gives English `Sat, Dec 26, 2026`.

## 2. Call sites — before → after (line numbers from the clone)

**js/app.js:239** (fmtDue) `d.toLocaleTimeString('en-IN', …)` → `d.toLocaleTimeString(localeFor(), { hour: '2-digit', minute: '2-digit' })`

**js/app.js:241** (fmtDue) `d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })` → `d.toLocaleDateString(localeFor(), { day: '2-digit', month: 'short' })`

**js/app.js:532** (weekly bars)
- before: `x.d.toLocaleDateString(getLang() === 'en' ? 'en-IN' : getLang() === 'hi' ? 'hi-IN' : 'gu-IN', { weekday: 'short' })`
- after:  `x.d.toLocaleDateString(localeFor(getLang()), { weekday: 'short' })`

**js/app.js:564** (dashboard header date)
- before: `now.toLocaleDateString(getLang() === 'en' ? 'en-IN' : getLang() === 'hi' ? 'hi-IN' : 'gu-IN',`
- after:  `now.toLocaleDateString(localeFor(getLang()),`

**js/app.js:780** (due date passed to sarvam.draft)
- before: `new Date(p.due_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })`
- after:  `new Date(p.due_at).toLocaleDateString(localeFor(getLang()), { day: '2-digit', month: 'short', year: 'numeric' })`

**js/commitments.js:280** (draftFollowup — use its `lang` arg, not getLang())
- before: `due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })`
- after:  `due.toLocaleDateString(localeFor(lang), { day: '2-digit', month: 'short', year: 'numeric' })`

**js/commitments.js:281** — NO CHANGE: `amount.toLocaleString('en-IN')` is Indian number grouping, not a date.

**js/learning.js:54** (session date) `d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })` → `d.toLocaleDateString(localeFor(getLang()), { day: '2-digit', month: 'short' })`

**js/service.js:24** (when) `d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })` → `d.toLocaleString(localeFor(getLang()), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })`

## 3. Imports to extend
`js/app.js:3` add `localeFor`; `js/learning.js:2` → `{ t, getLang, localeFor }`; `js/service.js:5` → `{ t, localeFor, getLang }`; `js/commitments.js` add after line 4: `import { localeFor } from './i18n.js';` (file imports nothing from i18n today; i18n→config only, no cycle).

## 4. Unit test idea (`tests/i18n.locale.test.js`, node:assert)
```js
import assert from 'node:assert';
import { localeFor } from '../js/i18n.js';
const want = { gu:'gu-IN',hi:'hi-IN',bn:'bn-IN',ta:'ta-IN',te:'te-IN',mr:'mr-IN',kn:'kn-IN',ml:'ml-IN',pa:'pa-IN',or:'or-IN',en:'en-IN' };
for (const [k, v] of Object.entries(want)) assert.strictEqual(localeFor(k), v, k);
assert.strictEqual(localeFor('xx'), 'en-IN');                       // unknown → safe fallback
const d = new Date('2026-12-26T10:30:00Z');
for (const k of Object.keys(want)) assert.notStrictEqual(           // no silent English fallback
  d.toLocaleDateString(localeFor(k), { month: 'long' }),
  d.toLocaleDateString('en-IN', { month: 'long' }), k);
```
The loop is the regression guard: it fails if anyone reuses `LANG_BCP` (`or→od-IN`) or drops a key.
