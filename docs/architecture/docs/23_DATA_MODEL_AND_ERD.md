# DailySarvam Data Model and Entity Relationships

## 1. Core ownership model

Every user-owned operational record belongs to a `workspace_id`. A workspace is `PERSONAL`, `FAMILY`, `BUSINESS` or `ORGANISATION`. Access requires an active workspace membership and role check. The application derives the current user/workspace from the authenticated session; never trust a browser-submitted workspace ID without verifying membership.

## 2. Entity relationship overview

```mermaid
erDiagram
  PROFILES ||--o{ WORKSPACE_MEMBERS : joins
  WORKSPACES ||--o{ WORKSPACE_MEMBERS : contains
  WORKSPACES ||--o{ PRIVATE_LOCATIONS : stores
  WORKSPACES ||--o{ USER_CONSENTS : records
  WORKSPACES ||--o{ SERVICE_REQUESTS : owns
  PRIVATE_LOCATIONS ||--o{ SERVICE_REQUESTS : used_by
  SERVICE_REQUESTS ||--o{ SERVICE_REQUEST_CANDIDATES : discovers
  VENDORS ||--o{ SERVICE_REQUEST_CANDIDATES : considered
  VENDORS ||--o{ VENDOR_SOURCES : listed_at
  SERVICE_REQUEST_CANDIDATES ||--o{ VENDOR_CONTACT_REQUESTS : requests_appointment
  SERVICE_REQUEST_CANDIDATES ||--o{ CALL_ATTEMPTS : called_in
  SERVICE_REQUESTS ||--o{ CALL_ATTEMPTS : has
  CALL_ATTEMPTS ||--o{ VENDOR_QUOTES : produces
  SERVICE_REQUESTS ||--o| BOOKINGS : may_create
  BOOKINGS ||--o{ DOCUMENTS : evidenced_by
  CALL_ATTEMPTS ||--o{ DOCUMENTS : recorded_as
  SERVICE_REQUESTS ||--o{ DOCUMENTS : documented_by
  WORKSPACES ||--o{ COMMITMENTS : tracks
  COMMITMENTS ||--o{ TASKS : decomposes_into
  WORKSPACES ||--o{ TASKS : owns
  TASKS ||--o{ REMINDERS : schedules
  COMMITMENTS ||--o{ REMINDERS : reminds
  WORKSPACES ||--o{ EXPENSES : records
  WORKSPACES ||--o{ FINANCIAL_OBLIGATIONS : tracks
  WORKSPACES ||--o{ LEARNING_GOALS : contains
  LEARNING_GOALS ||--o{ LEARNING_SESSIONS : records
  WORKSPACES ||--o{ ACTIVITY_EVENTS : timelines
  WORKSPACES ||--o{ OUTBOX_EVENTS : dispatches
```

## 3. Table groups

### Identity and access
- `profiles`: application user identity linked to external auth subject.
- `workspaces`: personal/family/business/organisation boundary.
- `workspace_members`: role and membership status.
- `user_settings`: language, calling preferences, default budgets/radius/caps.
- `user_consents`: purpose-specific permission records with scope and timestamps.

### Private location and contact data
- `private_locations`: encrypted exact address and coordinates plus a coarse search centre. Keep encrypted fields separate from search metadata.
- `vendors`: canonical business/provider record; phone encrypted, with HMAC for deduplication.
- `vendor_sources`: evidence and listing source for a vendor.
- `vendor_suppressions`: do-not-call / refusal suppression.
- `vendor_contact_requests`: approved official-platform/email/form requests when no phone number is available; submission does not equal booking.

### Service execution
- `service_requests`: aggregate root for each user instruction and all hard constraints.
- `service_request_candidates`: ordered vendor candidates, source evidence and gate results.
- `call_attempts`: one record per initiated call; `sarvam_attempt_id` is provider string, `id` is internal UUID. Unique partial indexes enforce one active call per request and one per workspace by default.
- `vendor_quotes`: normalised itemised charges and terms.
- `bookings`: selected provider appointment and confirmation history; a partial unique index prevents more than one active booking per request while allowing cancelled history.
- `webhook_events`: provider event inbox with idempotency.

### Everyday commitment management
- `commitments`: shared memory of who promised what, owner, due time, money, next action and evidence.
- `tasks`: executable next steps; can link back to a commitment or service request.
- `reminders`: scheduled delivery records.
- `activity_events`: append-oriented workspace timeline.

### Finance and learning
- `expenses`: actual spending records and receipts.
- `financial_obligations`: payable/receivable/bills/dues and due dates; this table records obligations, not payment execution.
- `learning_goals`: longer-term skill/practice goals.
- `learning_sessions`: one daily practice event per goal/user/date.

### Documents and reliable background processing
- `documents`: private file metadata, type, storage key, checksum, retention and access scope.
- `outbox_events`: durable work items that must be dispatched after a database transaction commits.
- `audit_logs`: who/what performed an important action, with before/after states and no raw secrets.

## 4. Critical identifier distinction

- `service_requests.active_attempt_id`: internal UUID referencing `call_attempts.id`.
- `call_attempts.sarvam_attempt_id`: provider-generated string returned by Sarvam Instant Outbound.
- `call_attempts.sarvam_interaction_id`: provider interaction ID for connected calls and Analytics retrieval.

Never write Sarvam's string `attempt_id` into a UUID column.

## 5. Sensitive field strategy

- Encrypt exact address, house/flat number, postal code, exact coordinates and phone numbers at application layer.
- Store HMACs only when equality matching/deduplication is needed; HMAC is not reversible.
- Keep coarse location and source evidence separate from exact location.
- Do not put sensitive fields in `activity_events.payload_redacted`, `outbox_events.payload`, queue names or logs.
- Use private object storage; `documents.storage_key` is never a public URL.

## 6. Migration order

1. `db/001_initial_schema.sql`
2. `db/002_daily_life_modules.sql`

These are starter migrations. Apply them to a clean development database first, review foreign keys/indexes, then add selected authentication-provider RLS policies and repository authorization tests before any multi-user production deployment. Migration 002 is intended to be applied once by a migration runner; do not re-run it manually against a database where its constraints already exist.
