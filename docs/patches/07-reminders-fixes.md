# 07 — Reminder guards: fix proposal
Clone `krishsangani8628/DailySarvam_DS` @ `60ea04b` (2026-12-26), read-only, nothing pushed. Baseline `node --test tests/` = 80/80 pass; the patched `js/reminders.js` below was applied in a scratch copy and still passes 80/80. The SQL was not executed (no Postgres server in the sandbox).
## (a) `supabase/migrations/0007_reminder_guards.sql` — new file, additive + reversible
```sql
-- DailySarvam — migration 0007_reminder_guards (additive + reversible; run after 0004_reminders.sql)
-- ROLLBACK NOTE:  drop index if exists public.reminders_one_open_per_commitment;
--                 alter table public.reminders drop column if exists original_remind_at;
create unique index if not exists reminders_one_open_per_commitment on public.reminders (commitment_id)
  where commitment_id is not null and status in ('scheduled', 'snoozed');   -- one OPEN reminder per commitment
alter table public.reminders add column if not exists original_remind_at timestamptz;  -- pre-snooze time, see (d)
```
Pre-check before applying (must return 0 rows; else cancel the older duplicate first): `select commitment_id, count(*) from public.reminders where commitment_id is not null and status in ('scheduled','snoozed') group by 1 having count(*) > 1;` — Effect: a duplicate insert now raises `23505`, the existing best-effort `try/catch` at js/app.js:456-460 swallows it, and because the index is partial a `sent`/`cancelled` row never blocks a fresh `scheduled` one for the same commitment. Optional guard test: read the file in `tests/security.test.js` style and assert the `create unique index … where commitment_id is not null and status in ('scheduled', 'snoozed')` text is present.
## (b) `js/app.js` — marking a task done also closes its reminder
js/app.js:9 → `import { remindersForCommitments, dueReminders, snooze, openRemindersFor } from './reminders.js';`
BEFORE — js/app.js:634-638:
```js
    const doneBtn = e.target.closest('[data-done]');
    if (doneBtn) {
      try { await db.updateCommitment(doneBtn.dataset.done, { status: 'done' }); renderDashboard(); } catch { toast(t('error_generic')); }
      return;
    }
```
AFTER:
```js
    const doneBtn = e.target.closest('[data-done]');
    if (doneBtn) {
      try {
        await db.updateCommitment(doneBtn.dataset.done, { status: 'done' });
        for (const r of openRemindersFor(rems, doneBtn.dataset.done)) await db.reminders.update(r.id, { status: 'cancelled' });
        renderDashboard();
      } catch { toast(t('error_generic')); }
      return;
    }
```
`rems` is already in scope (js/app.js:550). `'cancelled'`, not `'sent'`, because the task list never showed the reminder; the `[data-rem-done]` path at js/app.js:621 keeps `'sent'`. Mirror the same single line into the `[data-done]` handler at js/workspace.js:129.
## (c) Reminders for the manual task form and the money payment form
Root cause: only `openVoiceSheet` (js/app.js:456-460) builds reminders; `#ws-task-form` (js/workspace.js:114-126) and `#pay-form` (js/app.js:757-770) never do, and `remindersForCommitments` (js/reminders.js:7-24) also drops `kind: 'payment'`. js/reminders.js:6-24 → replace with:
```js
export function reminderFor(row, now = new Date()) {  // task, or a payment, with a due date
  if (!row || !row.id || !row.due_at || (row.kind !== 'task' && row.kind !== 'payment')) return null;
  const at = new Date(row.due_at);
  if (Number.isNaN(at.getTime()) || at.getTime() < now.getTime() - 24 * 3600 * 1000) return null; // long-past needs no ping
  return { workspace_id: row.workspace_id, commitment_id: row.id, title: String(row.title || 'કામ').slice(0, 120), remind_at: at.toISOString(), channel: 'in_app', status: 'scheduled' };
}
export const remindersForCommitments = (rows, now = new Date()) => (rows || []).map((r) => reminderFor(r, now)).filter(Boolean);
export const openRemindersFor = (list, id) => !id ? [] : (list || []).filter((r) => r.commitment_id === id && (r.status === 'scheduled' || r.status === 'snoozed'));
```
js/workspace.js:124 and js/app.js:767 (`#pay-form` submit) → `const res = await db.insertCommitments([row]);` then the same 2-line best-effort block as js/app.js:457-459: `try { const rems = remindersForCommitments((res && res.data) || [], new Date()); if (rems.length) await db.reminders.insert(rems); } catch { /* best-effort */ }`; add `remindersForCommitments` to a js/reminders.js import at the top of js/workspace.js (it currently imports none).
Offline: `flushQueue` (js/supabase.js:89-102) inserts queued commitments and never reminders, and `insertCommitments` returns `{ data: null, queued: true }` (js/supabase.js:187) so nothing is built — change `.insert(q)` there to `.insert(q).select()` and run the same block on the returned rows.
## (d) Snooze keeps the original `remind_at` — js/reminders.js:44-46:
```diff
-  return { ...reminder, status: 'snoozed', remind_at: new Date(now.getTime() + minutes * 60000).toISOString() };
+  return { ...reminder, status: 'snoozed', original_remind_at: reminder.original_remind_at || reminder.remind_at, // set once
+    remind_at: new Date(now.getTime() + minutes * 60000).toISOString() };
```
It persists because js/app.js:628 hands the whole object to `db.reminders.update` (column from (a)) and local mode does `Object.assign` (js/supabase.js:326-331), so it works offline too.
## (e) Tests — add to `tests/reminders.test.js` (import `reminderFor, openRemindersFor` from `../js/reminders.js`)
```js
test('reminderFor: payment with a due date gets one; expense or no-id does not', () => {
  assert.equal(reminderFor({ id: 'p1', kind: 'payment', title: 'ભાડું', due_at: '2026-12-27T04:30:00.000Z', workspace_id: 'w1' }, NOW).commitment_id, 'p1');
  assert.equal(reminderFor({ id: 'e1', kind: 'expense', due_at: '2026-12-27T04:30:00.000Z', workspace_id: 'w1' }, NOW), null);
  assert.equal(reminderFor({ kind: 'task', due_at: '2026-12-27T04:30:00.000Z' }, NOW), null); });
test('snooze keeps the first remind_at across two snoozes', () => {
  const s1 = snooze({ id: 'r1', status: 'scheduled', remind_at: '2026-12-26T09:00:00.000Z' }, 30, NOW);
  const s2 = snooze(s1, 30, new Date('2026-12-26T10:30:00.000Z'));
  assert.equal(s2.original_remind_at, '2026-12-26T09:00:00.000Z'); assert.equal(s2.remind_at, '2026-12-26T11:00:00.000Z'); });
test('openRemindersFor returns only the open reminders of that commitment', () => {
  const list = [{ id: 'a', commitment_id: 'c1', status: 'scheduled' }, { id: 'b', commitment_id: 'c1', status: 'sent' }, { id: 'c', commitment_id: 'c2', status: 'snoozed' }, { id: 'd', commitment_id: null, status: 'scheduled' }];
  assert.deepEqual(openRemindersFor(list, 'c1').map((r) => r.id), ['a']); assert.deepEqual(openRemindersFor(list, null), []); });
```
