# End-to-End System Architecture

## 1. Architecture principles

1. **Voice-first, not voice-only:** speech is the easiest input/output, but every critical field remains visible/editable.
2. **Backend is the authority:** budgets, PII, bookings, consent, concurrency and permissions are enforced server-side.
3. **LLM interprets; deterministic code decides:** AI extracts and converses; a rules engine applies hard conditions.
4. **One call at a time:** default one active outbound call per workspace across all service requests, enforced by PostgreSQL transaction + unique partial index + queue discipline.
5. **Event-driven:** calls take minutes; HTTP endpoints never wait for the call to end. Sarvam webhooks resume the workflow.
6. **Evidence-first:** keep source, timestamp, vendor claim, external proof and user approval separate.
7. **Privacy minimisation:** discovery gets coarse location; the voice agent gets only permitted fields; exact address is held separately encrypted.
8. **Provider replaceability:** vendor search, object storage and telephony are adapters so the product is not locked to one external directory/carrier.

## 2. Logical architecture

```mermaid
flowchart TB
  U[User: Voice or Text] --> WEB[DailySarvam Web App<br/>Vite + HTML/CSS/JS]
  WEB --> API[Vercel Node.js API]
  API --> AUTH[Auth + Workspace Policy]
  API --> INTAKE[Voice/Text Intake Service]
  INTAKE --> SARAS[Saaras v4 / Browser Upload]
  INTAKE --> LLM[Sarvam 105B via Token Factory]
  LLM --> VALIDATE[Structured Request Validator]
  VALIDATE --> DB[(Neon PostgreSQL)]
  VALIDATE --> ORCH[Service Orchestrator]
  ORCH --> DISC[Vendor Source Adapters]
  DISC --> MATCH[Deterministic Matching Engine]
  MATCH --> DB
  ORCH --> LOCK[Request-level DB Lock]
  LOCK --> OUT[Instant Outbound Adapter]
  OUT --> VA[Sarvam Voice Agents]
  VA --> TEL[Approved Telephony Carrier]
  TEL --> V[Vendor]
  VA --> WH[Call-end Webhook]
  WH --> API
  API --> EVAL[Result Parser + Hard-rule Evaluator]
  EVAL -->|Reject/Partial| ORCH
  EVAL -->|Match| BOOK[Booking & Address Approval]
  BOOK --> DB
  WH --> ANALYTICS[Sarvam Analytics: Transcript/WAV/Trace]
  ANALYTICS --> SPEECH[Saaras Batch: Verbatim + Diarization + Word Timestamps]
  SPEECH --> FILES[Private Object Storage]
  FILES --> REPORT[DOCX/PDF/JSON Report Builder]
  REPORT --> TTS[Bulbul v4 Flash]
  TTS --> USER[User Audio Summary + Dashboard]
  ORCH --> Q[Upstash QStash/Redis]
  DB --> AUDIT[Audit & Metrics]
```

## 3. Runtime components

### Frontend — Vercel static app
- Vanilla HTML/CSS/JavaScript built with Vite.
- Screens: Voice Home, Confirm Request, Request Timeline, Vendor Search, Active Call, Candidate Comparison, Quote Breakdown, Booking Approval, Call Recordings, Transcript, Expenses, Commitments, Learning, Settings.
- Client calls only DailySarvam API. Never call Sarvam with a production key from browser.
- Subscribe to status using polling/SSE or managed realtime later; polling is adequate for hackathon MVP.

### API — Vercel Functions (Node.js)
- Authentication and workspace checks.
- Request intake, user confirmation and permission checks.
- Sarvam API adapter and vendor-provider adapters.
- Webhook endpoint and idempotency handling.
- Match/booking/report endpoints.
- Respond quickly. Do not hold a request open while a vendor phone call continues.

### Orchestration — database-driven state machine
- `service_requests` row acts as the aggregate root.
- Transaction locks request row (`SELECT ... FOR UPDATE`) before claiming next call.
- Unique partial indexes prevent two active call attempts for one request and, by default, for one workspace across multiple requests.
- Store Sarvam `attempt_id` immediately after call creation in `call_attempts.sarvam_attempt_id` (TEXT). `service_requests.active_attempt_id` stores the internal `call_attempts.id` UUID, not the provider string.
- Webhook updates call state idempotently and kicks off result evaluation.
- Start the next call only after current attempt is terminal and request still active.

### Queue and scheduling — Upstash
- QStash schedules asynchronous `discover`, `start-next-call`, `fetch-recording`, `transcribe`, `generate-report`, `follow-up` jobs.
- Queue callback should be short and idempotent.
- Redis is a secondary distributed mutex/rate limiter; PostgreSQL remains the source of truth.
- A QStash FIFO queue alone is not sufficient for call sequencing if a job returns immediately after dial initiation. The next job must be created only by the call-end webhook handler after the previous call has actually ended.

### Database — Neon PostgreSQL
- Multi-tenant users/workspaces.
- Service requests, vendors, candidates, call attempts, quote lines, bookings, consent, events, audit and documents.
- Use pooled connection string for serverless request handlers; direct connection only for migrations/administrative tasks.
- Encrypt PII at application layer; keep encryption key outside DB.

### File storage
- Private S3-compatible object store for WAV, original transcript JSON, DOCX/PDF and MP3.
- Database stores metadata, storage key, checksum, duration, language, retention deadline and permissions.
- Signed URLs are generated server-side with short expiry after permission check.
- Never expose Sarvam public-signed recording links as the default application storage model.

## 4. Service-call lifecycle sequence

```mermaid
sequenceDiagram
  actor User
  participant Web as Web App
  participant API as Vercel API
  participant DB as Neon DB
  participant Search as Vendor Search
  participant Sarvam as Sarvam Voice Agents
  participant Vendor
  participant Files as Private Storage

  User->>Web: Speaks problem + budget + radius + time
  Web->>API: Submit audio/text
  API->>DB: Save draft and permissions
  API->>Web: Structured request for confirmation
  User->>Web: Confirm request
  Web->>API: Confirm + execute
  API->>Search: Search coarse area / radius
  Search-->>API: Source-backed candidates
  API->>DB: Save candidates in ranked order
  API->>DB: Lock request + mark candidate 1 active
  API->>Sarvam: Instant outbound call to Vendor 1
  Sarvam-->>API: attempt_id
  Sarvam->>Vendor: Call + conversation
  Vendor-->>Sarvam: Answers
  Sarvam->>API: Call-ended webhook
  API->>DB: Save event, transcript variables, final status
  API->>API: Apply hard gates
  alt Vendor fails mandatory conditions
    API->>DB: Mark not_match/partial
    API->>DB: Release active-call lock
    API->>Sarvam: Call Vendor 2
  else Vendor meets all gates
    API->>DB: Mark match; stop candidate queue
    API-->>Web: Request approval / final terms
  end
  Sarvam-->>API: interaction_id available
  API->>Sarvam: Fetch WAV + transcript + trace
  Sarvam-->>API: WAV + call records
  API->>Files: Store private audio/report files
  API-->>Web: Final summary and booking status
```

## 5. Service-level boundaries

| Service | Owns | Must not own |
|---|---|---|
| Request Intake | Speech-to-structured request, clarification | Directly calling vendors |
| Vendor Discovery | Sources, location radius, candidate evidence | Booking or address disclosure |
| Call Orchestrator | Queue, active call lock, state transitions | Inventing call result |
| Sarvam Voice Agent | Natural call conversation and data extraction | Authority to exceed budget or choose next vendor |
| Matching Engine | Hard gates and weighted ranking | Free-form AI override of hard rules |
| Booking Service | User policy, exact appointment and disclosures | Payment without approval |
| Reporting Service | Evidence, transcript, audio and report outputs | Treating low-confidence extraction as verified fact |

## 6. Error handling

- Sarvam create-call API timeout: mark `INITIATION_UNKNOWN`; query attempt state before retry to avoid duplicate calls.
- Webhook duplicates: insert event with unique `attempt_id` + event key; return 200 after persisted.
- Webhook missing: schedule reconciliation using Sarvam Analytics API; do not assume the vendor call ended.
- Vendor no answer/busy: terminal attempt; retry only under per-request retry policy, then next candidate.
- Recording not ready: asynchronous retry with bounded backoff; do not block call matching.
- Saaras/Document generation fails: keep booking result; set report state to pending and retry separately.
- DB unavailable: do not dial; fail closed.
- Queue redelivery: idempotency key and state check prevent duplicate start.
- User cancels while call active: set cancellation requested; do not start next candidate; let active call end or terminate through supported provider operation if available.

## 7. Availability and recovery

- Request state and candidate state persisted before external side effects.
- Outbound request idempotency token generated locally; Sarvam `attempt_id` stored after response.
- Use a transactional outbox table for queue messages if the MVP requires robust delivery.
- Reconciliation job compares active attempts with Sarvam Analytics to repair missed webhook events.
- Daily backup/restore practice for Neon; file storage lifecycle policy and deletion job.
- Structured logs use `request_id`, `candidate_id`, `attempt_id`, `interaction_id`, no full phone/address.
