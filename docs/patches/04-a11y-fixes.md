# 04 — Accessibility fixes (exact patch proposal)
Read-only clone of `DailySarvam_DS` @ HEAD; nothing modified or pushed. Ratios are WCAG 2.x relative-luminance contrast, computed in Python from the tokens at `css/style.css:4-5`.
## (a) CSS — contrast tokens, focus ring, 44px touch targets
**css/style.css:4 — add dark-ink tokens**
  before: `  --amber:#F59E0B; --amber-soft:#FEF3C7;`  →  after: `  --amber:#F59E0B; --amber-soft:#FEF3C7; --amber-ink:#92400E; --success-ink:#166534;`
**css/style.css:23 — focus ring (amber on cream was 2.08:1)**
  before: `:focus-visible{outline:3px solid var(--amber);outline-offset:2px;border-radius:6px}`  →  after: `:focus-visible{outline:3px solid var(--teal-dark);outline-offset:2px;border-radius:6px}`
**css/style.css:41 — header selects (was 40px)**
  before: `.app-header select{width:auto;min-height:40px;padding:.35rem .5rem;font-size:.9rem}`  →  after: `.app-header select{width:auto;min-height:44px;padding:.35rem .5rem;font-size:.9rem}`
**css/style.css:69 — .btn-sm (was 36px)**
  before: `.btn-sm{min-height:36px;padding:.3rem .7rem;font-size:.85rem;border-radius:10px}`  →  after: `.btn-sm{min-height:44px;padding:.3rem .7rem;font-size:.85rem;border-radius:10px}`
**css/dashboard.css:11 — .due-badge**
  before: `.due-badge{font-size:.78rem;font-weight:600;color:var(--amber);background:var(--amber-soft);padding:.1rem .45rem;border-radius:999px}`
  after:  `.due-badge{font-size:.78rem;font-weight:600;color:var(--amber-ink);background:var(--amber-soft);padding:.1rem .45rem;border-radius:999px}`
**css/dashboard.css:24-25 — .mic-status states**
  before: `.mic-status[data-state="processing"]{color:var(--amber);font-weight:600}` / `.mic-status[data-state="done"]{color:var(--success);font-weight:600}`
  after:  `.mic-status[data-state="processing"]{color:var(--amber-ink);font-weight:600}` / `.mic-status[data-state="done"]{color:var(--success-ink);font-weight:600}`
Expected ratios after the change (before → after):

| Element (text on background) | Before | After |
|---|---|---|
| `.due-badge` #92400E on #FEF3C7 | 1.93:1 | **6.37:1** |
| `.mic-status[processing]` #92400E on #FFFBF5 | 2.08:1 | **6.88:1** |
| `.mic-status[done]` #166534 on #FFFBF5 | 3.20:1 | **6.92:1** |
Focus ring #0B5C56 (`--teal-dark`): **7.60:1** on page #FFFBF5, 7.84:1 on #FFF, 7.04:1 on #FEF3C7, 6.93:1 on #E6F4F1. It sits 2px outside the control (`outline-offset:2px`), so it is measured against the page, not the fill; on teal/amber fills add `.btn-primary:focus-visible,.record-btn:focus-visible{outline-color:#fff}`.
## (b) Focus-trap helper — js/app.js:34-49 (`bindSheet` replacement)
```diff
+const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
+const trapTab = (box) => (e) => {   // vanilla, no deps
+  if (e.key !== 'Tab') return;
+  const f = [...box.querySelectorAll(FOCUSABLE)].filter((n) => !n.disabled && n.offsetParent !== null);
+  if (!f.length) return;
+  const a = f[0], z = f[f.length - 1];
+  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
+  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
+  else if (!box.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
+};
-function bindSheet(backdrop) {
+function bindSheet(backdrop, initial) {
   const close = () => { /* unchanged */ };
-  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
+  const trap = trapTab(backdrop);
+  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else trap(e); };
   document.addEventListener('keydown', onKey);
+  (initial || backdrop.querySelector(FOCUSABLE) || backdrop.querySelector('.sheet')).focus();
   return close;
 }
```
## (c) Initial focus — confirm and follow-up sheets
```diff
 # js/app.js:314 — voice sheet unchanged; textEl.focus() at :323 still wins.
 # js/app.js:426 — confirm (destructive-capable → land on a field, never on Save)
-  const close = bindSheet(backdrop);
+  const close = bindSheet(backdrop, rowsEl.querySelector('select, input, button'));
 # js/app.js:801 — follow-up (land on the drafted message, which is read out)
-  const close = bindSheet(backdrop);
+  const close = bindSheet(backdrop, backdrop.querySelector('#fd-text'));
```
## (d) js/learning.js — record aria-label never flips to Stop
```diff
 # js/learning.js:110 (after setStatus) — add:
+  const setRecLabel = (on) => recBtn.setAttribute('aria-label', t(on ? 'mic_record_stop' : 'learn_record'));
 # js/learning.js:118 (stop branch)
-      recBtn.classList.remove('recording'); recBtn.textContent = '🎤';
+      recBtn.classList.remove('recording'); recBtn.textContent = '🎤'; setRecLabel(false);
 # js/learning.js:139 (start branch)
-      recBtn.classList.add('recording'); recBtn.textContent = '⏹';
+      recBtn.classList.add('recording'); recBtn.textContent = '⏹'; setRecLabel(true);
```
`mic_record_stop` already exists in every locale (`i18n/en.json:63`, `i18n/gu.json:63`); no new key needed.
