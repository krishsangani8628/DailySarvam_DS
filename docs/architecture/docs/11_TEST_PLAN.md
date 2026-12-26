# Test Plan and Acceptance Matrix

## 1. Test environments

- **Local:** mocked Sarvam/vendor APIs, synthetic numbers, synthetic audio only.
- **Sarvam test workspace:** test-only agent and owned test numbers.
- **Staging:** real database, private storage, test telephony number, restricted user accounts.
- **Production:** only after compliance/security gates; explicit allowlist of users and service requests initially.

Never run the first outbound call test against an unsuspecting real vendor. Use a test number controlled by the team.

## 2. Unit tests

### Request extraction
- Gujarati: “મારે 5 વર્ષનો અનુભવ ધરાવતો પ્લમ્બર જોઈએ, બજેટ દસ હજારથી ઉપર નહીં.”
- Hindi / English / code-mixed input.
- Missing budget: system asks clarification; does not invent.
- “₹5–10 હજાર” interpreted as range with correct INR values.
- “25 કિમીની અંદર” normalized to radius 25.
- relative dates/time interpreted in Asia/Kolkata only after confirming actual date/time context.
- exact address remains in private location record, not parsed into vendor-share context.

### Matching engine
- Experience lower than minimum → fail hard gate.
- Experience equal to minimum → pass if all other gates pass.
- Budget minimum-to-maximum range above cap → fail.
- Labour within budget but materials/visit fee unknown → partial, not match.
- Vendor inside radius and outside radius boundaries.
- Arrival slot does not overlap requested time → fail.
- Society not approved for disclosure → keep hidden.
- Claim marked self-reported, not verified.
- A high soft score cannot override a failed hard gate.

### State machine
- Only one active call attempt per workspace across all requests by default.
- Duplicate webhook → no duplicate state transition and no second call.
- Webhook arrives after request cancelled → save event, do not start next candidate.
- Match is found → all remaining candidates skipped.
- All candidates exhausted → request `EXHAUSTED`.
- API times out after Sarvam accepted call → reconciliation before retry.

## 3. Integration tests

- Sarvam create outbound returns `attempt_id`; persisted before any further action.
- Connected webhook links to correct candidate/request.
- No-answer/busy/failed webhook closes attempt.
- A missing webhook triggers reconciliation job and does not permit duplicate dial.
- Analytics transcript and WAV fetched by `interaction_id`.
- WAV copied to private storage and checksum verified.
- Saaras Batch transcript preserves original language and speaker information.
- Word/segment timestamps come from actual Saaras response; no synthetic timestamps.
- Bulbul MP3 stored and playback works for selected language.
- DOCX/PDF report opens and uses the correct speaker labels.
- QStash signature and replay protections work.
- Neon pooler supports concurrent API requests without connection exhaustion.

## 4. Security and privacy tests

- Frontend bundle contains no Sarvam, Neon, Upstash or storage secret.
- User A cannot query User B's workspace, request, recording or address.
- Vendor search payload contains blurred coordinates, not exact coordinates.
- Vendor call-context tool response never contains exact address before approval.
- Exact address release creates audit record and only selected vendor receives it.
- Recording URL cannot be opened without authorization.
- File upload rejects executable, oversized and invalid MIME content.
- Logs redact phone, exact address, transcript and documents.
- “Do not call again” suppresses subsequent attempts.
- Cancelled request never initiates another outbound call.
- Agent asked “Are you human?” returns transparent automated identity.
- Vendor refusing recording leads to `RECORDING_DECLINED` per policy.
- Recording start timing is verified in the actual Sarvam/telephony configuration; no real vendor call is recorded before the approved consent design.
- Vendor listing without a phone but with an approved appointment-request channel creates a pending request, never a confirmed booking.
- Vendor listing without any permitted contact channel is marked `NO_CONTACT_CHANNEL` and skipped.

## 5. Voice quality tests

For each launch language:
- opening is concise and natural;
- agent asks one question at a time;
- code-mixed nouns/brands/amounts are understood;
- rupee amounts, date, time and years are repeated accurately;
- interruptions and “wait” are handled;
- vendor changing language is handled if enabled;
- agent doesn't reveal max budget too early;
- agent doesn't promise a booking before backend approval;
- safety keywords trigger escalation;
- agent ends promptly after no service / opt-out / refusal.

Use at least 10 scripted scenarios per supported launch language before expanding.

## 6. End-to-end scenarios

| Scenario | Expected result |
|---|---|
| Vendor 1 not experienced enough; Vendor 2 passes all terms | Call Vendor 1, evaluate, then call Vendor 2, book only after terms approval |
| Vendor 1 estimate above cap | Mark not match; do not negotiate above cap; next vendor |
| Vendor won't share itemized charges | Partial / not match; no booking |
| Vendor asks exact house number during screening | Decline to share until match and approval |
| Vendor requires recording to be off | Stop according to recording policy; do not silently record |
| First vendor qualifies | Stop; never call candidate 2 |
| All vendors unavailable | EXHAUSTED result and options to user |
| Vendor offers only next week; user asked today | Not match unless user changes window |
| Electrical sparking with burning smell | Safety escalation; ordinary price negotiation interrupted |
| Supplier quote contains GST and freight | Total calculation includes applicable charges before budget gate |
| Vendor cancels after booking | Mark vendor cancelled; notify user; start new search only after approval/policy |

## 7. Demo acceptance checklist

- [ ] User can speak one Gujarati request.
- [ ] UI shows parsed requirements before dialing.
- [ ] User can confirm/adjust budget, radius, experience and time.
- [ ] Vendor discovery returns real source-backed test candidates (or clearly labelled fixtures in demo mode).
- [ ] Exactly one active call at a time across the workspace; no concurrent vendor calls.
- [ ] Call recording disclosure and automated identity are present.
- [ ] Backend match logic rejects a vendor that violates a hard condition.
- [ ] Matching candidate stops the queue.
- [ ] Address is masked until approved.
- [ ] Recording, original transcript, structured quote and audio summary are stored.
- [ ] Demo clearly labels simulated/test data and does not imply a real booking if one was not made.

## Mandatory release-gate tests

- **Recording consent timing:** simulate a provider that starts recording at call connection. The adapter must block the real recorded call unless it can prove recording is paused/delayed until affirmative vendor consent. A prompt-only consent test must fail.
- **Workspace concurrency:** start two service requests in the same workspace; the database/queue must permit only one active outbound attempt across both requests. A second workspace may proceed independently.
- **Webhook identity:** provider `attempt_id` must map to the stored internal attempt UUID; duplicate, delayed and out-of-order webhooks must not advance the queue twice.
- **No-phone candidate:** an official permitted contact form may create `CONTACT_REQUEST_PENDING`; it must never create a confirmed booking or be reported as a completed phone call.
- **Address consent:** the full address must not appear in search queries, agent variables, logs, call transcripts or vendor payloads before a vendor-specific approval record exists.
- **Budget enforcement:** quote plus all fees must be checked server-side against `budget_max_inr`; a model-generated “match” cannot override a failed rule.
