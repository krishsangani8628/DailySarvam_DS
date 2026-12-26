-- DailySarvam — 0006_engine_tenant_guard.sql
-- Service engine tenant guard: a child row may only point at a parent in its own workspace,
-- and claim_next_candidate() may only ever claim a candidate of the request's own tenant.
--
-- Additive + reversible. Requires 0001 (public.is_member) and 0002 (engine tables + function).
-- Creates no tables, columns or rows; drops nothing that existed before this file.
-- Re-runnable: every constraint is dropped "if exists" before it is created.
--
-- WHAT IT CHANGES
--   1. Composite unique keys (id, workspace_id) on service_requests and service_request_candidates
--      — the targets the composite tenant FKs need.
--   2. Composite tenant FKs on all 4 child tables:
--        service_request_candidates (request_id, workspace_id)   -> service_requests (id, workspace_id)
--        call_attempts / vendor_quotes / bookings:
--          (request_id,   workspace_id) -> service_requests           (id, workspace_id)
--          (candidate_id, workspace_id) -> service_request_candidates (id, workspace_id)
--      A row whose denormalised workspace_id differs from its parent's is now rejected with
--      SQLSTATE 23503 on every insert/update, for every role (including service_role and
--      security-definer code), so the workspace-keyed RLS policies on the children can no
--      longer be fed a foreign-tenant row.
--   3. claim_next_candidate(p_request): verifies is_member(request.workspace_id), only selects
--      candidates with c.workspace_id = request.workspace_id, writes the attempt with the
--      request's workspace_id (never the candidate's), and scopes every update by workspace_id.
--      One active call per workspace is still enforced by the existing partial unique index
--      call_attempts_one_active_per_workspace (0002) plus the pre-check inside the function.
--
-- PRE-FLIGHT — run these first; every count must be 0, otherwise the ALTER below fails and the
-- transaction rolls back (nothing is damaged, but the migration does not apply). Clean the bad
-- rows, or add the FKs with `not valid` and run `validate constraint` after cleanup.
--   select count(*) from public.service_request_candidates c
--     join public.service_requests r on r.id = c.request_id where c.workspace_id <> r.workspace_id;
--   select count(*) from public.call_attempts a
--     join public.service_requests r on r.id = a.request_id where a.workspace_id <> r.workspace_id;
--   select count(*) from public.vendor_quotes q
--     join public.service_requests r on r.id = q.request_id where q.workspace_id <> r.workspace_id;
--   select count(*) from public.bookings b
--     join public.service_requests r on r.id = b.request_id where b.workspace_id <> r.workspace_id;
--   select count(*) from public.call_attempts a
--     join public.service_request_candidates c on c.id = a.candidate_id where a.workspace_id <> c.workspace_id;
--   select count(*) from public.vendor_quotes q
--     join public.service_request_candidates c on c.id = q.candidate_id where q.workspace_id <> c.workspace_id;
--   select count(*) from public.bookings b
--     join public.service_request_candidates c on c.id = b.candidate_id where b.workspace_id <> c.workspace_id;
--
-- ROLLBACK (run top to bottom; this is lossless — no data was moved):
--   -- 1. drop the 7 composite tenant FKs
--   alter table public.bookings                     drop constraint if exists bookings_request_tenant_fk;
--   alter table public.bookings                     drop constraint if exists bookings_candidate_tenant_fk;
--   alter table public.vendor_quotes                drop constraint if exists vendor_quotes_request_tenant_fk;
--   alter table public.vendor_quotes                drop constraint if exists vendor_quotes_candidate_tenant_fk;
--   alter table public.call_attempts                drop constraint if exists call_attempts_request_tenant_fk;
--   alter table public.call_attempts                drop constraint if exists call_attempts_candidate_tenant_fk;
--   alter table public.service_request_candidates   drop constraint if exists candidates_request_tenant_fk;
--   -- 2. drop the 2 composite unique keys (only possible once the FKs above are gone)
--   alter table public.service_request_candidates   drop constraint if exists candidates_id_ws_key;
--   alter table public.service_requests             drop constraint if exists service_requests_id_ws_key;
--   -- 3. restore the original function from 0002_service_engine.sql:226-274 (unscoped select,
--   --    attempt workspace copied from the candidate row). Copy that body verbatim into
--   --    create or replace function public.claim_next_candidate(p_request uuid) ... and re-run
--   --    its two grant statements.
--   -- 4. optionally drop the now-unused indexes:
--   --    drop index if exists public.service_requests_id_ws_idx;   (none created here)
--
-- NOTES
--   * The single-column FKs from 0002 (request_id -> service_requests(id), candidate_id ->
--     service_request_candidates(id), ...) are left in place; the composite FKs are additive.
--   * ADD CONSTRAINT validates existing rows and takes SHARE ROW EXCLUSIVE on the child tables,
--     so writes to those tables block briefly while this runs.
--   * Not covered here: vendors.workspace_id is nullable (shared demo catalog), so
--     candidate.vendor_id cannot get a composite tenant FK — a candidate may still reference
--     another tenant's vendor. Follow-up needs a trigger:
--     vendor.workspace_id is null or vendor.workspace_id = candidate.workspace_id.

begin;

-- ---------------------------------------------------------------- 0. drop first, so re-running is safe
-- (children before parents: the FKs depend on the composite unique keys dropped in step 2)
alter table public.bookings                   drop constraint if exists bookings_request_tenant_fk;
alter table public.bookings                   drop constraint if exists bookings_candidate_tenant_fk;
alter table public.vendor_quotes              drop constraint if exists vendor_quotes_request_tenant_fk;
alter table public.vendor_quotes              drop constraint if exists vendor_quotes_candidate_tenant_fk;
alter table public.call_attempts              drop constraint if exists call_attempts_request_tenant_fk;
alter table public.call_attempts              drop constraint if exists call_attempts_candidate_tenant_fk;
alter table public.service_request_candidates drop constraint if exists candidates_request_tenant_fk;

alter table public.service_request_candidates drop constraint if exists candidates_id_ws_key;
alter table public.service_requests           drop constraint if exists service_requests_id_ws_key;

-- ---------------------------------------------------------------- 1. tenant-carrying parent keys
alter table public.service_requests
  add constraint service_requests_id_ws_key unique (id, workspace_id);

alter table public.service_request_candidates
  add constraint candidates_id_ws_key unique (id, workspace_id);

-- ---------------------------------------------------------------- 2. composite tenant FKs
-- child.workspace_id must equal parent.workspace_id, on every insert and update
alter table public.service_request_candidates
  add constraint candidates_request_tenant_fk
  foreign key (request_id, workspace_id) references public.service_requests (id, workspace_id)
  on delete cascade;

alter table public.call_attempts
  add constraint call_attempts_request_tenant_fk
  foreign key (request_id, workspace_id) references public.service_requests (id, workspace_id)
  on delete cascade,
  add constraint call_attempts_candidate_tenant_fk
  foreign key (candidate_id, workspace_id) references public.service_request_candidates (id, workspace_id)
  on delete cascade;

alter table public.vendor_quotes
  add constraint vendor_quotes_request_tenant_fk
  foreign key (request_id, workspace_id) references public.service_requests (id, workspace_id)
  on delete cascade,
  add constraint vendor_quotes_candidate_tenant_fk
  foreign key (candidate_id, workspace_id) references public.service_request_candidates (id, workspace_id)
  on delete cascade;

alter table public.bookings
  add constraint bookings_request_tenant_fk
  foreign key (request_id, workspace_id) references public.service_requests (id, workspace_id)
  on delete cascade,
  add constraint bookings_candidate_tenant_fk
  foreign key (candidate_id, workspace_id) references public.service_request_candidates (id, workspace_id)
  on delete cascade;

-- ---------------------------------------------------------------- 3. tenant-safe claim_next_candidate
create or replace function public.claim_next_candidate(p_request uuid)
returns table (candidate_id uuid, attempt_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_workspace uuid;
  v_cand      uuid;
  v_attempt   uuid;
begin
  -- lock the request and read its tenant; the caller must be a member of that tenant
  select r.workspace_id into v_workspace
  from public.service_requests r
  where r.id = p_request
  for update;

  if v_workspace is null or not public.is_member(v_workspace) then
    raise exception 'NOT_ALLOWED';
  end if;

  -- one active call per workspace, across all requests
  -- (also enforced by the partial unique index call_attempts_one_active_per_workspace)
  if exists (select 1 from public.call_attempts a
             where a.workspace_id = v_workspace
               and a.status in ('INITIATING', 'RINGING', 'CONNECTED')) then
    return;
  end if;

  -- only candidates belonging to the request's own tenant are claimable
  select c.id into v_cand
  from public.service_request_candidates c
  where c.request_id = p_request
    and c.workspace_id = v_workspace
    and c.status = 'QUEUED'
    and c.gate_status = 'PASS'
  order by c.rank asc, c.created_at asc, c.id asc
  limit 1
  for update skip locked;

  if v_cand is null then
    update public.service_requests s
      set status = 'EXHAUSTED', updated_at = now()
      where s.id = p_request and s.workspace_id = v_workspace;
    return;
  end if;

  -- the attempt is written in the request's tenant, never the candidate's
  insert into public.call_attempts (request_id, candidate_id, vendor_id, workspace_id, status, provider)
  select c.request_id, c.id, c.vendor_id, v_workspace, 'INITIATING', 'demo'
  from public.service_request_candidates c
  where c.id = v_cand and c.workspace_id = v_workspace
  returning id into v_attempt;

  if v_attempt is null then
    raise exception 'NOT_ALLOWED';
  end if;

  update public.service_request_candidates c
    set status = 'CALL_INITIATING', updated_at = now()
    where c.id = v_cand and c.workspace_id = v_workspace;

  update public.service_requests s
    set status = 'CALLING',
        active_candidate_id = v_cand,
        active_attempt_id = v_attempt,
        updated_at = now()
    where s.id = p_request and s.workspace_id = v_workspace;

  candidate_id := v_cand;
  attempt_id := v_attempt;
  return next;
end;
$$;

revoke all on function public.claim_next_candidate(uuid) from public;
grant execute on function public.claim_next_candidate(uuid) to authenticated;

commit;
