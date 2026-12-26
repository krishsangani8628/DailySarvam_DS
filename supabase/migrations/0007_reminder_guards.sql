-- DailySarvam — migration 0007_reminder_guards (additive + reversible; run after 0004_reminders.sql)
--
-- Purpose: one OPEN reminder per commitment (docs/patches/07-reminders-fixes.md, finding (a)).
-- A re-save or an offline-queue replay can insert the same reminder twice; this partial unique
-- index makes the second insert fail with SQLSTATE 23505, which the existing best-effort
-- try/catch around the reminder insert already swallows. Because the index is partial, a
-- 'sent' or 'cancelled' row never blocks a fresh 'scheduled' one for the same commitment.
--
-- original_remind_at: the pre-snooze remind_at, set once by snooze() in js/reminders.js and
-- persisted with the reminder row (finding (d)).
--
-- PRE-CHECK — run this first; it must return 0 rows. If it returns rows, cancel the older
-- duplicates (update public.reminders set status = 'cancelled' where id = ...) before applying,
-- otherwise create unique index will fail:
--   select commitment_id, count(*)
--     from public.reminders
--    where commitment_id is not null and status in ('scheduled', 'snoozed')
--    group by 1 having count(*) > 1;
--
-- ROLLBACK NOTE:
--   drop index if exists public.reminders_one_open_per_commitment;
--   alter table public.reminders drop column if exists original_remind_at;

create unique index if not exists reminders_one_open_per_commitment
  on public.reminders (commitment_id)
  where commitment_id is not null and status in ('scheduled', 'snoozed');   -- one OPEN reminder per commitment

alter table public.reminders add column if not exists original_remind_at timestamptz;  -- pre-snooze time
