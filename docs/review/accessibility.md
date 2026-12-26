# DailySarvam — Accessibility Review

Scope: all 9 HTML pages (index, dashboard, money, family, business, organisation, learn, more, service) + js/app.js, js/service.js, js/workspace.js, js/learning.js, js/i18n.js, css/style.css, css/dashboard.css, css/mobile.css. Read-only review of the cloned repo (no files changed). Contrast ratios computed from the hex tokens in css/style.css:2-8.

| Sev | file:line | Issue | Fix |
|---|---|---|---|
| High | js/app.js:408-420 (confirm sheet) | Dialog opens with no initial focus and no focus trap; `aria-modal="true"` but Tab reaches the page behind it (background never `inert`) | Focus first field on open; trap Tab/Shift+Tab inside `.sheet`; set `inert`/`aria-hidden` on `#main`, `#app-header`, `#app-nav` while open |
| High | js/app.js:34-49 (bindSheet) | Escape + focus-return are handled, but there is no Tab trap and no background inert — shared by all 3 sheets (app.js:295, 408, 790) | Add Tab cycling inside `backdrop.querySelector('.sheet')` in `bindSheet` |
| High | js/app.js:790-801 (follow-up sheet) | `bindSheet` called, nothing focused — focus stays on the trigger behind the modal | `backdrop.querySelector('#fd-text').focus()` after append (same pattern as app.js:323) |
| High | css/dashboard.css:11 | `.due-badge`: `--amber #F59E0B` on `--amber-soft #FEF3C7` ≈ **1.93:1** (needs 4.5:1) | Use `#92400E` text (as in `.chip-pending`, style.css:73 → 6.37:1) |
| High | css/dashboard.css:24-25 | `.mic-status` states: processing `--amber` on `--bg` ≈ **2.08:1**; done `--success #16A34A` on `--bg` ≈ **3.20:1** — the aria-live status text is the lowest-contrast text in the app | Add darker tokens (`--amber-text:#92400E`, `--success-text:#166534`) for status text |
| High | css/style.css:23 | Focus indicator `outline:3px solid var(--amber)` ≈ **2.08:1** against `--bg`, 2.15:1 on white — fails the 3:1 non-text contrast minimum and is hard to see | Use `--teal-dark #0B5C56` (≈7:1) for `:focus-visible` |
| High | css/style.css:69, 41 | Touch targets below the 44px rule: `.btn-sm{min-height:36px}` (every "Mark done", "Close", "Delete" button) and `.app-header select{min-height:40px}` | Raise both to `min-height:44px` (keep visual size via padding/line-height) |
| Med | js/learning.js:139 | Record button text flips to ⏹ but its `aria-label` (learning.js:90) is not updated, so SR still announces "record" while it is now a stop button | Mirror js/app.js:319 — call `recBtn.setAttribute('aria-label', t('mic_record_stop'))` on start and back on stop |
| Med | js/app.js:162, 74-81 | `renderShell()` rewrites the header/bottom-nav innerHTML on every `ds:lang`; focus on `#lang-select` or a nav link is dropped to `<body>` | After re-render, re-focus the element that held focus (or move focus to the language select) |
| Med | js/service.js:218-219 | `role="button" tabindex="0"` card (service.js:89) has Enter/Space handling, but the handler calls `renderService()` which rebuilds `#main` → focus lost after every selection; selected state is also invisible to AT | After render, restore focus to `[data-req="<selectedId>"]`; add `aria-pressed` or `aria-current="true"` to the selected card |
| Med | js/app.js:101-105 | `#offline-banner` (offline state, queued-count) is a plain `div` with no `role="status"`/`aria-live` — connectivity loss is never announced | Add `role="status" aria-live="polite"` to the banner (index.html:21 and the 7 other pages) |
| Med | js/learning.js:165-168 | Feedback section is un-hidden and score written with no live region and no focus move; `#learn-status` says "done" but the result is far below | Add `aria-live="polite"` on `#learn-result` (or focus `#learn-feedback` with `tabindex="-1"`) |
| Med | js/app.js:168, 176 | Two `<nav>` landmarks (`#app-nav` and `.side-nav`) get the identical `aria-label` `nav_main`; side-nav is nested inside the `<header>` banner | Give them distinct labels ("Main", "Section") or `aria-label="…"` only on one |
| Med | css/style.css:77 | `.chip-muted` `--muted #6B7280` on `#F3F4F6` ≈ **4.39:1**, just under 4.5:1 for small text | Darken to `#5B6472` or use `--text` at 90% |
| Low | css/mobile.css:7 | At ≤360px bottom-nav labels drop to `.64rem` ≈ 10px | Floor at `.75rem` (12px) |
| Low | business.html:6 (all pages) | `document.title` is hardcoded Gujarati and `applyI18n` (js/i18n.js:55-66) never re-applies it on language switch | Add a `data-title-key` and set `document.title` in `applyI18n` |
| Low | js/learning.js:113 | "Speak prompt" plays audio via `speak()` with no visible/announced state | Add a short `aria-live` "playing" status or `aria-pressed` on the button |

## Verified as passing
- Skip link present on all 9 pages (e.g. index.html:20, service.html:20) with `#main` `tabindex="-1"` targets (index.html:22).
- Landmarks: `header` + `main` + `nav` on all 8 app pages (e.g. dashboard.html:22-24); landing page has `main` only, by design.
- `lang` follows the language switch — js/i18n.js:56 sets `document.documentElement.lang = lang` on every `applyI18n`/`setLang`.
- Dynamic status is announced: toast `role="status" aria-live="polite"` (js/app.js:222-223); voice-sheet and learn mic status `aria-live="polite"` (js/app.js:304, js/learning.js:92).
- Charts expose text alternatives: `role="img" aria-label` on week bars (js/app.js:535) and budget progress (js/app.js:691).
- Form fields use wrapping `<label class="field">` (js/service.js:70-80, js/workspace.js:91-95); icon-only buttons have `aria-label` (js/app.js:179, 302).
- Nav current page marked with `aria-current="page"` (js/app.js:191-195).
- Reduced motion honoured for both animations: style.css:136 (skeleton) and dashboard.css:29 (recording pulse).
- Bottom nav targets ≥48px with `min-width:44px` (css/style.css:96); mic/record buttons 64px/72px.

Note: contrast figures are computed from declared tokens, not measured from rendered pixels; gradient-based `.hero` text (`#D7EEE9` on `--teal`) computes to 4.51:1 — borderline, would fail over the lighter part of the gradient.
