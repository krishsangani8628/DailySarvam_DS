# 01 — Quota guard: atomic server-side counter (api_usage RLS hole)

**Finding.** `supabase/migrations/0001_init.sql:159-162` gives the caller write access to its own quota row: `create policy au_insert_own on public.api_usage for insert with check (user_id = auth.uid());` (:160) and `create policy au_update_own on public.api_usage for update using (user_id = auth.uid()) with check (user_id = auth.uid());` (:162). `api/sarvam-proxy.js:149` reads `/rest/v1/api_usage?...&select=calls`, and `:158-161` upserts `{user_id, day, calls: quota.used + 1}` with the caller's JWT. So a user can `PATCH {"calls":0}` and get unlimited Sarvam calls (limit 50/day, `:12`), and the read-then-write is racy.

## (a) `supabase/migrations/0005_quota_guard.sql` — additive + reversible, run after 0001
```sql
-- ROLLBACK: drop function if exists public.consume_api_call(int);
--   drop policy if exists au_insert_own on public.api_usage;
--   create policy au_insert_own on public.api_usage for insert with check (user_id = auth.uid());
--   drop policy if exists au_update_own on public.api_usage;
--   create policy au_update_own on public.api_usage for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists au_insert_own on public.api_usage;
drop policy if exists au_update_own on public.api_usage;
create or replace function public.consume_api_call(p_limit int)
returns table (allowed boolean, used int)
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
  v_day  date := (now() at time zone 'Asia/Kolkata')::date;   -- IST calendar day
  v_lim  int  := case when coalesce(p_limit,0) > 0 then p_limit else 50 end;
  v_used int;
begin
  if v_uid is null then return query select false, 0; return; end if;
  insert into public.api_usage (user_id, day, calls) values (v_uid, v_day, 1)
    on conflict (user_id, day) do update set calls = public.api_usage.calls + 1
    where public.api_usage.calls < v_lim
    returning public.api_usage.calls into v_used;
  if v_used is not null then return query select true, v_used;
  else select calls into v_used from public.api_usage where user_id = v_uid and day = v_day;
       return query select false, coalesce(v_used, v_lim);
  end if;
end $$;
revoke all on function public.consume_api_call(int) from public;
grant execute on function public.consume_api_call(int) to authenticated;
```
`au_select_own` (`0001_init.sql:157-158`) stays — own-row read only. PK `(user_id, day)` (`:80`) makes the one `insert … on conflict do update … where calls < v_lim returning` statement atomic (no race). The SECURITY DEFINER function runs as the table owner, so it bypasses RLS.

## (b) `api/sarvam-proxy.js` — call the RPC instead of readUsage/bumpUsage
**Before** (`:147-164`): `readUsage` = GET `/rest/v1/api_usage?user_id=eq.…&day=eq.…&select=calls` (:149); `bumpUsage` = POST `/rest/v1/api_usage?on_conflict=user_id,day` with `Prefer: resolution=merge-duplicates`, body `{user_id, day, calls}` (:158-161). **After** — delete both, add:
```js
export function quotaFromRow(row, limit = QUOTA_PER_DAY) {
  const r = Array.isArray(row) ? row[0] : row;
  const used = Number(r && r.used) || 0;
  return { allowed: !!(r && r.allowed), used, limit, remaining: Math.max(limit - used, 0) };
}
async function consumeApiCall(url, anonKey, token, limit) {
  try {
    const res = await supabaseFetch(url, anonKey, token, '/rest/v1/rpc/consume_api_call',
      { method: 'POST', body: JSON.stringify({ p_limit: limit }) });
    if (!res.ok) return { allowed: false, used: limit, limit, remaining: 0 };   // fail closed
    return quotaFromRow(await res.json(), limit);
  } catch { return { allowed: false, used: limit, limit, remaining: 0 }; }
}
```
**Before** (`:223-227`): `const day = istDayString(new Date());` / `const used = await readUsage(SUPABASE_URL, SUPABASE_ANON_KEY, token, user.id, day);` / `const quota = evaluateQuota(used, QUOTA_PER_DAY);` / `if (!quota.allowed) return json(res, 429, { error: 'QUOTA_EXCEEDED', limit: quota.limit });`
**After**: `const quota = await consumeApiCall(SUPABASE_URL, SUPABASE_ANON_KEY, token, QUOTA_PER_DAY);` followed by the same `if (!quota.allowed) return json(res, 429, …);`
**Before** (`:319-320`): `// 4) count the call only after it succeeded` / `await bumpUsage(SUPABASE_URL, SUPABASE_ANON_KEY, token, user.id, day, quota.used + 1);` — **After**: delete both lines (step 3 already charged it). Keep the `istDayString`/`evaluateQuota` exports (`:28`, `:51`) — `tests/quota.test.js:4-5` imports them.

## (c) Tests to add
1. `tests/security.test.js` (static, like `:66`): read `supabase/migrations/0005_quota_guard.sql` and assert it matches `/drop policy if exists au_insert_own on public\.api_usage/`, `/au_update_own/`, `/security definer/`, `/grant execute on function public\.consume_api_call\(int\) to authenticated/`, `/revoke all on function public\.consume_api_call\(int\) from public/`.
2. Same file: on `api/sarvam-proxy.js` assert `doesNotMatch(/rest\/v1\/api_usage\?/)`, `doesNotMatch(/readUsage|bumpUsage/)`, `match(/rest\/v1\/rpc\/consume_api_call/)`.
3. `tests/quota.test.js`: unit-test `quotaFromRow` — `[{allowed:true,used:1}]` → `allowed:true, remaining:49`; `[{allowed:false,used:50}]` → `remaining:0`; `null` → `allowed:false`.
4. SQL integration (scratch project, not CI): as an authenticated user `update public.api_usage set calls = 0` → 0 rows; `select * from public.consume_api_call(2)` ×3 → `true/1, true/2, false/2`; 20 parallel `consume_api_call(5)` → exactly 5 `allowed=true`.

## (d) Risks
- The call is charged **before** the Sarvam request, so an upstream failure (502 path, `:322-326`) now costs quota; previously only successes counted (`:319`). Accept, or add a `refund_api_call()` later.
- Fail-closed: an RPC/network error returns 429 to everyone. If availability matters more, return 503 `QUOTA_UNAVAILABLE` instead.
- SECURITY DEFINER bypasses RLS only because the migration runs as the table owner; applied by another role, the `insert` fails and every request is blocked — verify owner is `postgres`. Supabase default privileges may still grant `anon` execute; add `revoke all on function public.consume_api_call(int) from anon;` (harmless either way: `auth.uid()` is null → `false`).
- The IST day is now computed in SQL, matching `istDayString` (`:51-54`) but independent of the client clock (behaviour change, not a break).
- ROLLBACK re-opens the hole — roll back only together with the proxy revert. Existing `api_usage` rows need no backfill (same PK, same column).
