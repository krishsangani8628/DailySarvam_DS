# Build spec — recurring tasks / payments

## 1. Rule model (no new column)
Stored in `commitments.meta.recurrence` (jsonb already on `commitments`): `{ "freq": "daily"|"weekly"|"monthly"|"interval", "interval": 1, "weekday": 0-6, "day": 1-31|"last", "anchor": "YYYY-MM-DD", "series_id": "<uuid>", "prev_id": "<uuid>" }`
- `anchor` = IST date of the row that started the series; `series_id` = first row's id, copied to every occurrence; `prev_id` = the row it was generated from.
- `daily` every day · `weekly` same `weekday` as `anchor` (0=Sun) · `monthly` same `day` as `anchor`, clamped per occurrence · `interval` every N days (N≥1) from `anchor`.
- Additive only: `meta` is already read/written (`js/commitments.js`, `toInsert` in `js/app.js`). Optional reversible `supabase/migrations/0005_recurrence.sql`: `create index if not exists commitments_recurrence_idx on public.commitments (workspace_id, ((meta->'recurrence'->>'series_id'))) where meta ? 'recurrence';` — no column, nothing else.

## 2. Pure function — new file `js/recurring.js`
`export function nextOccurrence(rule, fromDate)` — no DOM, no deps. `fromDate` is `'YYYY-MM-DD'` or a Date; returns the first occurrence **strictly after** it as `'YYYY-MM-DD'`, or `null` for an invalid rule/date.
- Date math on UTC calendar fields (`Date.UTC`, `getUTC*`, `daysInMonth`, `addDays`) so host TZ never shifts a day. IST is DST-free (UTC+5:30 year-round) — no DST branch, no `Intl` lookup.
- `toDueAt(dateStr, time='10:00')` → `new Date(dateStr+'T'+time+':00+05:30').toISOString()` (matches `#pay-form`'s `T10:00:00`).

## 3. Edge cases
- Month-end: `day: 31` in a 30-day month → 30; in Feb → 28, or 29 in a leap year; `day: "last"` → last day. The rule keeps `day: 31`; clamping never rewrites the rule.
- Leap year: Feb 29 handled by `daysInMonth`; `interval` across Feb 29 counts real days.
- Weekly with missing `weekday` derives it from `anchor`; `interval` with `fromDate < anchor` returns `anchor`, else `anchor + ceil(diff/N)*N` days.
- Never returns a date ≤ `fromDate`.

## 4. When the next row is created
Only after the user marks the row done — hook the `db.updateCommitment(id, { status: 'done' })` path and the `verified` path (~line 647) in `js/app.js`:
1. `if (row.meta?.recurrence)` → `next = nextOccurrence(rule, istDate(row.due_at))`; stop if `null`.
2. Guard: skip if a commitment exists with `meta->'recurrence'->>'prev_id' = row.id` (double-tap / offline replay).
3. `insertCommitments([{ ...row, id: undefined, due_at: toDueAt(next, timeOfDay(row.due_at)), status: 'pending', meta: { ...row.meta, recurrence: { ...rule, anchor: next, prev_id: row.id } } }])`.
4. The completed row keeps `status: 'done'` and its own `meta.recurrence`. No cron, no server job.

## 5. Reminder per occurrence
Reuse `remindersForCommitments([newRow], now)` (`js/reminders.js`) and insert its result — `remind_at = due_at`, `channel: 'in_app'`, `status: 'scheduled'`. Extend it to accept `kind: 'payment'` when `meta.recurrence` is present (today it is task-only). On series delete/cancel: `update reminders set status='cancelled' where commitment_id = … and status in ('scheduled','snoozed')`.

## 6. UI
- A `<select name="repeat">` (`none|daily|weekly|monthly|interval`, default `none`) in the **confirm sheet** (`openConfirmSheet`, read in the `read` map ~line 440, written into `meta.recurrence`) and in the **payment/task form** (`#pay-form` ~line 726 and the task form). `interval` reveals a number input (2–365).
- On save, build the rule with `anchor` = due date (IST) and `series_id` = the new row id (client-side uuid or a follow-up `updateCommitment`).
- Repeating rows show a small repeat badge (e.g. `દરરોજ`) beside the due badge in `commitmentCard` / `paymentCard`.

## 7. i18n keys (add to every `i18n/*.json`; Gujarati values)
`repeat` `પુનરાવર્તન` · `repeat_none` `એક વાર જ` · `repeat_daily` `દરરોજ` · `repeat_weekly` `દર અઠવાડિયે` · `repeat_monthly` `દર મહિને (આ તારીખે)` · `repeat_interval` `દર N દિવસે` · `repeat_interval_hint` `કેટલા દિવસે? (2–365)` · `repeat_day_of_month` `મહિનાની તારીખ` · `repeat_next_created` `આગલી વાર બનાવી દીધી`

## 8. Tests — `tests/recurring.test.js` (`node:test`, 6 cases)
1. `daily`: `'2026-12-26' → '2026-12-27'`; month rollover `'2026-12-31' → '2027-01-01'`.
2. `weekly`: weekday preserved across a month boundary; missing `weekday` falls back to `anchor`.
3. `monthly` day 31: `'2026-01-31' → '2026-02-28'`, `'2027-01-31' → '2027-02-28'`, leap `'2028-01-31' → '2028-02-29'`; `day:'last'` → `'2026-02-28'`.
4. `interval` N=10: crosses a month and Feb 29 correctly; `fromDate < anchor` returns `anchor`; result always `> fromDate`.
5. Invalid rule / bad date → `null`; `toDueAt('2026-12-27') === '2026-12-27T04:30:00.000Z'` (10:00 IST) under any host TZ.
6. Reminder + row creation: a recurring `payment` yields one reminder with `remind_at === due_at`; completing a recurring task inserts exactly one pending row with `prev_id` set (guard blocks a second).

## 9. Acceptance criteria
- A task/payment saved with a repeat value persists the rule in `commitments.meta.recurrence`; no new DB column.
- Marking it done creates exactly one new `pending` row dated by `nextOccurrence`, same `series_id`, plus one `scheduled` reminder at its `due_at`.
- Month-end and leap-year dates follow §3; all six tests pass and `tests/reminders.test.js` still passes.
- Selector and badge render in Gujarati from the i18n keys (English in `en.json`); rows without `meta.recurrence` behave exactly as today.
