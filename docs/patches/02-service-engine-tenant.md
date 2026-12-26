# 02 — Service engine tenant guard (migration 0006)

Current code, clone `supabase/migrations/0002_service_engine.sql` (paths relative to repo root):
- `0002:248-253` picks the candidate by `request_id` only: `where c.request_id = p_request and c.status = 'QUEUED' and c.gate_status = 'PASS'`.
- `0002:260-262` then copies the candidate's own tenant: `select c.request_id, c.id, c.vendor_id, c.workspace_id, 'INITIATING', 'demo'`.
- `0002:238-240` checks `is_member(v_workspace)` on the *request*, so the row that gets claimed is never checked against the request's workspace.
- Child FKs are parent-`id` only: `0002:85-86` (candidates), `0002:111-114` (call_attempts), `0002:136-139` (vendor_quotes), `0002:158-161` (bookings); RLS keys on the denormalised `workspace_id` (`0002:209-223`), so `child.workspace_id` is unconstrained.
- Exploit (reproduced in the test harness below): tenant B inserts a `QUEUED`/`PASS` candidate with `request_id` = A's request and `workspace_id` = B (RLS allows: `0002:210-211` only checks `is_member(workspace_id)`). When A calls `claim_next_candidate`, the attempt is created in B's workspace and B's vendor is called.
- Clone has migrations 0001–0004 only; no 0005 exists, so the new file is named as requested.

## (a) New migration — full file: `patches/0006_engine_tenant_guard.sql` (74 lines, additive + reversible)

Three steps, no data rewrite:
1. `alter table public.service_requests add constraint service_requests_id_ws_key unique (id, workspace_id);` and the same for `service_request_candidates` (`candidates_id_ws_key`) — composite-FK targets.
2. Composite tenant FKs (`on delete cascade`) on all 4 child tables:
   - `service_request_candidates (request_id, workspace_id) -> service_requests (id, workspace_id)` (`candidates_request_tenant_fk`)
   - `call_attempts`, `vendor_quotes`, `bookings`: `(request_id, workspace_id) -> service_requests (id, workspace_id)` and `(candidate_id, workspace_id) -> service_request_candidates (id, workspace_id)` (`*_request_tenant_fk`, `*_candidate_tenant_fk`).
   This replaces a trigger: a composite FK rejects a mismatched `workspace_id` on every insert/update, including service-role writes and the security-definer function.
3. `create or replace function public.claim_next_candidate(uuid)` — tenant-filtered select, attempt workspace from `v_workspace`, workspace-scoped updates; grants re-issued as in `0002:276-277`.
- **Pre-flight** (each query must return 0; else clean data or add the FK `not valid`): `select count(*) from public.service_request_candidates c join public.service_requests r on r.id = c.request_id where c.workspace_id <> r.workspace_id;` — repeat for `call_attempts`, `vendor_quotes`, `bookings`.
- **ROLLBACK** (documented at the top of the file): drop the 7 FK constraints and the 2 unique constraints (`alter table ... drop constraint if exists ...`), then re-apply the original function body from `0002:226-274`. No tables, columns or rows are created or dropped, so rollback is lossless.

## (b) `claim_next_candidate` — exact SQL, before → after

Before (`0002:248-253`, selection):
```sql
  select c.id into v_cand
  from public.service_request_candidates c
  where c.request_id = p_request and c.status = 'QUEUED' and c.gate_status = 'PASS'
```
After:
```sql
  select c.id into v_cand
  from public.service_request_candidates c
  where c.request_id = p_request
    and c.workspace_id = v_workspace
    and c.status = 'QUEUED' and c.gate_status = 'PASS'
```
Before (`0002:260-262`, attempt insert) → After (tenant taken from the request, not the candidate row):
```sql
  insert into public.call_attempts (request_id, candidate_id, vendor_id, workspace_id, status, provider)
  select c.request_id, c.id, c.vendor_id, c.workspace_id, 'INITIATING', 'demo'
  from public.service_request_candidates c where c.id = v_cand
```
```sql
  insert into public.call_attempts (request_id, candidate_id, vendor_id, workspace_id, status, provider)
  select c.request_id, c.id, c.vendor_id, v_workspace, 'INITIATING', 'demo'
  from public.service_request_candidates c
  where c.id = v_cand and c.workspace_id = v_workspace
```
Also scoped by `workspace_id = v_workspace`: the EXHAUSTED update (`0002:256`), the candidate status update (`0002:265`) and the CALLING update (`0002:266-268`). Nothing else in the function changes (`0002:237-240` and `0002:243-246` stay as-is).
## (c) Tests (executed in this sandbox: PGlite 0.6.4 = PostgreSQL 17 + pgcrypto, migrations 0001–0004 applied, Supabase stubs for `auth.uid()`, role `authenticated`, RLS on; harness: `/scratch/work/pg/test.mjs`)

- **Pre-fix exploit**: B inserts candidate on A's request (ALLOWED); A calls `claim_next_candidate` → attempt row `workspace_id` = B's workspace, request status `CALLING` with B's candidate. Confirms finding (1).
- T1 `23503` — B's cross-tenant candidate insert now rejected by `candidates_request_tenant_fk`.
- T2 A's legitimate candidate is still claimed; attempt `workspace_id` = A.
- T3 `23503` — mismatched candidate insert rejected even as superuser.
- T4 with only a cross-tenant candidate present (FK temporarily dropped), claim creates 0 attempts and sets `EXHAUSTED` — no cross-tenant fallback.
- T5/T6/T7 `23503` — `call_attempts`, `vendor_quotes`, `bookings` inserts with a foreign `workspace_id` rejected.
- T8/T9 — legitimate booking still inserts; `delete from service_requests` still cascades to all 4 children.
- ROLLBACK script runs clean and the schema stays usable (insert + claim work again).

## (d) Risks

- **Migration fails if bad rows exist** — `add constraint` validates existing rows; run the pre-flight first. Alternative: `add constraint ... not valid` then `validate constraint` after cleanup.
- **Not idempotent** — `ADD CONSTRAINT` has no `IF NOT EXISTS`; re-running errors on the first statement. Fine for a one-shot migration; the ROLLBACK uses `if exists`.
- **Redundant indexes/constraints** — two extra unique indexes (`(id, workspace_id)`), 7 composite FKs alongside the existing single-column FKs. Small write-amplification cost on the child tables.
- **Vendor tenant not covered** — `vendors.workspace_id` is nullable (shared demo catalog, `0002:65`), so `candidate.vendor_id -> vendor.workspace_id` cannot be a composite FK. A candidate can still point at another tenant's vendor; follow-up needs a trigger (`vendor.workspace_id is null or vendor.workspace_id = candidate.workspace_id`).
- **RLS policies unchanged** — the policies at `0002:209-223` still key on the denormalised `workspace_id`; they are now consistent with the parent only because of the new FKs. Tightening them to `is_member((select workspace_id from service_requests ...))` was not done here.
- **Not deployed/tested on Supabase** — verified on PGlite/PostgreSQL 17, not on the project's Postgres; the lock taken by `ADD CONSTRAINT` (SHARE ROW EXCLUSIVE on the child tables) briefly blocks writes.
