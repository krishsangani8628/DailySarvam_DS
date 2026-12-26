-- DailySarvam — 0006_engine_tenant_guard.sql — additive + reversible; requires 0001 (public.is_member) and 0002.
-- PRE-FLIGHT (each must be 0 rows; if not, clean data or add the FK `not valid` first):
--   select count(*) from public.service_request_candidates c join public.service_requests r on r.id=c.request_id where c.workspace_id<>r.workspace_id;  -- repeat for call_attempts, vendor_quotes, bookings
-- ROLLBACK (top-to-bottom, then re-apply the original claim_next_candidate from 0002:226-274):
--   alter table public.bookings drop constraint if exists bookings_request_tenant_fk, drop constraint if exists bookings_candidate_tenant_fk;
--   alter table public.vendor_quotes drop constraint if exists vendor_quotes_request_tenant_fk, drop constraint if exists vendor_quotes_candidate_tenant_fk;
--   alter table public.call_attempts drop constraint if exists call_attempts_request_tenant_fk, drop constraint if exists call_attempts_candidate_tenant_fk;
--   alter table public.service_request_candidates drop constraint if exists candidates_request_tenant_fk, drop constraint if exists candidates_id_ws_key;
--   alter table public.service_requests drop constraint if exists service_requests_id_ws_key;

-- 1. tenant-carrying parent keys (composite-FK targets)
alter table public.service_requests           add constraint service_requests_id_ws_key unique (id, workspace_id);
alter table public.service_request_candidates add constraint candidates_id_ws_key     unique (id, workspace_id);

-- 2. child.workspace_id must equal parent.workspace_id, enforced on every insert/update
alter table public.service_request_candidates add constraint candidates_request_tenant_fk
  foreign key (request_id, workspace_id) references public.service_requests (id, workspace_id) on delete cascade;
alter table public.call_attempts
  add constraint call_attempts_request_tenant_fk   foreign key (request_id, workspace_id)   references public.service_requests (id, workspace_id) on delete cascade,
  add constraint call_attempts_candidate_tenant_fk foreign key (candidate_id, workspace_id) references public.service_request_candidates (id, workspace_id) on delete cascade;
alter table public.vendor_quotes
  add constraint vendor_quotes_request_tenant_fk   foreign key (request_id, workspace_id)   references public.service_requests (id, workspace_id) on delete cascade,
  add constraint vendor_quotes_candidate_tenant_fk foreign key (candidate_id, workspace_id) references public.service_request_candidates (id, workspace_id) on delete cascade;
alter table public.bookings
  add constraint bookings_request_tenant_fk   foreign key (request_id, workspace_id)   references public.service_requests (id, workspace_id) on delete cascade,
  add constraint bookings_candidate_tenant_fk foreign key (candidate_id, workspace_id) references public.service_request_candidates (id, workspace_id) on delete cascade;

-- 3. claim_next_candidate: candidate must belong to the request's tenant (see proposal (b))
create or replace function public.claim_next_candidate(p_request uuid)
returns table (candidate_id uuid, attempt_id uuid)
language plpgsql security definer set search_path = public
as $$
declare
  v_workspace uuid; v_cand uuid; v_attempt uuid;
begin
  select workspace_id into v_workspace from public.service_requests where id = p_request for update;
  if v_workspace is null or not public.is_member(v_workspace) then
    raise exception 'NOT_ALLOWED';
  end if;
  if exists (select 1 from public.call_attempts a
             where a.workspace_id = v_workspace and a.status in ('INITIATING', 'RINGING', 'CONNECTED')) then
    return;
  end if;
  select c.id into v_cand
  from public.service_request_candidates c
  where c.request_id = p_request
    and c.workspace_id = v_workspace
    and c.status = 'QUEUED' and c.gate_status = 'PASS'
  order by c.rank asc
  limit 1
  for update skip locked;
  if v_cand is null then
    update public.service_requests set status = 'EXHAUSTED', updated_at = now()
      where id = p_request and workspace_id = v_workspace;
    return;
  end if;
  insert into public.call_attempts (request_id, candidate_id, vendor_id, workspace_id, status, provider)
  select c.request_id, c.id, c.vendor_id, v_workspace, 'INITIATING', 'demo'
  from public.service_request_candidates c
  where c.id = v_cand and c.workspace_id = v_workspace
  returning id into v_attempt;
  update public.service_request_candidates set status = 'CALL_INITIATING', updated_at = now()
    where id = v_cand and workspace_id = v_workspace;
  update public.service_requests
    set status = 'CALLING', active_candidate_id = v_cand, active_attempt_id = v_attempt, updated_at = now()
    where id = p_request and workspace_id = v_workspace;
  candidate_id := v_cand;
  attempt_id := v_attempt;
  return next;
end;
$$;

revoke all on function public.claim_next_candidate(uuid) from public;
grant execute on function public.claim_next_candidate(uuid) to authenticated;
