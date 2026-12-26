# Failure Modes, Recovery and Safe Degradation

## 1. Global fail-safe rule

When identity, consent, location, price, vendor intent, call state or provider event is uncertain, stop the affected action and move to `NEEDS_REVIEW`. Never “best guess” into a phone call, address disclosure, booking or payment.

## 2. Service workflow failure matrix

| Failure | Detection | Required behaviour | Recovery |
|---|---|---|---|
| Speech not understood | Low confidence / missing mandatory fields | Keep draft; ask the user to repeat only missing fields | Text entry or second recording |
| Wrong language | User corrects language | Do not start outbound call | Change language and re-parse |
| Vendor discovery returns none | Empty candidate list | Mark `EXHAUSTED`; explain radius/source limits | User can widen radius or add vendor number |
| Vendor listing has no phone | Source has no contact | Do not invent number or bypass platform | Send permitted appointment request or skip candidate |
| Search source denies automation | Terms/access restriction | Stop using that connector | Use official API, user-provided number or manual handoff |
| Vendor number invalid | Provider failure | Mark candidate failed; do not repeatedly dial | Try next eligible candidate within attempt cap |
| No answer | Sarvam status `no_answer` | Save attempt; follow configured retry policy | Next vendor after webhook is processed |
| Busy | Sarvam status `busy` | Save attempt; obey retry limit and call windows | Retry later only if user policy allows; otherwise next vendor |
| Call initiation timeout | API response unknown | Set `INITIATION_UNKNOWN`; do not assume no call was placed | Query provider/Analytics and reconcile before any next call |
| Webhook delayed/missing | Attempt remains non-terminal | Block next call for this request | Reconciliation job checks Sarvam Analytics; human review after timeout |
| Duplicate webhook | Unique provider event/attempt detected | Return success; no duplicate updates, bookings or next calls | None; record duplicate delivery metric |
| Webhook metadata absent | attempt ID still available | Correlate using provider attempt ID and internal pending attempt | Needs review if no reliable mapping |
| Unknown call status | Schema allows no value | Store raw event securely; do not treat as terminal | Alert, provider review, reconcile |
| Recording consent declined | Voice agent disposition | Stop recording and end or follow provider-approved non-recorded flow only if policy allows | Mark `RECORDING_DECLINED`; no hidden recording |
| Recording not retrievable | Analytics failure | Keep call outcome; mark evidence pending/failed | Retry within retention window; report missing evidence honestly |
| Original language transcript unavailable | Saaras unsupported or low confidence | Keep WAV and mark transcript incomplete | Human transcription or ask user whether translation is acceptable |
| Transcript quality poor | Low confidence / language mismatch | Do not silently use it for quote totals or booking | Human review; call follow-up if needed |
| LLM invents quote field | Value has no source turn / confidence | Reject ungrounded field | Ask vendor again or mark unknown |
| Vendor experience not evidenced | Self-report only | Store `years_claimed`, not verified | Optional document/public-profile check; otherwise label claim |
| Vendor asks for exact address too early | Call flow request | Decline; give approved coarse area only | Stop candidate if exact location is a mandatory prerequisite before match |
| Vendor wants advance payment | Quote includes deposit/payment | No payment or authorization | Ask user; default to no booking that requires unapproved payment |
| Budget exceeded | Total max exceeds cap or unbounded | `NOT_MATCH` or `NEEDS_REVIEW` | Attempt renegotiation once within policy; then next vendor |
| Hidden/additional charges | Charge uncertainty | `PARTIAL_MATCH`; do not book | Ask for all-in cap / bounded total |
| Arrival time vague | “Anytime” or non-specific slot | Not booking-ready if exact window is mandatory | Ask for a date and time window |
| Vendor says yes but does not read back terms | Confirmation incomplete | Do not create `CONFIRMED` booking | Request read-back or user review |
| Two workers race to start calls | Unique index/lock conflict | Only one claim succeeds | Losing worker exits idempotently |
| User cancels while queued | Cancellation timestamp exists | No further candidates start | Mark remaining candidates skipped |
| User cancels during active call | Cancellation requested | Request supported termination if possible; never start next call | Wait for terminal provider status and close request |
| Vendor opts out | Explicit refusal / do-not-call request | Stop; add suppression according to policy | Never retry from another path to evade refusal |
| Emergency symptom found | Smoke, sparks, burning smell, gas, fire, serious flooding | Abort normal sales-style call flow and display safe escalation | Human/emergency response; no remote diagnosis |

## 3. Retry policy baseline (proposed)

- No-answer: zero automatic retry by default; optionally one retry after a user-approved delay and within permitted calling windows.
- Busy: one later retry only if user enabled it.
- Failed/invalid number: no retry; next candidate.
- Webhook not received: no next call until reconciled.
- Conversation ended but quote incomplete: mark partial; either ask one follow-up in the same call (preferred) or move on.
- Maximum vendor attempts: user configurable; initial default 5, hard UI cap 20 in starter schema.

## 4. Operational recovery

- Use a transactional outbox to recover missed queue dispatches.
- Run periodic reconciliation for provider calls with unknown/stale states.
- Alert on unmatched webhook, duplicate booking attempt, active call older than configured maximum, and failed recording retrieval.
- Use request-scoped kill switch to stop all future calls.
- For a Sarvam/telephony outage, pause the queue and show provider unavailable; do not switch to a personal SIM or alternate unapproved caller ID.
- For Neon outage, avoid initiating an external call because state/authorization cannot be guaranteed.
- For Upstash outage, recover jobs from the DB outbox; PostgreSQL remains source of truth.
