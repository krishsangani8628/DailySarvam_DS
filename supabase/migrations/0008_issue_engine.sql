-- DailySarvam — migration 0008_issue_engine
--
-- The universal issue engine: the product's central unit is an everyday ISSUE
-- (not a task, not an expense). One flexible, versioned model serves home
-- repairs, society complaints, small-business commitments and any new problem
-- type; specialised fields live in issues.details (jsonb), so no new table is
-- needed for a new problem category.
--
-- Additive + reversible. Run after 0007_reminder_guards.sql.
-- No existing table, column or policy is touched, and no existing row is
-- rewritten: commitments (0001) keep working exactly as before.
--
-- ROLLBACK (run in reverse order to undo this migration):
--   drop trigger if exists issue_events_immutable on public.issue_events;
--   drop trigger if exists issues_touch_updated_at on public.issues;
--   drop function if exists public.issue_events_block_mutation();
--   drop function if exists public.touch_updated_at();
--   drop table if exists public.issue_documents;
--   drop table if exists public.issue_parties;
--   drop table if exists public.issue_costs;
--   drop table if exists public.issue_commitments;
--   drop table if exists public.issue_events;
--   drop table if exists public.issues;
--
-- (Nothing is dropped by this file; the rollback above is run manually and only
-- deliberately. Deleting the issues table would delete the user's issue history,
-- so take a backup first.)

-- ---------------------------------------------------------------- 1) issues
-- One row per everyday problem. status is the lifecycle stage (see js/issue-engine.js
-- STATUS); the check keeps a typo from ever reaching the database.
create table if not exists public.issues (
  id                  uuid primary key default gen_random_uuid(),
  workspace_id        uuid not null references public.workspaces(id) on delete cascade,
  owner_id            uuid references auth.users(id) on delete set null,
  category            text not null default 'other',
  title               text not null check (char_length(btrim(title)) between 1 and 200),
  description         text,
  lang                text not null default 'gu',
  location            text,
  reported_at         timestamptz not null default now(),
  urgency             text not null default 'normal' check (urgency in ('low', 'normal', 'high', 'urgent')),
  status              text not null default 'REPORTED' check (status in (
                        'REPORTED', 'UNDERSTANDING', 'DETAILS_REQUIRED', 'NEXT_ACTION_IDENTIFIED',
                        'RESPONSIBILITY_ASSIGNED', 'COMMITMENT_RECORDED', 'ACTION_IN_PROGRESS',
                        'FOLLOW_UP_REQUIRED', 'RESOLUTION_PROPOSED', 'USER_VERIFICATION', 'CLOSED',
                        'ON_HOLD', 'DISPUTED', 'ESCALATION_REQUIRED', 'REOPENED', 'CANCELLED')),
  responsible_party   text,
  responsible_user_id uuid references auth.users(id) on delete set null,
  next_action         text,
  next_action_due     timestamptz,
  follow_up_at        timestamptz,
  estimated_cost      numeric(12, 2) check (estimated_cost is null or estimated_cost >= 0),
  approved_cost       numeric(12, 2) check (approved_cost is null or approved_cost >= 0),
  actual_cost         numeric(12, 2) check (actual_cost is null or actual_cost >= 0),
  currency            text not null default 'INR',
  resolution_notes    text,
  closure_confirmed_by uuid references auth.users(id) on delete set null,
  closure_confirmed_at timestamptz,
  reopened_count      int not null default 0 check (reopened_count >= 0),
  parent_issue_id     uuid references public.issues(id) on delete set null,
  details             jsonb not null default '{}'::jsonb,
  created_by          uuid references auth.users(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists issues_ws_status_idx  on public.issues (workspace_id, status);
create index if not exists issues_ws_followup_idx on public.issues (workspace_id, follow_up_at);
create index if not exists issues_ws_category_idx on public.issues (workspace_id, category);

-- A closed issue must carry the user's own confirmation: the rule "an issue is
-- not resolved until the user confirms" is enforced here, not only in the UI.
alter table public.issues drop constraint if exists issues_closed_needs_confirmation;
alter table public.issues add constraint issues_closed_needs_confirmation
  check (status <> 'CLOSED' or closure_confirmed_at is not null);

-- ---------------------------------------------------------------- 2) issue_events (immutable)
-- Append-only event history. Every important change is an event: the current
-- row on public.issues is a projection of these events. Nothing here is ever
-- updated or deleted, so an earlier promise or price is never silently rewritten.
create table if not exists public.issue_events (
  id           uuid primary key default gen_random_uuid(),
  issue_id     uuid not null references public.issues(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  type         text not null,
  actor_id     uuid references auth.users(id) on delete set null,
  payload      jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

create index if not exists issue_events_issue_idx on public.issue_events (issue_id, created_at);
create index if not exists issue_events_ws_idx    on public.issue_events (workspace_id, created_at desc);

create or replace function public.issue_events_block_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'ISSUE_EVENTS_IMMUTABLE: an issue event cannot be changed or deleted';
end;
$$;

drop trigger if exists issue_events_immutable on public.issue_events;
create trigger issue_events_immutable
  before update or delete on public.issue_events
  for each row execute function public.issue_events_block_mutation();

-- ---------------------------------------------------------------- 3) issue_commitments
-- A promise is not a reminder: who promised what, by when, on what evidence,
-- and what happens if it is not kept. "promised" + a past due_at = overdue,
-- computed by the app (never silently turned into "fulfilled").
create table if not exists public.issue_commitments (
  id            uuid primary key default gen_random_uuid(),
  issue_id      uuid not null references public.issues(id) on delete cascade,
  workspace_id  uuid not null references public.workspaces(id) on delete cascade,
  made_by       text not null check (char_length(btrim(made_by)) between 1 and 120),
  promise       text not null check (char_length(btrim(promise)) between 1 and 400),
  promised_at   timestamptz not null default now(),
  due_at        timestamptz,
  evidence      text,
  fallback_plan text,
  status        text not null default 'promised' check (status in ('promised', 'fulfilled', 'broken', 'cancelled')),
  fulfilled_at  timestamptz,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists issue_commitments_issue_idx on public.issue_commitments (issue_id, due_at);
create index if not exists issue_commitments_ws_idx    on public.issue_commitments (workspace_id, status);

-- ---------------------------------------------------------------- 4) issue_costs
-- Quotes and revised quotes are separate rows (a price change is history, not an
-- overwrite). approved / invoice / payment / refund are separate kinds too, so a
-- promised payment can never be read as a received one.
create table if not exists public.issue_costs (
  id           uuid primary key default gen_random_uuid(),
  issue_id     uuid not null references public.issues(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  kind         text not null check (kind in ('quote', 'revised_quote', 'approved', 'invoice', 'payment', 'refund')),
  amount       numeric(12, 2) not null check (amount >= 0),
  currency     text not null default 'INR',
  note         text,
  document_ref text,
  recorded_by  uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists issue_costs_issue_idx on public.issue_costs (issue_id, created_at);

-- ---------------------------------------------------------------- 5) issue_parties
-- The people and organisations an issue involves (technician, plumber, society
-- manager, supplier, customer). Contact details are what the user recorded —
-- never a generated or "verified" listing.
create table if not exists public.issue_parties (
  id           uuid primary key default gen_random_uuid(),
  issue_id     uuid not null references public.issues(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name         text not null check (char_length(btrim(name)) between 1 and 120),
  role         text,
  phone        text,
  org          text,
  note         text,
  created_at   timestamptz not null default now()
);

create index if not exists issue_parties_issue_idx on public.issue_parties (issue_id);

-- ---------------------------------------------------------------- 6) issue_documents
-- A bill, quotation, photo or complaint reference attached to an issue, with
-- what the Document AI extraction read out of it and whether the user confirmed
-- those numbers. The file itself stays on the user's device; only the fields the
-- user confirmed are stored here.
create table if not exists public.issue_documents (
  id           uuid primary key default gen_random_uuid(),
  issue_id     uuid not null references public.issues(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  kind         text not null default 'other' check (kind in ('quotation', 'bill', 'invoice', 'receipt', 'payment_proof', 'service_report', 'complaint', 'photo', 'other')),
  file_name    text,
  mime         text,
  size_bytes   int check (size_bytes is null or size_bytes >= 0),
  extracted    jsonb not null default '{}'::jsonb,
  confidence   numeric(4, 3) check (confidence is null or (confidence >= 0 and confidence <= 1)),
  confirmed    boolean not null default false,
  confirmed_by uuid references auth.users(id) on delete set null,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists issue_documents_issue_idx on public.issue_documents (issue_id);

-- ---------------------------------------------------------------- 7) updated_at helper
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists issues_touch_updated_at on public.issues;
create trigger issues_touch_updated_at
  before update on public.issues
  for each row execute function public.touch_updated_at();

drop trigger if exists issue_commitments_touch_updated_at on public.issue_commitments;
create trigger issue_commitments_touch_updated_at
  before update on public.issue_commitments
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- 8) RLS ON everywhere
alter table public.issues            enable row level security;
alter table public.issue_events      enable row level security;
alter table public.issue_commitments enable row level security;
alter table public.issue_costs       enable row level security;
alter table public.issue_parties     enable row level security;
alter table public.issue_documents   enable row level security;

-- issues: workspace members only (the same gate as commitments in 0001_init.sql)
drop policy if exists issues_select_member on public.issues;
create policy issues_select_member on public.issues for select using (public.is_member(workspace_id));
drop policy if exists issues_insert_member on public.issues;
create policy issues_insert_member on public.issues for insert with check (public.is_member(workspace_id));
drop policy if exists issues_update_member on public.issues;
create policy issues_update_member on public.issues for update
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
drop policy if exists issues_delete_member on public.issues;
create policy issues_delete_member on public.issues for delete using (public.is_member(workspace_id));

-- issue_events: members may read and append; there is NO update or delete policy,
-- and the trigger above rejects both even for a direct SQL call.
drop policy if exists issue_events_select_member on public.issue_events;
create policy issue_events_select_member on public.issue_events for select using (public.is_member(workspace_id));
drop policy if exists issue_events_insert_member on public.issue_events;
create policy issue_events_insert_member on public.issue_events for insert with check (public.is_member(workspace_id));

-- issue_commitments
drop policy if exists issue_commitments_select_member on public.issue_commitments;
create policy issue_commitments_select_member on public.issue_commitments for select using (public.is_member(workspace_id));
drop policy if exists issue_commitments_insert_member on public.issue_commitments;
create policy issue_commitments_insert_member on public.issue_commitments for insert with check (public.is_member(workspace_id));
drop policy if exists issue_commitments_update_member on public.issue_commitments;
create policy issue_commitments_update_member on public.issue_commitments for update
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
drop policy if exists issue_commitments_delete_member on public.issue_commitments;
create policy issue_commitments_delete_member on public.issue_commitments for delete using (public.is_member(workspace_id));

-- issue_costs
drop policy if exists issue_costs_select_member on public.issue_costs;
create policy issue_costs_select_member on public.issue_costs for select using (public.is_member(workspace_id));
drop policy if exists issue_costs_insert_member on public.issue_costs;
create policy issue_costs_insert_member on public.issue_costs for insert with check (public.is_member(workspace_id));
drop policy if exists issue_costs_update_member on public.issue_costs;
create policy issue_costs_update_member on public.issue_costs for update
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
drop policy if exists issue_costs_delete_member on public.issue_costs;
create policy issue_costs_delete_member on public.issue_costs for delete using (public.is_member(workspace_id));

-- issue_parties
drop policy if exists issue_parties_select_member on public.issue_parties;
create policy issue_parties_select_member on public.issue_parties for select using (public.is_member(workspace_id));
drop policy if exists issue_parties_insert_member on public.issue_parties;
create policy issue_parties_insert_member on public.issue_parties for insert with check (public.is_member(workspace_id));
drop policy if exists issue_parties_update_member on public.issue_parties;
create policy issue_parties_update_member on public.issue_parties for update
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
drop policy if exists issue_parties_delete_member on public.issue_parties;
create policy issue_parties_delete_member on public.issue_parties for delete using (public.is_member(workspace_id));

-- issue_documents
drop policy if exists issue_documents_select_member on public.issue_documents;
create policy issue_documents_select_member on public.issue_documents for select using (public.is_member(workspace_id));
drop policy if exists issue_documents_insert_member on public.issue_documents;
create policy issue_documents_insert_member on public.issue_documents for insert with check (public.is_member(workspace_id));
drop policy if exists issue_documents_update_member on public.issue_documents;
create policy issue_documents_update_member on public.issue_documents for update
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
drop policy if exists issue_documents_delete_member on public.issue_documents;
create policy issue_documents_delete_member on public.issue_documents for delete using (public.is_member(workspace_id));
