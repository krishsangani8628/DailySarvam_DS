# DailySarvam — service engine invariant review

Read-only review, commit `60ea04b` (2026-12-26). Scope: `js/service-engine.js`, `js/service.js`,
`supabase/migrations/0002_service_engine.sql`, `js/supabase.js` (service adapter).

## Verdict per invariant

| Invariant | Verdict |
|---|---|
| One active call per workspace, browser | PARTIAL — `canStartCall` is a read-then-insert check, no atomic claim; local demo adapter has no guard at all |
| One active call per workspace, DB | YES — unique partial index `call_attempts_one_active_per_workspace` is real and correctly scoped |
| `claim_next_candidate` RPC used by the UI | NO — zero callers in `js/`; the whole atomic path is dead code |
| Budget cap always enforced | NO — cap skipped when `budget_max_inr` is NaN, when a line item is negative, and on bookings with `agreed_total_inr = null` |
| Exact address never stored | YES (vacuously) — no address column exists; the typed address is discarded, only a masked string is toasted |
| MATCH stops the queue | YES in the browser path, with caveats (stale candidate list, no request-state check) |
| PARTIAL_MATCH per spec | Partly — evaluation is correct; the UI throws the partial quote away and never routes to review |

## Findings

| # | Sev | file:line | Issue | Fix |
|---|---|---|---|---|
| 1 | HIGH | `js/service.js:239-252` | Call start is `listAttempts` → `canStartCall` → `insertAttempt`: three awaits, no lock. Two tabs both read "no active attempt"; the loser only fails at insert and shows a generic error. | Call `rpc('claim_next_candidate', {p_request})` and branch on the returned row; keep `canStartCall` only to disable the button. |
| 2 | HIGH | `supabase/migrations/0002_service_engine.sql:226-277` | RPC is never invoked — `js/supabase.js:157,165` are the only `rpc()` calls in the app. The atomic claim, the `for update` lock and the cross-request check are unused; `research/ARCHITECTURE_DECISIONS.md:10` describes them as enforcing. | Wire the RPC into `#sv-call` (finding 1) and add a supabase adapter method `claimNextCandidate(requestId)`. |
| 3 | HIGH | `js/service.js:312` | `bookingGate({ ...booking, address_released: true, ... })` — the release handler overwrites the very field the gate exists to check, so `ADDRESS_NOT_RELEASED` (`service-engine.js:225`) can never fire in the UI. | Pass the stored booking unchanged; gate on the pre-release state, then set `address_released` in the same transaction. |
| 4 | HIGH | `js/service-engine.js:226` | `booking.agreed_total_inr != null && ... > budget_max` — a booking with a null total bypasses the cap, and `js/service.js:298` creates exactly that booking when no quote row exists. | Treat null `agreed_total_inr` as a refusal (`NO_AGREED_TOTAL`) rather than a pass. |
| 5 | MED | `js/service-engine.js:195,203` | Cap test is `total > Number(request.budget_max_inr)`. If `budget_max_inr` is absent/NaN the comparison is false and `OVER_BUDGET` never fires; `quoteTotal` (`:179-184`) also accepts negative line items, so a `materials_inr: -5000` quote passes under the cap. | Fail closed: `if (!(Number.isFinite(cap) && cap > 0)) return NOT_MATCH ['NO_BUDGET_CAP']`; reject any component `< 0` in the required-field check. |
| 6 | MED | `js/service.js:263` | Quote is inserted only when `res.state !== 'PARTIAL_MATCH'`, so a call whose outcome was a PARTIAL_MATCH stores no quote at all — the partial facts the spec says to surface for review are dropped. | Insert the quote whenever one exists, with the PARTIAL_MATCH reasons in `notes`, and route the request to `NEEDS_USER_REVIEW`. |
| 7 | MED | `js/service.js:280-281` | `remaining` counts only `QUEUED`; a `PARTIAL_MATCH` candidate is neither retried nor reviewed, so the request silently goes `EXHAUSTED`. `NEEDS_USER_REVIEW` (`service-engine.js:14`) is never written anywhere. | Count `PARTIAL_MATCH` as outstanding and set `NEEDS_USER_REVIEW` when any candidate is in it. |
| 8 | MED | `js/service.js:315` | The address the user types is used only for `maskAddress` in the toast and then dropped — no column (`0002_service_engine.sql:160-172` has `address_released` but no address field). The "release" flips a flag without delivering anything. | Add an `address_text` column (or a vault ref) written only on release, and read it server-side; never render it back unmasked. |
| 9 | MED | `js/service.js:247-252` | `insertAttempt` is called directly with no transaction around the candidate/request updates: if the tab dies after the insert, the attempt stays `INITIATING` and the unique index blocks every future call for that workspace. There is no `INITIATION_UNKNOWN` recovery path in JS. | Sweep stale `INITIATING` attempts (timeout → `FAILED`), or move the three writes into the RPC. |
| 10 | MED | `js/supabase.js:435-447` | Demo/local mode (no Supabase client) has no unique constraint: `insertAttempt` just pushes to localStorage, so `canStartCall` is the only guard and a second concurrent call is possible. | Re-run the `call_attempts` active check inside `insertAttempt`'s local branch and throw if an active row exists. |
| 11 | LOW | `supabase/migrations/0002_service_engine.sql:237,256` | The RPC never reads the request's current status: it will claim a candidate on a `MATCH_FOUND`/`CANCELLED` request, and `:256` overwrites that status with `EXHAUSTED`. | `if v_status not in ('SCREENING','CALLING','EVALUATING') then return;` before claiming. |
| 12 | LOW | `js/service.js:274-277` | `NOT_CALLED_AFTER_MATCH` is written only for rows in the `candsNow` snapshot taken before the call (`:241`); candidates added meanwhile stay `QUEUED` and a later click can call them. | Re-read candidates after the call, or do the sweep in the RPC/trigger on `status = 'MATCH'`. |
| 13 | LOW | `js/service.js:231` | Discovery sets the request to `CALLING` before any attempt exists; `CALLING` with `active_attempt_id = null` is a state the machine does not define. | Use `SCREENING`/`READY` on discovery; only the claim path sets `CALLING`. |
| 14 | LOW | `js/service.js:204`, `service-engine.js:116-120` | `max_attempts` is collected and stored but never read: `nextQueued` and the call handler loop until the queue empties. | Stop claiming once attempts for the request reach `max_attempts` → `EXHAUSTED`. |
| 15 | LOW | `js/service.js:296-300` | `insertBooking` has no uniqueness per request (`bookings` has no unique key on `request_id`) and no check for an existing booking; two tabs can book the same match twice. | Add `unique (request_id)` on `bookings` and handle the conflict. |

## Checked and correct

- `js/service-engine.js:50-58` — all four hard gates (service, suppressed, radius, min experience) are present, deterministic, and evaluated before any score; `screenCandidates` marks failures `SKIPPED` and scores them 0.
- `js/service-engine.js:195-200` — unknown mandatory quote field, unknown total or a total that disagrees with its parts all return `PARTIAL_MATCH`, never `MATCH`.
- `supabase/migrations/0002_service_engine.sql:127-129` — the unique partial index covers exactly `INITIATING/RINGING/CONNECTED` on `workspace_id`, so the DB does hold the one-active-call invariant for the Supabase path.
- `js/service-engine.js:216-220` — `maskAddress` keeps only first characters; no exact address is ever written to the database.
