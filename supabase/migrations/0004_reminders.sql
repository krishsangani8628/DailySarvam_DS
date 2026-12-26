-- DailySarvam — migration 0004_reminders
-- In-app reminders (docs/architecture Phase 4: tasks, reminders, follow-up) and the
-- vendor source-evidence column used by the candidate list.
--
-- Additive + reversible. Run after 0003_memory.sql (uses touch_updated_at()).
--
-- ROLLBACK NOTE:
--   drop table if exists public.reminders;
--   alter table public.vendors drop column if exists source;

create table if not exists public.reminders (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references public.workspaces(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete set null,
  commitment_id uuid references public.commitments(id) on delete cascade,
  title         text not null,
  remind_at     timestamptz not null,
  channel       text not null default 'in_app' check (channel in ('in_app')),
  status        text not null default 'scheduled' check (status in ('scheduled', 'sent', 'snoozed', 'cancelled')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists reminders_ws_time_idx on public.reminders (workspace_id, status, remind_at);
create index if not exists reminders_commitment_idx on public.reminders (commitment_id);

drop trigger if exists reminders_touch on public.reminders;
create trigger reminders_touch before update on public.reminders
  for each row execute function public.touch_updated_at();

alter table public.reminders enable row level security;

drop policy if exists reminders_member on public.reminders;
create policy reminders_member on public.reminders for all
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));

-- where a vendor record came from (never invented: the UI shows it as a claim)
alter table public.vendors add column if not exists source text not null default 'test_catalog';
