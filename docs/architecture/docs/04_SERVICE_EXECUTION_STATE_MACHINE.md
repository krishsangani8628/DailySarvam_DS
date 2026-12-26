# Service Execution State Machine — Sequential Vendor Calling

## 1. Non-negotiable invariants

1. By default, one workspace may have at most one vendor call in `INITIATING`, `RINGING` or `CONNECTED` state across all requests; this implies at most one per request.
2. A next call cannot begin until the previous attempt is terminal and webhook processing is complete.
3. `budget_max_inr` is a backend hard cap. An agent may negotiate, but cannot change the cap.
4. No exact house/flat number is sent to vendors before the address-release policy passes.
5. The voice agent does not decide `BOOKED`; it only returns structured facts/claims. Backend decides match and booking eligibility.
6. Every unknown mandatory field keeps the candidate in `PARTIAL_MATCH` / `NEEDS_REVIEW`.
7. If one candidate reaches `MATCH`, stop new calls immediately and mark remaining candidates `NOT_CALLED_AFTER_MATCH`.
8. User cancellation stops all future calls.

## 2. State model

### Service request states

`DRAFT → NEEDS_CONFIRMATION → READY → DISCOVERING → SCREENING → CALLING → EVALUATING → (CALLING next candidate | MATCH_FOUND | NEEDS_USER_REVIEW | EXHAUSTED | CANCELLED) → BOOKING_PENDING → BOOKED → VISIT_PENDING → WORK_IN_PROGRESS → COMPLETED`.

Terminal alternatives: `CANCELLED`, `EXHAUSTED`, `EXPIRED`, `FAILED`.

### Candidate states

`DISCOVERED → ELIGIBILITY_CHECKED → QUEUED → CALL_INITIATING → CALL_ACTIVE → CALL_FINISHED → EVALUATING → MATCH | PARTIAL_MATCH | NOT_MATCH | NO_ANSWER | BUSY | FAILED | SKIPPED`.

### Booking states

`NOT_CREATED → PENDING_TERMS → PENDING_ADDRESS_APPROVAL → CONFIRMED → RESCHEDULED | CANCELLED | VENDOR_CANCELLED | COMPLETED | DISPUTED`.

## 3. State transition rules

| Current state | Event / condition | Next state | Action |
|---|---|---|---|
| DRAFT | Audio/text received | NEEDS_CONFIRMATION | Parse and render structured fields |
| NEEDS_CONFIRMATION | User confirms | READY | Freeze requirements version |
| READY | Start approved | DISCOVERING | Search candidates |
| DISCOVERING | Candidates saved | SCREENING | Filter invalid/out-of-radius candidates |
| SCREENING | Candidate queue non-empty | CALLING | Atomically claim first candidate |
| CALLING | Sarvam returns `attempt_id` | CALL_ACTIVE | Store attempt ID and timestamps |
| CALL_ACTIVE | webhook status connected/no_answer/busy/failed | EVALUATING | Persist webhook and agent variables |
| EVALUATING | All mandatory gates pass | MATCH_FOUND | Stop queue; prepare booking details |
| EVALUATING | Mandatory field unknown | NEEDS_USER_REVIEW or next candidate | Never auto-book uncertain candidate |
| EVALUATING | Hard condition fails | SCREENING | Select next candidate if available |
| SCREENING | No candidates remain | EXHAUSTED | Present closest partial matches and ask user |
| MATCH_FOUND | User policy permits auto booking + address release approved | BOOKING_PENDING | Create pending booking |
| BOOKING_PENDING | Vendor final read-back and all terms explicit | BOOKED | Create commitment and reminders |
| BOOKED | Arrival window starts | VISIT_PENDING | Notify user; optional vendor confirmation |
| VISIT_PENDING | Vendor arrives | WORK_IN_PROGRESS | Capture user confirmation |
| WORK_IN_PROGRESS | User verifies completed | COMPLETED | Close commitment; compare actual vs quote |

## 4. Sequential-call orchestration pseudocode

```text
function startNextCandidate(requestId):
    begin transaction
      request = SELECT ... FOR UPDATE
      if request.status in [CANCELLED, MATCH_FOUND, BOOKED, EXHAUSTED]: return
      if request.active_attempt_id is not null: return
      candidate = SELECT next QUEUED candidate ORDER BY rank FOR UPDATE
      if no candidate:
          mark request EXHAUSTED
          commit
          notify user
          return
      mark candidate CALL_INITIATING
      create internal call_attempt row with status INITIATING
      set request.active_candidate_id = candidate.id
      set request.active_attempt_id = internal call_attempt.id
    commit

    response = SarvamInstantOutbound.createCall(candidate.phone, safeContext)

    begin transaction
      persist response.attempt_id into call_attempt.sarvam_attempt_id (TEXT)
      set call_attempt status = INITIATING / provider-pending
      set candidate CALL_ACTIVE only when provider initiation is confirmed
    commit
```

`service_requests.active_attempt_id` is an internal UUID foreign key to `call_attempts.id`. The Sarvam `attempt_id` is a provider string stored in `call_attempts.sarvam_attempt_id`. Do not write the provider string into the UUID column. If the API response times out, do not blindly repeat `createCall`. Mark `INITIATION_UNKNOWN`, reconcile with Sarvam attempt/analytics data and only retry after duplicate-dial risk is cleared.

Webhook handler:

```text
function onSarvamCallEnded(payload):
    verifyWebhookOriginOrSecret(payload)
    insert payload into webhook_events ON CONFLICT DO NOTHING
    if duplicate: return 200

    transaction:
      attempt = SELECT attempt WHERE sarvam_attempt_id = payload.attempt_id FOR UPDATE
      if already terminal: return 200
      persist status, interaction_id, duration, final_agent_variables, transcript
      mark attempt terminal
      clear request.active_attempt_id (this column stores the internal UUID call_attempts.id)
      set request to EVALUATING
    commit

    fetch additional transcript/recording asynchronously
    result = deterministicEvaluate(request, candidate, payload.final_agent_variables)
    save result

    if result == MATCH:
       atomically set request MATCH_FOUND and all remaining candidates SKIPPED
       prepare booking approval
    else if request not cancelled:
       enqueue startNextCandidate(request.id)
```

Actual database update and outbox enqueue should be atomic or recoverable through an outbox table. `verifyWebhookOriginOrSecret` must follow the security mechanism supported by Sarvam; do not assume a signature header exists unless confirmed in the workspace/API contract.

## 5. Matching rules

### Hard gates (must all pass)

- Service/category supported and exact issue scope accepted by vendor.
- Vendor inside maximum search radius (or an explicitly allowed exception).
- Claimed experience >= user minimum. Record as `vendor_claimed`; do not label independently verified unless evidence source supports it.
- Total expected payable amount including visit fee, labour, materials, transport and disclosed taxes <= user maximum budget.
- Availability overlaps the user-approved time window.
- Vendor can reach the approved locality/society and confirms the arrival slot.
- Required scope, warranty/return terms (where relevant), and additional charges are clearly disclosed.
- Recording consent obtained according to DailySarvam policy.
- No safety stop or opt-out condition triggered.

### Soft ranking (only among hard-gate passers)

Proposed weights, configurable per service:
- verified public review/reputation signal: 20%
- years of relevant experience above minimum: 15%
- total estimated price compared with target: 20%
- earliest suitable arrival: 20%
- clarity/completeness of quote: 15%
- vendor responsiveness / availability certainty: 10%

Weights do not override hard gates. Do not compute a reputation score if no reliable source is available; display “not available”.

## 6. Budget model

Store three amounts:
- `budget_min_inr`: lower budget / ideal starting point (optional).
- `budget_target_inr`: preferred amount (optional).
- `budget_max_inr`: hard ceiling.

The agent should not reveal `budget_max_inr` in the opening. It first asks for the vendor's estimate and charge breakdown, then negotiates toward the user's target and never accepts above the cap. It must ask separately:
- inspection/visit fee;
- labour charge;
- materials/parts estimate;
- travel/transport fee;
- tax/GST (if applicable);
- emergency/after-hours fee;
- payment timing and accepted payment method;
- whether quote is fixed or subject to inspection.

If the vendor says “₹5,000–₹10,000” and the hard cap is ₹10,000, this is not automatically accepted. Agent must clarify whether every expected charge is inside the total and whether the range can exceed the cap.

## 7. Service-specific question packs

### Plumbing
- Where does leakage appear (pipe, joint, wall, ceiling, bathroom/kitchen)?
- Possible causes (vendor opinion only), what inspection is required?
- Will wall/tile breaking be needed? Additional charges?
- Visit, labour, part/material and warranty.

### Electrical
- What symptom: sparks, repeated breaker trips, burning smell, heating, sound?
- Safety triage first. Stop routine call if immediate danger.
- Qualification/experience for electrical work, inspection and isolation requirements.
- Do not ask agent to diagnose or instruct user to touch wires/live equipment.

### AC
- Brand/model, cooling issue, noise/vibration, water leakage, service history.
- Gas, filter, fan, compressor possibilities must be framed as possibilities, not diagnosis.
- Inspection, gas/refill/part charges, warranty and time.

### TV/cable
- Channel/app/provider, error code, signal vs hardware symptom.
- Check if remote troubleshooting can resolve before visit.
- Visit fee, subscription/repair charges and availability.

### Supplier
- Exact product/grade/specification, quantity, brand/alternate acceptance, unit price, GST/invoice, freight, delivery window, return/replacement policy, sample availability and payment terms.
- Do not issue purchase order or pay without explicit approval.

## 8. When all vendors fail

- Report `EXHAUSTED`, not “success”.
- Show best partial candidates with each failed/unknown condition.
- Offer user-controlled next step in the app: widen radius, change experience minimum, raise budget cap, provide another number or stop.
- Never silently relax user constraints.
