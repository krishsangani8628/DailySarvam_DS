# DailySarvam — STRIDE Threat Model

Scope: PWA + Supabase (Postgres/RLS, email OTP) + Vercel functions (`api/sarvam-proxy.js`, `api/vendor_search.py`) + Sarvam APIs.
Status: "in place" = stated in the current design; "needed" = recommended, not yet verified in code.
Tables in scope: commitments, service_requests, vendors, candidates, call_attempts, vendor_quotes, bookings, memory_items, reminders, learning_sessions, api_usage.

## Spoofing

| # | Threat | Mitigation | Owner file |
|---|---|---|---|
| S1 | Cross-tenant candidate claim: a vendor calls `claim_next_candidate` and gets a candidate belonging to another vendor/request. | In place: Supabase JWT verified before the call. Needed: the function must filter by the caller's vendor (`vendor.owner_id = auth.uid()` / `is_member`), use `FOR UPDATE SKIP LOCKED` so one row is claimed once, and not trust a client-sent vendor_id. | `supabase/migrations/*.sql` (`claim_next_candidate`), `api/vendor_search.py` |
| S2 | Webhook spoofing once Voice Agents go live: anyone POSTs a fake call outcome (answered/no-answer, quote) to the callback. | Needed: HMAC-SHA256 signature of the raw body with a shared secret in Vercel env, timestamp window + nonce replay check, reject unsigned calls; idempotency key on call_attempts. | `api/sarvam-webhook.js` (new), `call_attempts` migration |

## Tampering

| # | Threat | Mitigation | Owner file |
|---|---|---|---|
| T1 | Quota tampering: an authenticated user updates/upserts their own `api_usage` row to reset `calls` and bypass the daily limit. | Needed: make `api_usage` server-write-only — RLS denies INSERT/UPDATE/DELETE to `authenticated`, only a SECURITY DEFINER `increment_usage()` RPC (or service role) writes it. | `api/sarvam-proxy.js`, migration for `api_usage` policies |
| T2 | Quote/booking tampering: a vendor edits an accepted `vendor_quotes` amount, or a member edits another member's commitment amount after confirmation. | In place: RLS `is_member(workspace_id)` / `user_id = auth.uid()`. Needed: status transitions only server-side, accepted quotes immutable, audit trigger on amount/status columns. | `supabase/migrations/*.sql` triggers; `js/expenses.js` |

## Repudiation

| # | Threat | Mitigation | Owner file |
|---|---|---|---|
| R1 | A family member denies adding/altering a shared expense or deleting a commitment — no record of who did it. | Needed: keep `created_by`, `updated_at`, and an append-only audit table (old/new value, actor, time) written by trigger; retain `source` (voice/text/manual). | migration (audit trigger); `js/commitments.js` |
| R2 | Vendor disputes "I never sent that quote" / "nobody called me". | Needed: `call_attempts` and `vendor_quotes` append-only with server timestamps and the webhook signature log; client cannot delete rows. | `api/vendor_search.py`, `api/sarvam-webhook.js`, migration |

## Information disclosure

| # | Threat | Mitigation | Owner file |
|---|---|---|---|
| I1 | PII leak across workspaces: a new table (memory_items, reminders, candidates) shipped without an RLS policy exposes family names, spending, or vendor phone numbers. | In place: RLS on every table, exact address never stored, audio never stored. Needed: a policy test per table (cross-workspace read must return 0 rows) in CI. | `supabase/migrations/*.sql`; `tests/` |
| I2 | Sarvam key or user data leak through the proxy: upstream error body or env echoed to the browser. | In place: key only in Vercel env, never in the repo; proxy verifies the Supabase JWT. Needed: masked error responses, no request-body logging, no audio persisted. | `api/sarvam-proxy.js` |

## Denial of service

| # | Threat | Mitigation | Owner file |
|---|---|---|---|
| D1 | Large or malformed audio upload to the proxy burns memory, time and Sarvam credits. | Needed: cap request body (e.g. ≤ 1–2 MB / ≤ 30 s audio), allow-list content-type, upstream timeout, per-user daily quota via `api_usage` (e.g. 50 calls/day), return 413/429. | `api/sarvam-proxy.js` |
| D2 | Mass concurrent `claim_next_candidate` calls starve other vendors or lock rows. | Needed: `FOR UPDATE SKIP LOCKED`, per-user rate limit, bounded batch size, statement timeout. | migration (`claim_next_candidate`), `api/vendor_search.py` |

## Elevation of privilege

| # | Threat | Mitigation | Owner file |
|---|---|---|---|
| E1 | RLS bypass through a SECURITY DEFINER function (`is_member`, `claim_next_candidate`): missing `search_path` or EXECUTE granted to `anon` lets a caller read all workspaces. | Needed: `SET search_path = public`, `REVOKE EXECUTE ... FROM anon`, and an `auth.uid()` check inside every SECURITY DEFINER function; test as anon and as a non-member. | `supabase/migrations/*.sql` |
| E2 | Role escalation: a workspace `member` updates `workspace_members.role` to `owner`, or joins a workspace they were not invited to. | Needed: RLS allows INSERT/UPDATE on `workspace_members` only when the caller is that workspace's owner; no client-side role writes; role CHECK constraint. | `supabase/migrations/*.sql`; `js/workspace.js` |

## Notes
- Biggest residual risks: T1 (quota) and S1 (candidate claim) — both are single server-side checks that the client must never own.
- Re-check the list when Voice Agents go live: the webhook (S2) is the only new unauthenticated entry point.
