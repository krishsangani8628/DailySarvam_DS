-- DailySarvam — migration 0005_quota_guard
--
-- Closes the api_usage quota hole (docs/patches/01-quota-rls.md).
-- 0001_init.sql:159-162 gave the caller write access to its own quota row
--   create policy au_insert_own on public.api_usage for insert with check (user_id = auth.uid());
--   create policy au_update_own on public.api_usage for update using (user_id = auth.uid()) with check (user_id = auth.uid());
-- and api/sarvam-proxy.js wrote {user_id, day, calls: used + 1} with the caller's JWT, so a
-- signed-in user could PATCH {"calls":0} through PostgREST and reset the 50/day quota.
--
-- After this migration the counter can only be changed by public.consume_api_call(), a
-- SECURITY DEFINER function that charges one call atomically (single insert … on conflict
-- do update … where calls < limit … returning statement, no read-then-write race). The proxy
-- calls it as POST {SUPABASE_URL}/rest/v1/rpc/consume_api_call with the user's JWT.
--
-- Additive + reversible. Run after 0001_init.sql (and after 0004_reminders.sql).
-- Same table, same primary key (user_id, day), same column: no backfill needed.
--
-- ROLLBACK (this re-opens the hole — roll back only together with api/sarvam-proxy.js to the
-- previous readUsage/bumpUsage version, never this migration alone):
--   drop function if exists public.consume_api_call(int);
--   drop policy if exists au_insert_own on public.api_usage;
--   create policy au_insert_own on public.api_usage for insert with check (user_id = auth.uid());
--   drop policy if exists au_update_own on public.api_usage;
--   create policy au_update_own on public.api_usage for update using (user_id = auth.uid()) with check (user_id = auth.uid());
--
-- au_select_own (0001_init.sql:157-158) stays: a user may still read its own counter row.

-- ------------------------------------------------------------------ 1) close the write hole
-- No client role may insert into or update api_usage any more; only the function below can.
drop policy if exists au_insert_own on public.api_usage;
drop policy if exists au_update_own on public.api_usage;
-- defensive: 0001 has no delete policy, but a stray one would let a user erase their row
drop policy if exists au_delete_own on public.api_usage;

-- ------------------------------------------------------------------ 2) atomic charge
-- Returns one row: allowed (this call was charged), used (calls today, IST day), lim (the
-- effective limit). When the limit is reached nothing is written and allowed = false.
-- auth.uid() is null for anon / service contexts → allowed = false, nothing written.
create or replace function public.consume_api_call(p_limit int)
returns table (allowed boolean, used int, lim int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid  uuid := auth.uid();
  v_day  date := (now() at time zone 'Asia/Kolkata')::date;   -- IST calendar day
  v_lim  int  := case when coalesce(p_limit, 0) > 0 then p_limit else 50 end;
  v_used int;
begin
  if v_uid is null then
    return query select false, 0, v_lim;
    return;
  end if;

  insert into public.api_usage as au (user_id, day, calls)
  values (v_uid, v_day, 1)
  on conflict (user_id, day) do update set calls = au.calls + 1
  where au.calls < v_lim
  returning au.calls into v_used;

  if v_used is not null then
    -- charged: 1 … v_lim
    return query select true, v_used, v_lim;
  else
    -- limit already reached: report the stored count (or the limit if the row is gone)
    select au.calls into v_used from public.api_usage au where au.user_id = v_uid and au.day = v_day;
    return query select false, coalesce(v_used, v_lim), v_lim;
  end if;
end;
$$;

-- ------------------------------------------------------------------ 3) grants
-- Only signed-in users may charge a call; anon (and PUBLIC) must not.
revoke all on function public.consume_api_call(int) from public;
revoke all on function public.consume_api_call(int) from anon;
grant execute on function public.consume_api_call(int) to authenticated;
