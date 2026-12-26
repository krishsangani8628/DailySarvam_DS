# DailySarvam — WCAG 2.2 AA Checklist

Scope: 9 pages (index, dashboard, money, family, business, organisation, learn, service, more).
Status comes from the previous accessibility review; anything not covered there is `to verify` until a manual check is logged.

| SC | Criterion | Status | How to check in DailySarvam (file / screen) |
|---|---|---|---|
| 1.3.1 | Info and Relationships (A) | to verify | One `h1` per page, no skipped levels in `dashboard.html`, `money.html`, `learn.html`; login and add-expense inputs have `<label>`; amounts/tables in `money.html` use real `<table>`/`<th>` or `<dl>`. |
| 1.4.3 | Contrast (Minimum) 4.5:1 | **fail** | `.due-badge` and `.mic-status` in `css/style.css` fail 4.5:1 (review). Fix tokens, then re-run axe on dashboard + money; also check `.muted`, placeholders, badge text on all badge colours. |
| 1.4.11 | Non-text Contrast 3:1 | to verify | Focus ring, input borders, status dots, mic button states, chart bars in `css/style.css` / `dashboard.css` — sample with DevTools colour picker against adjacent colour, 3:1 minimum. |
| 2.1.1 | Keyboard | to verify | Tab + Enter/Space through all 9 pages; sheets open/close by keyboard (Esc); voice flow always has text fallback (`js/voice.js`); nothing reachable only by tap. |
| 2.4.3 | Focus Order | to verify | Known gap: no focus trap in confirmation sheet — tab from last sheet control lands on page behind. Check `dashboard.html` / `money.html` sheet: focus moves in on open, stays in, returns to trigger on close. |
| 2.4.7 | Focus Visible | to verify | `:focus-visible` outline not removed anywhere in `css/style.css` / `mobile.css`; visible on `.btn-sm`, mic, nav items, sheet close in every theme. |
| 2.4.11 | Focus Not Obscured (Minimum) | to verify | Tab through forms in `money.html`, `business.html`: sticky header, bottom nav and toast must not cover the focused field (scroll-margin / padding). |
| 2.5.8 | Target Size (Minimum) 24×24 | **pass** | `.btn-sm` is 36px, above the 24px AA floor (44px is AAA 2.5.5). Still confirm icon-only targets (mic, sheet close, checkboxes) in `mobile.css` are ≥24px with 24px spacing. |
| 3.3.1 | Error Identification | to verify | Submit login (`index.html`) and add commitment/expense with empty amount / bad date: text error shown, linked with `aria-describedby`, not colour alone. |
| 4.1.2 | Name, Role, Value | **fail** | `learn.html` record button `aria-label` is not toggled (start/stop) and no `aria-pressed`. Also check sheets expose `role="dialog"` + `aria-modal="true"`. |
| 4.1.3 | Status Messages | to verify | Mic state ("સાંભળી રહ્યું છે…"), save toast, quota/offline error in `dashboard.html` / `js/app.js` sit in an `aria-live="polite"` region and are not only visual. |
| 1.4.10 | Reflow (320px, 400% zoom) | to verify | 320px viewport on dashboard, money, business: no horizontal scroll; wide tables scroll inside their own container; check `mobile.css` breakpoints. |
| 2.3.3 | Animation from Interactions | to verify | Level AAA, not required for AA — kept as requested. `prefers-reduced-motion` disables sheet slide, mic pulse, toast motion in `css/style.css`. |

**Re-check after fixes:** axe DevTools on all 9 pages + keyboard-only pass + 320px viewport + `prefers-reduced-motion` on. Log date and result in the PR.
