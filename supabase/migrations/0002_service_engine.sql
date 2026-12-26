-- DailySarvam — migration 0002_service_engine
-- Service Execution Engine: service requests, vendors, candidates, sequential call
-- attempts, quotes and bookings. Source of truth: docs/architecture/docs/04 and 23.
--
-- Additive + reversible. Run after 0001_init.sql (needs public.is_member(uuid)).
--
-- ROLLBACK NOTE (run in reverse order to undo this migration):
--   drop table if exists public.bookings;
--   drop table if exists public.vendor_quotes;
--   drop table if exists public.call_attempts;
--   drop table if exists public.service_request_candidates;
--   drop table if exists public.vendors;
--   drop table if exists public.service_requests;
--   drop function if exists public.claim_next_candidate(uuid);
--   drop function if exists public.touch_updated_at();

-- ---------------------------------------------------------------- updated_at helper
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- service_requests
create table if not exists public.service_requests (
  id                  uuid primary key default gen_random_uuid(),
  workspace_id        uuid not null references public.workspaces(id) on delete cascade,
  created_by          uuid references auth.users(id) on delete set null,
  service_type        text not null check (service_type in ('plumbing', 'electrical', 'ac', 'tv', 'supplier', 'other')),
  title               text not null,
  description         text,
  locality            text,
  budget_min_inr      numeric(12, 2),
  budget_target_inr   numeric(12, 2),
  budget_max_inr      numeric(12, 2) not null check (budget_max_inr > 0),
  min_experience_years int not null default 0 check (min_experience_years between 0 and 50),
  radius_km           int not null default 10 check (radius_km between 1 and 50),
  max_attempts        int not null default 5 check (max_attempts between 1 and 20),
  window_start        timestamptz,
  window_end          timestamptz,
  status              text not null default 'READY' check (status in (
                        'DRAFT', 'NEEDS_CONFIRMATION', 'READY', 'DISCOVERING', 'SCREENING', 'CALLING',
                        'EVALUATING', 'MATCH_FOUND', 'NEEDS_USER_REVIEW', 'EXHAUSTED',
                        'BOOKING_PENDING', 'BOOKED', 'CANCELLED')),
  active_candidate_id uuid,
  active_attempt_id   uuid,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists service_requests_ws_status_idx on public.service_requests (workspace_id, status, created_at desc);

drop trigger if exists service_requests_touch on public.service_requests;
create trigger service_requests_touch before update on public.service_requests
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- vendors (test / user-provided catalog)
create table if not exists public.vendors (
  id               uuid primary key default gen_random_uuid(),
  workspace_id     uuid references public.workspaces(id) on delete cascade,  -- null = shared demo catalog
  name             text not null,
  phone_last4      text,                                                    -- never store a full number here
  service_types    text[] not null default '{}',
  locality         text,
  distance_km      numeric(6, 2),
  experience_years int not null default 0 check (experience_years between 0 and 80),
  rating           numeric(3, 2) check (rating is null or (rating >= 0 and rating <= 5)),
  review_count     int,
  is_test          boolean not null default true,
  suppressed       boolean not null default false,                          -- do-not-call
  created_by       uuid references auth.users(id) on delete set null,
  created_at       timestamptz not null default now()
);

create index if not exists vendors_ws_idx on public.vendors (workspace_id);

-- ---------------------------------------------------------------- candidates
create table if not exists public.service_request_candidates (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid not null references public.service_requests(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  vendor_id    uuid not null references public.vendors(id) on delete cascade,
  rank         int not null default 0,
  score        numeric(6, 2) not null default 0,
  gate_status  text not null default 'PENDING' check (gate_status in ('PENDING', 'PASS', 'FAIL')),
  gate_reasons jsonb not null default '[]'::jsonb,
  status       text not null default 'DISCOVERED' check (status in (
                 'DISCOVERED', 'ELIGIBILITY_CHECKED', 'QUEUED', 'CALL_INITIATING', 'CALL_ACTIVE',
                 'CALL_FINISHED', 'EVALUATING', 'MATCH', 'PARTIAL_MATCH', 'NOT_MATCH',
                 'NO_ANSWER', 'BUSY', 'FAILED', 'SKIPPED', 'NOT_CALLED_AFTER_MATCH')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (request_id, vendor_id)
);

create index if not exists candidates_request_rank_idx on public.service_request_candidates (request_id, rank);
create index if not exists candidates_ws_idx on public.service_request_candidates (workspace_id);

drop trigger if exists candidates_touch on public.service_request_candidates;
create trigger candidates_touch before update on public.service_request_candidates
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- call attempts (one active per workspace)
create table if not exists public.call_attempts (
  id           uuid primary key default gen_random_uuid(),
  request_id   uuid not null references public.service_requests(id) on delete cascade,
  candidate_id uuid not null references public.service_request_candidates(id) on delete cascade,
  vendor_id    uuid not null references public.vendors(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  status       text not null default 'INITIATING' check (status in (
                 'INITIATING', 'INITIATION_UNKNOWN', 'RINGING', 'CONNECTED',
                 'COMPLETED', 'NO_ANSWER', 'BUSY', 'FAILED', 'CANCELLED')),
  provider     text not null default 'demo' check (provider in ('demo', 'sarvam')),
  started_at   timestamptz not null default now(),
  ended_at     timestamptz,
  duration_sec int,
  outcome      jsonb not null default '{}'::jsonb,   -- structured facts only, never free-form decisions
  created_at   timestamptz not null default now()
);

-- Invariant: one workspace has at most one active call across all requests.
create unique index if not exists call_attempts_one_active_per_workspace
  on public.call_attempts (workspace_id)
  where status in ('INITIATING', 'RINGING', 'CONNECTED');

create index if not exists call_attempts_request_idx on public.call_attempts (request_id, started_at desc);

-- ---------------------------------------------------------------- quotes
create table if not exists public.vendor_quotes (
  id             uuid primary key default gen_random_uuid(),
  request_id     uuid not null references public.service_requests(id) on delete cascade,
  candidate_id   uuid not null references public.service_request_candidates(id) on delete cascade,
  vendor_id      uuid not null references public.vendors(id) on delete cascade,
  workspace_id   uuid not null references public.workspaces(id) on delete cascade,
  visit_fee_inr  numeric(12, 2) not null default 0,
  labour_inr     numeric(12, 2) not null default 0,
  materials_inr  numeric(12, 2) not null default 0,
  travel_inr     numeric(12, 2) not null default 0,
  tax_inr        numeric(12, 2) not null default 0,
  total_inr      numeric(12, 2) not null check (total_inr >= 0),
  is_fixed       boolean not null default false,
  availability   text,
  warranty       text,
  notes          text,
  created_at     timestamptz not null default now()
);

create index if not exists vendor_quotes_request_idx on public.vendor_quotes (request_id);

-- ---------------------------------------------------------------- bookings
create table if not exists public.bookings (
  id                 uuid primary key default gen_random_uuid(),
  request_id         uuid not null references public.service_requests(id) on delete cascade,
  candidate_id       uuid not null references public.service_request_candidates(id) on delete cascade,
  vendor_id          uuid not null references public.vendors(id) on delete cascade,
  workspace_id       uuid not null references public.workspaces(id) on delete cascade,
  status             text not null default 'PENDING_ADDRESS_APPROVAL' check (status in (
                       'PENDING_TERMS', 'PENDING_ADDRESS_APPROVAL', 'CONFIRMED',
                       'RESCHEDULED', 'CANCELLED', 'COMPLETED', 'DISPUTED')),
  address_released   boolean not null default false,
  address_released_at timestamptz,
  scheduled_at       timestamptz,
  agreed_total_inr   numeric(12, 2),
  terms              jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists bookings_ws_idx on public.bookings (workspace_id, created_at desc);

drop trigger if exists bookings_touch on public.bookings;
create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- RLS ON everywhere
alter table public.service_requests            enable row level security;
alter table public.vendors                     enable row level security;
alter table public.service_request_candidates  enable row level security;
alter table public.call_attempts               enable row level security;
alter table public.vendor_quotes               enable row level security;
alter table public.bookings                    enable row level security;

-- service_requests: workspace members only
drop policy if exists service_requests_member on public.service_requests;
create policy service_requests_member on public.service_requests for all
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));

-- vendors: shared demo catalog (workspace_id is null) is readable; own rows are writable
drop policy if exists vendors_select on public.vendors;
create policy vendors_select on public.vendors for select
  using (workspace_id is null or public.is_member(workspace_id));
drop policy if exists vendors_insert on public.vendors;
create policy vendors_insert on public.vendors for insert
  with check (workspace_id is not null and public.is_member(workspace_id));
drop policy if exists vendors_update on public.vendors;
create policy vendors_update on public.vendors for update
  using (workspace_id is not null and public.is_member(workspace_id))
  with check (workspace_id is not null and public.is_member(workspace_id));
drop policy if exists vendors_delete on public.vendors;
create policy vendors_delete on public.vendors for delete
  using (workspace_id is not null and public.is_member(workspace_id));

-- engine tables: workspace members only
drop policy if exists candidates_member on public.service_request_candidates;
create policy candidates_member on public.service_request_candidates for all
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));

drop policy if exists call_attempts_member on public.call_attempts;
create policy call_attempts_member on public.call_attempts for all
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));

drop policy if exists vendor_quotes_member on public.vendor_quotes;
create policy vendor_quotes_member on public.vendor_quotes for all
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));

drop policy if exists bookings_member on public.bookings;
create policy bookings_member on public.bookings for all
  using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));

-- ---------------------------------------------------------------- claim next candidate (atomic, one active call)
create or replace function public.claim_next_candidate(p_request uuid)
returns table (candidate_id uuid, attempt_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_workspace uuid;
  v_cand uuid;
  v_attempt uuid;
begin
  select workspace_id into v_workspace from public.service_requests where id = p_request for update;
  if v_workspace is null or not public.is_member(v_workspace) then
    raise exception 'NOT_ALLOWED';
  end if;

  -- one active call per workspace, across all requests
  if exists (select 1 from public.call_attempts a
             where a.workspace_id = v_workspace and a.status in ('INITIATING', 'RINGING', 'CONNECTED')) then
    return;
  end if;

  select c.id into v_cand
  from public.service_request_candidates c
  where c.request_id = p_request and c.status = 'QUEUED' and c.gate_status = 'PASS'
  order by c.rank asc
  limit 1
  for update skip locked;

  if v_cand is null then
    update public.service_requests set status = 'EXHAUSTED', updated_at = now() where id = p_request;
    return;
  end if;

  insert into public.call_attempts (request_id, candidate_id, vendor_id, workspace_id, status, provider)
  select c.request_id, c.id, c.vendor_id, c.workspace_id, 'INITIATING', 'demo'
  from public.service_request_candidates c where c.id = v_cand
  returning id into v_attempt;

  update public.service_request_candidates set status = 'CALL_INITIATING', updated_at = now() where id = v_cand;
  update public.service_requests
    set status = 'CALLING', active_candidate_id = v_cand, active_attempt_id = v_attempt, updated_at = now()
    where id = p_request;

  candidate_id := v_cand;
  attempt_id := v_attempt;
  return next;
end;
$$;

revoke all on function public.claim_next_candidate(uuid) from public;
grant execute on function public.claim_next_candidate(uuid) to authenticated;
