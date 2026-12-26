-- DailySarvam additional everyday-life modules.
-- Apply after 001_initial_schema.sql.
-- Workspace isolation/RLS must be added after selecting the auth/session strategy.

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  commitment_id UUID REFERENCES commitments(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','IN_PROGRESS','WAITING','DONE','CANCELLED')),
  priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW','NORMAL','HIGH','URGENT')),
  assigned_to UUID REFERENCES profiles(id),
  due_at TIMESTAMPTZ,
  next_action TEXT,
  source_type TEXT NOT NULL DEFAULT 'MANUAL' CHECK (source_type IN ('VOICE','TEXT','AGENT','DOCUMENT','MANUAL','INTEGRATION')),
  source_ref JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ,
  completion_evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tasks_workspace_status_due ON tasks(workspace_id, status, due_at);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_due ON tasks(assigned_to, status, due_at);

CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  commitment_id UUID REFERENCES commitments(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL DEFAULT 'IN_APP' CHECK (reminder_type IN ('IN_APP','PUSH','EMAIL','VOICE','WHATSAPP')),
  scheduled_at TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  status TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED','SENDING','SENT','SNOOZED','CANCELLED','FAILED')),
  snoozed_until TIMESTAMPTZ,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  delivery_ref TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (task_id IS NOT NULL OR commitment_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_reminders_due ON reminders(status, scheduled_at) WHERE status IN ('SCHEDULED','SNOOZED');

CREATE TABLE IF NOT EXISTS financial_obligations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  obligation_type TEXT NOT NULL CHECK (obligation_type IN ('PAYABLE','RECEIVABLE','BILL','LOAN_DUE','SUBSCRIPTION','OTHER')),
  counterparty_label TEXT,
  description TEXT NOT NULL,
  amount_inr NUMERIC(12,2) NOT NULL CHECK (amount_inr >= 0),
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','PARTIALLY_PAID','PAID','OVERDUE','DISPUTED','CANCELLED')),
  related_commitment_id UUID REFERENCES commitments(id) ON DELETE SET NULL,
  related_request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_financial_obligations_due ON financial_obligations(workspace_id, status, due_date);

CREATE TABLE IF NOT EXISTS learning_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_goal_id UUID NOT NULL REFERENCES learning_goals(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  session_date DATE NOT NULL,
  language_code TEXT NOT NULL,
  content_source TEXT NOT NULL DEFAULT 'GENERATED' CHECK (content_source IN ('GENERATED','CONTENT_STUDIO','CURATED','USER_PROVIDED')),
  topic TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 0 CHECK (duration_minutes >= 0),
  completion_status TEXT NOT NULL DEFAULT 'STARTED' CHECK (completion_status IN ('STARTED','COMPLETED','SKIPPED','ABANDONED')),
  result JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE(learning_goal_id, user_id, session_date)
);
CREATE INDEX IF NOT EXISTS idx_learning_sessions_user_date ON learning_sessions(user_id, session_date DESC);

CREATE TABLE IF NOT EXISTS activity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES profiles(id),
  actor_type TEXT NOT NULL CHECK (actor_type IN ('USER','SYSTEM','AGENT','PROVIDER')),
  event_name TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  payload_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_activity_events_workspace_time ON activity_events(workspace_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_events_entity ON activity_events(entity_type, entity_id, occurred_at DESC);

CREATE TABLE IF NOT EXISTS outbox_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  aggregate_type TEXT NOT NULL,
  aggregate_id UUID NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','DISPATCHING','DISPATCHED','RETRY','DEAD')),
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error TEXT,
  dispatched_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_outbox_dispatch ON outbox_events(status, available_at) WHERE status IN ('PENDING','RETRY');

-- Suggested consistency links for state visibility. Apply only after 001 is installed.
ALTER TABLE service_requests
  ADD CONSTRAINT fk_service_requests_active_candidate
  FOREIGN KEY (active_candidate_id) REFERENCES service_request_candidates(id)
  DEFERRABLE INITIALLY DEFERRED;

ALTER TABLE service_requests
  ADD CONSTRAINT fk_service_requests_active_attempt
  FOREIGN KEY (active_attempt_id) REFERENCES call_attempts(id)
  DEFERRABLE INITIALLY DEFERRED;


CREATE TABLE IF NOT EXISTS vendor_contact_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES service_request_candidates(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  channel_type TEXT NOT NULL CHECK (channel_type IN ('OFFICIAL_PLATFORM','EMAIL','WEB_FORM','PARTNER_API')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','SUBMITTED','ACKNOWLEDGED','NEEDS_MORE_INFO','DECLINED','EXPIRED','FAILED')),
  external_request_ref TEXT,
  submitted_fields_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
  response_metadata_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
  submitted_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_vendor_contact_requests_request ON vendor_contact_requests(request_id, created_at DESC);
