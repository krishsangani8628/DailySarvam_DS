# DailySarvam API Contracts

Base path: `/api/v1`. All endpoints require authentication except provider webhooks. Every request is scoped to an authorized `workspace_id`. Do not trust a workspace ID supplied by the browser until membership is checked.

## 1. Main endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/voice/intake` | Upload/submit a voice clip or text request; returns parsed draft |
| POST | `/service-requests` | Create a structured service request |
| GET | `/service-requests/:id` | Read request and state |
| PATCH | `/service-requests/:id` | Edit draft fields only before execution |
| POST | `/service-requests/:id/confirm` | Freeze requirements version and user permissions |
| POST | `/service-requests/:id/execute` | Start discovery and candidate orchestration |
| POST | `/service-requests/:id/cancel` | Cancel future calls and ask active attempt to stop if supported |
| GET | `/service-requests/:id/timeline` | Timeline of discovery, calls, match, booking and follow-ups |
| GET | `/service-requests/:id/candidates` | Candidate list and source evidence |
| POST | `/service-requests/:id/candidates/:candidate_id/appointment-requests` | Submit a permitted official-platform appointment/contact request when no phone is available |
| GET | `/service-requests/:id/calls` | Call attempts and outcomes |
| GET | `/service-requests/:id/quotes` | Quote breakdowns |
| POST | `/service-requests/:id/approve-address-release` | Explicit exact-address release approval for selected vendor |
| POST | `/service-requests/:id/approve-booking` | User approves terms / auto-book one request |
| POST | `/internal/voice-tools/validate-quote` | Scoped Voice Agent tool: evaluate quote fields against hard rules |
| POST | `/internal/voice-tools/record-vendor-confirmation` | Scoped Voice Agent tool: save vendor read-back response; does not auto-confirm booking |
| GET | `/bookings/:id` | Booking and appointment details |
| POST | `/bookings/:id/confirm-completion` | User confirms work completion |
| GET | `/documents/:id/download` | Authorized short-lived private file download |
| POST | `/webhooks/sarvam/instant-outbound` | Sarvam call-ended webhook |
| POST | `/webhooks/sarvam/campaign` | Optional campaign webhook; not the preferred MVP path |
| POST | `/webhooks/qstash` | Queue callback / signed QStash delivery |

## 2. Voice intake contract

`POST /voice/intake` (`multipart/form-data` with `audio` and `workspace_id`) or JSON text fallback.

Response draft:

```json
{
  "request_id": "uuid",
  "status": "NEEDS_CONFIRMATION",
  "extracted": {
    "category": "plumbing",
    "problem_description": "ઘરમાં પાઇપ લીકેજ થાય છે; exact source unknown",
    "minimum_experience_years": 5,
    "budget_min_inr": 5000,
    "budget_target_inr": 7000,
    "budget_max_inr": 10000,
    "search_radius_km": 50,
    "search_area_label": "User-approved area label",
    "preferred_windows": [{"date":"2026-12-27","start":"15:00","end":"18:00","timezone":"Asia/Kolkata"}],
    "exact_address_release_policy": "ASK_USER_AFTER_MATCH",
    "auto_book_allowed": false,
    "payment_allowed": false
  },
  "needs_clarification": ["Is the ₹10,000 cap inclusive of visit fee and materials?"],
  "source_language": "gu-IN"
}
```

All values are proposals until user confirmation. The parser cannot silently infer a budget ceiling or exact location.

## 3. Execute request contract

`POST /service-requests/:id/execute`

```json
{
  "requirements_version": 2,
  "user_confirmed": true,
  "permissions": {
    "outbound_vendor_calls": true,
    "recording_disclosure_and_consent_required": true,
    "share_society_name": false,
    "release_exact_address_after_match": false,
    "auto_book_if_all_terms_match": false,
    "payments": false
  }
}
```

Backend validates stored consent records; the body is not itself sufficient proof of consent.

## 4. Sarvam Instant Outbound adapter

The actual Sarvam request is constructed server-side. Current documented endpoint:

`POST https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds`

Headers:

```http
X-API-Key: ${SARVAM_VOICE_API_KEY}
Content-Type: application/json
```

Request shape (replace with the exact app/connection IDs from the user's Sarvam workspace):

```json
{
  "app_config": {
    "app_id": "${SARVAM_VOICE_APP_ID}",
    "app_version": 1,
    "agent_variables": {
      "internal_request_id": "<uuid>",
      "vendor_display_name": "<vendor name>",
      "service_category": "plumbing",
      "problem_description": "Pipe leakage; exact source unknown",
      "minimum_experience_years": 5,
      "budget_target_inr": 7000,
      "budget_max_inr_private": 10000,
      "do_not_disclose_budget_max": true,
      "permitted_area_label": "User-approved locality",
      "preferred_arrival_window": "2026-12-27 15:00-18:00 Asia/Kolkata",
      "exact_address_release_allowed": false,
      "recording_notice_required": true,
      "question_pack_version": "plumbing-v1"
    },
    "connection_config": {
      "connection_id": "${SARVAM_CONNECTION_ID}",
      "agent_phone_number": "${SARVAM_AGENT_PHONE_NUMBER}"
    }
  },
  "user_config": {
    "user_phone_number": "+91XXXXXXXXXX"
  },
  "webhook_config": {
    "url": "${APP_URL}/api/v1/webhooks/sarvam/instant-outbound",
    "metadata": {
      "request_id": "<uuid>",
      "candidate_id": "<uuid>",
      "call_attempt_id": "<uuid>"
    }
  }
}
```

The current documented `WebhookConfig` accepts `url` and optional `metadata`; `OutboundAgentConfig` also supports optional `agent_variables`, `app_type` and `app_overrides`. The example variables above are a proposed DailySarvam contract, not Sarvam-required field names. Include only coarse/approved fields: never pass exact address, personal mobile, documents or raw private notes. The private budget maximum may be available to the agent only as a non-disclosure constraint; backend still rejects any over-cap quote. Do not rely on prompt compliance for enforcement. Confirm field wiring in the Sarvam app and test in the workspace before production.

Expected response:

```json
{ "attempt_id": "sarvam-attempt-id" }
```

The webhook returns the same provider `attempt_id`, a status (`connected`, `no_answer`, `busy`, `failed`), `interaction_id` when a conversation was created, and the echoed `webhook_config.metadata`. Sarvam documents `interaction_transcript[].en_text` as English text (translated when the original call is in another language); do not treat this field as the original-language transcript.

## 5. Sarvam webhook handling

Documented call status values: `connected`, `no_answer`, `busy`, `failed`. A connected attempt can include `interaction_id`, duration, final agent variables and turn transcript. No-answer attempts may have `interaction_id: null`.

Handler requirements:
- Validate expected provider webhook authentication/secret if supported; do not assume an undocumented signature.
- Read `webhook_config.metadata` and correlate `request_id`, `candidate_id` and `call_attempt_id` against a stored pending attempt. The top-level `attempt_id` is the provider-generated call-attempt identifier; look it up in `call_attempts.sarvam_attempt_id` (TEXT), not in `service_requests.active_attempt_id` (internal UUID).
- Persist raw payload privately (redact phone/address before logs).
- Enforce unique `(provider,event_key)` / `attempt_id` idempotency.
- Verify that the event matches the request's active attempt.
- Update terminal status exactly once.
- Trigger result evaluation only after persisted state.
- Only then enqueue next candidate, and only if current request is not cancelled/matched.

## 6. Appointment request without a vendor phone number

`POST /service-requests/:id/candidates/:candidate_id/appointment-requests`

Use only when the candidate has no callable phone number but an official/approved platform provides a permitted appointment-request channel. Require scoped platform/source authorization and a user-approved list of fields before submission. Do not submit the exact address, house/flat number, personal mobile or identity documents unless separately required, lawful and explicitly approved.

Response:

```json
{
  "contact_request_id": "uuid",
  "status": "SUBMITTED",
  "channel_type": "OFFICIAL_PLATFORM",
  "external_request_ref": "provider-reference",
  "next_action": "WAIT_FOR_VENDOR_RESPONSE"
}
```

`SUBMITTED` or `ACKNOWLEDGED` is not a confirmed booking. Booking still requires vendor confirmation of service scope, total price/charges, date/time window, location permissions and final terms. If the platform requires CAPTCHA, OTP, KYC or manual legal acceptance, stop and ask the user rather than bypassing it.

## 7. Match result contract

```json
{
  "candidate_id": "uuid",
  "decision": "MATCH | PARTIAL_MATCH | NOT_MATCH | NEEDS_REVIEW",
  "hard_gates": {
    "service_scope": true,
    "distance": true,
    "experience": true,
    "budget_total": true,
    "availability": true,
    "location_disclosure": true,
    "charges_clear": false,
    "recording_consent": true
  },
  "failed_or_unknown": ["charges_clear"],
  "reason": "Additional charges may apply after inspection; total not bounded.",
  "next_action": "ASK_VENDOR_CLARIFICATION_OR_TRY_NEXT"
}
```

`decision` is generated by deterministic backend rules from normalized facts, never accepted directly from an LLM string.

## 8. Booking approval contract

`POST /service-requests/:id/approve-booking`

```json
{
  "candidate_id": "uuid",
  "approve_terms": true,
  "approve_exact_address_release": true,
  "approved_address_id": "uuid",
  "auto_book_scope": "THIS_REQUEST_ONLY"
}
```

The backend checks membership/owner rights, request still `MATCH_FOUND`, all required terms, budget cap, address policy and consent before creating `CONFIRMED` booking. A partial unique index allows only one active booking per request while retaining cancelled/vendor-cancelled history. Payment remains false unless there is a separate explicit payment authorization flow.

## 9. Error codes

- `REQUEST_NOT_FOUND`
- `WORKSPACE_ACCESS_DENIED`
- `REQUIREMENTS_NOT_CONFIRMED`
- `OUTBOUND_CALLS_NOT_AUTHORIZED`
- `ACTIVE_CALL_EXISTS`
- `REQUEST_ALREADY_CANCELLED`
- `NO_ELIGIBLE_VENDOR`
- `NO_CONTACT_CHANNEL`
- `PLATFORM_PERMISSION_REQUIRED`
- `BUDGET_CAP_EXCEEDED`
- `ADDRESS_RELEASE_NOT_APPROVED`
- `BOOKING_TERMS_INCOMPLETE`
- `PROVIDER_RATE_LIMIT`
- `PROVIDER_UNAVAILABLE`
- `WEBHOOK_DUPLICATE` (return 200; no repeat side effects)
- `WEBHOOK_UNMATCHED_ATTEMPT`

## 10. API implementation notes

- Use `Idempotency-Key` for client commands that start workflow/booking.
- Use schema validation (Zod or equivalent) on all inbound requests and provider payloads.
- Avoid logging raw request bodies where PII may appear.
- Use UTC timestamps in DB; render in Asia/Kolkata.
- Version requirements on edit; a request cannot execute if the user edited constraints after confirmation without reconfirming.
