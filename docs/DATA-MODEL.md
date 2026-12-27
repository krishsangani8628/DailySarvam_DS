# DailySarvam Data Model (Neon PostgreSQL + Alembic)

Authoritative ORM models live in `backend/app/db/models/` and migrations in `backend/app/db/migrations/`:
- Identity & multi-site vault: `users`, `workspaces`, `guest_sessions`, `locations`, `private_location_secrets`, `assets`, `site_service_history`
- Section 24 multi-problem intake: `intake_batches`, `intake_items`, `intake_item_relations`, `execution_plans`, `execution_plan_steps`, `clarification_queue`, `batch_events`, `language_capabilities`
- Execution & sequential calling: `action_requests`, `action_approvals`, `service_requests`, `vendor_candidates`, `call_attempts` (with DB partial-unique active call guard), `vendor_quotes`, `bookings`, `web_runs`, `complaints`
- Documents, medical, family/business/finance, learning, outbox & webhook dedupe (`webhook_events`, `outbox_events`, `idempotency_keys`).

