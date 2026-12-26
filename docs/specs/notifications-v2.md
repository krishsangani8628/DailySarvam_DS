# Notifications v2 — Build Spec
DailySarvam (vanilla HTML/CSS/JS PWA, Supabase, Vercel) · Budget ₹0 · Status: draft
Today: `reminders` table (status `scheduled`/`sent`/`snoozed`/`cancelled`, one row per task with a `due_at`), shown as a due card on the dashboard. No push exists.

## 1. What is possible at ₹0
- In-app due card with Done / Later (30 min) — **available today**.
- Local reminder check when the app is opened — **available today**, build it in this spec.
- Notification API (OS toast while the tab is open) — **available today**, user permission, no server.
- Web Push (closed app, background) — **NOT TODAY, needs setup**: ₹0 in hosting, but needs a VAPID key pair, a `push` listener in `service-worker.js`, a subscription row per device and a send job. Out of scope; mark it "needs setup" in UI copy and do not fake it.
## 2. Reminder lifecycle
`scheduled` → (remind_at ≤ now) **due** → `sent` (markSent) | `snoozed` (+30 min, due again) ; `cancelled` is terminal. `isDue` treats `scheduled` and `snoozed` alike.
Missing pieces to close in v2:
1. **Mark done must cancel the reminder** — `db.updateCommitment(id,{status:'done'})` in `js/app.js` and `js/workspace.js` never touches the reminder, so a finished task keeps showing as due.
2. **One check on app open** — nothing runs unless the dashboard renders; add a single `dueCheck` at `boot()` and on `visibilitychange`.
3. **Notification API permission request while the tab is open** — no request, no OS-level alert even in a background tab.

## 3. Notification API usage
- Request permission only from a button gesture ("Enable reminders"), never on load; remember the ask in `localStorage.ds_rem_ask`.
- On a due reminder: if permission is `granted` and `document.hidden`, call `new Notification(title, { body, tag: 'rem-'+id, icon: '/icons/icon-192.png' })`; clicking it focuses the tab.
- **Fallback:** unsupported, denied, or tab visible → existing due card + `rem_toast` only. The reminder still moves to `sent`; the permission result never blocks the lifecycle.
## 4. New functions in `js/reminders.js` (pure — no DOM, no Notification, no fetch)
- `cancelForCommitment(list, commitmentId)` → copy of list where open reminders (`scheduled`/`snoozed`) for that commitment become `cancelled`.
- `dueCheck(list, now)` → `{ due, next }` in one pass (dueReminders + nextReminder) — the single app-open check.
- `shouldNotify(reminder, env)` → true only when due && `env.supported` && `env.permission === 'granted'` && `env.hidden`.
- `notifyPayload(reminder)` → `{ title, body, tag: 'rem-'+id, icon }` (plain text, truncated).
- `permissionState(env)` → `'unsupported' | 'default' | 'granted' | 'denied'`; `markCancelled(reminder)` → status `cancelled`.
- Wiring in `js/app.js`: `runReminderCheck()` once from `boot()` and on `visibilitychange` → `dueCheck`, mark due rows `sent`, toast, notify when `shouldNotify`; Done on a task calls `cancelForCommitment` then `db.reminders.update`; dashboard gets the "Enable reminders" button.

## 5. Tests (`tests/reminders.test.js`, `node --test`)
- `cancelForCommitment` cancels only that commitment's open reminders; other rows untouched.
- `dueCheck` returns the same ids as `dueReminders` + `nextReminder`.
- `shouldNotify` is false for each missing flag, true only when all four hold.
- `notifyPayload` gives a non-empty title, tag `rem-<id>`, no HTML.
- `permissionState` maps all four states; `markCancelled` makes `isDue` false.
- i18n parity test still passes after adding the keys.
## 6. i18n keys (add to all 11 `i18n/*.json`; Gujarati values)
| Key | ગુજરાતી |
|---|---|
| `rem_enable` | યાદ કરાવવાની સૂચના ચાલુ કરો |
| `rem_enabled` | સૂચના ચાલુ છે |
| `rem_denied` | સૂચના બંધ છે — એપમાં યાદ દેખાશે |
| `rem_unsupported` | આ ફોનમાં સૂચના નથી — એપમાં યાદ દેખાશે |
| `rem_toast` | યાદ: {title} |
| `rem_notify_body` | તમારું કામ યાદ છે |
| `rem_cancelled` | કામ પૂરું — યાદ રદ થઈ |

English in `en.json`; the other 9 files need the same keys, non-empty, or `tests/i18n.test.js` fails.
## 7. Acceptance criteria
- [ ] Marking a task done cancels its open reminder; it disappears from the due card and from `dueCheck`.
- [ ] Opening the app with a due reminder marks it `sent`, shows the due card/toast, and fires at most one notification.
- [ ] A hidden tab with granted permission shows an OS notification; tapping it focuses the app.
- [ ] Permission is requested only from the button; denial leaves the in-app reminder working.
- [ ] No reminder is dropped when Notification is unsupported or denied.
- [ ] `npm test` and `npm run check` pass; i18n parity holds across all 11 languages.
- [ ] No VAPID keys, no push subscription, no service-worker push listener in this change.
