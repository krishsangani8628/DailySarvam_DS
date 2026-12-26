# Event Catalog and End-to-End Data Flows

## 1. Design rule

A user action or provider callback creates a persisted domain event. A handler validates authorization, persists state and audit history, then schedules downstream work. Queue delivery is at-least-once; every handler must be idempotent.

## 2. Core event catalogue

| Event | Producer | Required stored data | Consumer / next step |
|---|---|---|---|
| `voice.intake.received` | Web app | User/workspace, media key or text, language hint | Speech-to-text / request parser |
| `request.draft.parsed` | Intake service | Proposed fields, confidence, source spans | Request review UI |
| `request.requirements.confirmed` | User | Requirements version, permissions, confirmation timestamp | Discovery orchestrator |
| `vendor.discovery.started` | Orchestrator | Search area, radius, category, approved sources | Vendor adapters |
| `vendor.candidate.discovered` | Vendor adapter | Vendor ID, source URL/ID, captured-at, distance | Candidate normalizer |
| `vendor.candidate.eligible` | Matching service | Hard pre-call eligibility result | Sequential candidate queue / contact channel |
| `vendor.appointment_request.submitted` | Approved source adapter | Contact request ID, provider reference, approved fields | Wait for provider response |
| `vendor.appointment_request.responded` | Provider callback/poll/manual review | Response status, proposed slot/terms | User review or booking readiness |
| `vendor.call.start_requested` | Orchestrator | Request/candidate/attempt IDs, consent and call-window decision | Sarvam adapter |
| `vendor.call.initiated` | Sarvam adapter | Provider attempt ID, initiated time | Wait for provider webhook |
| `vendor.call.ended` | Sarvam webhook | Provider attempt ID, status, interaction ID, metadata, duration | Idempotent event processor |
| `vendor.call.recording.ready` | Analytics polling/job | Interaction ID, private object key, checksum | Transcription/report jobs |
| `vendor.call.transcript.ready` | Saaras job | Language, speakers, timestamps, transcript object key | Quote extraction + UI |
| `vendor.quote.extracted` | Parser / voice-agent variables | Itemised quote, confidence/source spans | Deterministic rules engine |
| `vendor.quote.validated` | Backend tool | `READBACK_ALLOWED` / missing gates / reject | Agent asks final read-back or ends call |
| `vendor.confirmation.captured` | Voice-agent tool | Vendor yes/no to full terms read-back | Await call-ended webhook; backend decides booking state |
| `vendor.match.evaluated` | Rules engine | Per-gate pass/fail/unknown and decision | Next candidate or match review |
| `vendor.match.found` | Rules engine | Matched candidate + evidence | Stop queue; approval flow |
| `address.release.approved` | User | Vendor, address, scope, time, consent record | Address release adapter |
| `booking.terms.approved` | User or scoped auto-book policy | Read-back fields, approval record | Booking creation |
| `booking.confirmed` | Booking service | Appointment, scope, agreed quote, vendor confirmation | Commitment + notifications |
| `booking.cancelled` | User/vendor/system | Actor, reason, timestamp | Suppress future calls / reschedule workflow |
| `service.arrival.checked` | User/reminder/vendor | Arrived/not-arrived result | Follow-up action |
| `service.completed` | User + evidence | Work done, amount paid/owed, invoice/photo | Close request/commitment |
| `commitment.created` | Voice/text parser/user | Owner, due time, related person, next action | Reminder scheduler |
| `reminder.due` | Scheduler | Reminder ID, scheduled time | Push/email/in-app/voice notification |
| `expense.recorded` | User/Document AI | Amount, category, date, evidence | Budget aggregation |
| `learning.session.completed` | Learning module | Goal, duration, language, result | Progress summary |

## 3. Outbound call event lifecycle

```mermaid
sequenceDiagram
  participant UI as Web App
  participant API as Vercel API
  participant DB as Neon
  participant Q as Upstash QStash
  participant VA as Sarvam Voice Agent
  participant TEL as Telephony Provider
  participant W as Vendor

  UI->>API: Confirm requirements + execute
  API->>DB: Save authorization + READY state
  API->>Q: Enqueue discovery job
  Q->>API: Deliver discovery job
  API->>DB: Save candidates; atomically claim next
  API->>VA: POST Instant Outbound (one vendor)
  VA->>TEL: Place call
  TEL->>W: Ring/connect
  VA-->>API: Call-ended webhook (after attempt)
  API->>DB: Deduplicate, correlate attempt, persist raw event
  API->>DB: Evaluate hard gates; close active attempt
  alt All mandatory gates pass
    API->>DB: MATCH_FOUND; cancel pending candidates
  else Rejected / incomplete / no answer
    API->>Q: Enqueue next candidate only now
  end
```

## 4. Webhook processing algorithm

1. Accept provider POST on the dedicated webhook route.
2. Apply configured authentication/correlation controls and rate limits. Confirm exact Sarvam-supported signing/auth behaviour in the deployed workspace; do not invent signature headers.
3. Validate schema: `attempt_id`, `status`, `channel_info`, `app_id`, `app_version`; optional `interaction_id`, `duration`, `failure_reason`, `final_agent_variables`, `webhook_config.metadata` and `interaction_transcript`.
4. Find the internal attempt by provider `attempt_id`; use `webhook_config.metadata` only as a correlation aid, not as sole trust.
5. Insert event with unique `(provider, event_key)`; duplicate event returns success without repeating side effects.
6. Lock request and attempt rows. Confirm this attempt is currently active for the request.
7. Update terminal call state and append audit event.
8. Evaluate final structured facts with deterministic hard gates.
9. If matched, set `MATCH_FOUND` and invalidate any queued next-call job.
10. Otherwise enqueue `start-next-candidate` only after transaction commits.
11. Fetch recording/transcript asynchronously when interaction ID exists.
12. Reconcile webhook-missing cases through Analytics API; do not start another call while status is still ambiguous.

## 5. Idempotency keys

- Client execute: caller-provided `Idempotency-Key` unique per workspace/user command.
- Call initiation: internal `call_attempt_id` unique before external API request.
- Provider webhook: `provider + attempt_id + terminal status` or a provider delivery ID if later documented.
- Queue job: stable job ID derived from action + entity + version.
- Booking: unique `request_id` in initial schema prevents duplicate confirmed booking rows.

## 6. Outbox and reconciliation

For reliable production processing, write `outbox_events` in the same DB transaction as state changes. A dispatcher sends rows to QStash and marks them delivered. Failed sends retry with exponential backoff. A reconciliation job examines calls stuck in `INITIATION_UNKNOWN`, `INITIATING`, `RINGING` or `CONNECTED` and checks Sarvam Analytics before changing state. A stale call must not be assumed ended simply because a timer elapsed.
