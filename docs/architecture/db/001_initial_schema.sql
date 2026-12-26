-- DailySarvam starter schema (PostgreSQL / Neon)
-- PII fields are ciphertext produced by the application layer. Do not store raw address/phone values.
-- Run migrations using a direct Neon connection; use the pooled connection for serverless runtime.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_subject TEXT NOT NULL UNIQUE,
  display_name TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'gu-IN',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  workspace_type TEXT NOT NULL CHECK (workspace_type IN ('PERSONAL','FAMILY','BUSINESS','ORGANISATION')),
  owner_user_id UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workspace_members (
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('OWNER','ADMIN','MEMBER','VIEWER')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('INVITED','ACTIVE','SUSPENDED','REMOVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id)
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  preferred_audio_language TEXT NOT NULL DEFAULT 'gu-IN',
  vendor_calling_enabled BOOLEAN NOT NULL DEFAULT false,
  default_search_radius_km INTEGER NOT NULL DEFAULT 25 CHECK (default_search_radius_km BETWEEN 1 AND 50),
  default_recording_policy TEXT NOT NULL DEFAULT 'REQUIRE_DISCLOSURE_AND_CONSENT'
    CHECK (default_recording_policy IN ('REQUIRE_DISCLOSURE_AND_CONSENT','RECORD_ONLY_IF_CONSENTED','NO_RECORDING')),
  default_auto_booking BOOLEAN NOT NULL DEFAULT false,
  default_exact_address_release BOOLEAN NOT NULL DEFAULT false,
  max_vendor_attempts INTEGER NOT NULL DEFAULT 5 CHECK (max_vendor_attempts BETWEEN 1 AND 20),
  max_call_minutes INTEGER NOT NULL DEFAULT 3 CHECK (max_call_minutes BETWEEN 1 AND 15),
  notification_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS private_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL REFERENCES profiles(id),
  label TEXT NOT NULL,
  exact_address_ciphertext BYTEA NOT NULL,
  encryption_key_version TEXT NOT NULL,
  house_number_ciphertext BYTEA,
  flat_number_ciphertext BYTEA,
  society_name_ciphertext BYTEA,
  area_label TEXT,
  city TEXT,
  state TEXT,
  postal_code_ciphertext BYTEA,
  exact_lat_ciphertext BYTEA,
  exact_lng_ciphertext BYTEA,
  search_lat DOUBLE PRECISION,
  search_lng DOUBLE PRECISION,
  search_precision_m INTEGER NOT NULL DEFAULT 1000,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_private_locations_workspace ON private_locations(workspace_id);

CREATE TABLE IF NOT EXISTS user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  consent_type TEXT NOT NULL CHECK (consent_type IN (
    'OUTBOUND_VENDOR_CALLS','CALL_RECORDING','SOCIETY_DISCLOSURE','EXACT_ADDRESS_RELEASE',
    'AUTO_BOOKING','DATA_PROCESSING','PLATFORM_SIGNUP','DOCUMENT_UPLOAD'
  )),
  scope JSONB NOT NULL DEFAULT '{}'::jsonb,
  granted BOOLEAN NOT NULL,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT 'APP_UI',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_user_consents_scope ON user_consents(workspace_id, user_id, consent_type, granted);

CREATE TABLE IF NOT EXISTS service_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  private_location_id UUID REFERENCES private_locations(id),
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
    'DRAFT','NEEDS_CONFIRMATION','READY','DISCOVERING','SCREENING','CALLING','EVALUATING',
    'MATCH_FOUND','NEEDS_USER_REVIEW','EXHAUSTED','BOOKING_PENDING','BOOKED','VISIT_PENDING',
    'WORK_IN_PROGRESS','COMPLETED','CANCELLED','EXPIRED','FAILED'
  )),
  category TEXT NOT NULL,
  subcategory TEXT,
  problem_description TEXT NOT NULL,
  user_language TEXT NOT NULL DEFAULT 'gu-IN',
  vendor_language_preference TEXT,
  min_experience_years NUMERIC(5,2),
  budget_min_inr NUMERIC(12,2),
  budget_target_inr NUMERIC(12,2),
  budget_max_inr NUMERIC(12,2),
  search_radius_km INTEGER NOT NULL DEFAULT 25 CHECK (search_radius_km BETWEEN 1 AND 50),
  search_area_label TEXT,
  search_lat DOUBLE PRECISION,
  search_lng DOUBLE PRECISION,
  search_precision_m INTEGER DEFAULT 1000,
  preferred_windows JSONB NOT NULL DEFAULT '[]'::jsonb,
  service_constraints JSONB NOT NULL DEFAULT '{}'::jsonb,
  question_pack_version TEXT,
  exact_address_release_policy TEXT NOT NULL DEFAULT 'ASK_USER_AFTER_MATCH'
    CHECK (exact_address_release_policy IN ('NEVER','ASK_USER_AFTER_MATCH','AUTO_RELEASE_AFTER_MATCH')),
  society_name_release_allowed BOOLEAN NOT NULL DEFAULT false,
  auto_book_allowed BOOLEAN NOT NULL DEFAULT false,
  payment_allowed BOOLEAN NOT NULL DEFAULT false,
  recording_policy TEXT NOT NULL DEFAULT 'REQUIRE_DISCLOSURE_AND_CONSENT',
  max_vendor_attempts INTEGER NOT NULL DEFAULT 5 CHECK (max_vendor_attempts BETWEEN 1 AND 20),
  retry_policy JSONB NOT NULL DEFAULT '{"no_answer_retries":0,"busy_retries":0}'::jsonb,
  active_candidate_id UUID,
  active_attempt_id UUID,
  confirmed_requirements JSONB NOT NULL DEFAULT '{}'::jsonb,
  requirements_version INTEGER NOT NULL DEFAULT 1,
  cancellation_requested_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (budget_min_inr IS NULL OR budget_min_inr >= 0),
  CHECK (budget_target_inr IS NULL OR budget_target_inr >= 0),
  CHECK (budget_max_inr IS NULL OR budget_max_inr >= 0),
  CHECK (budget_target_inr IS NULL OR budget_max_inr IS NULL OR budget_target_inr <= budget_max_inr),
  CHECK (budget_min_inr IS NULL OR budget_target_inr IS NULL OR budget_min_inr <= budget_target_inr),
  CHECK (budget_min_inr IS NULL OR budget_max_inr IS NULL OR budget_min_inr <= budget_max_inr)
);
CREATE INDEX IF NOT EXISTS idx_service_requests_workspace_status ON service_requests(workspace_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  phone_ciphertext BYTEA,
  phone_hmac TEXT,
  website_url TEXT,
  primary_category TEXT,
  service_categories TEXT[] NOT NULL DEFAULT '{}',
  public_address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  rating NUMERIC(3,2),
  review_count INTEGER,
  source_confidence TEXT NOT NULL DEFAULT 'LOW' CHECK (source_confidence IN ('LOW','MEDIUM','HIGH')),
  verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (verification_status IN ('UNVERIFIED','PUBLIC_PROFILE_MATCH','DOCUMENT_CHECKED','USER_REFERENCE_CHECKED')),
  do_not_call BOOLEAN NOT NULL DEFAULT false,
  do_not_call_reason TEXT,
  source_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_vendors_phone_hmac ON vendors(phone_hmac) WHERE phone_hmac IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_vendors_category ON vendors(primary_category);

CREATE TABLE IF NOT EXISTS vendor_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT,
  external_listing_id TEXT,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source_terms_reviewed_at TIMESTAMPTZ,
  evidence JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_vendor_sources_vendor ON vendor_sources(vendor_id, captured_at DESC);

CREATE TABLE IF NOT EXISTS service_request_candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  rank INTEGER NOT NULL,
  distance_km NUMERIC(8,2),
  source_evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
  candidate_status TEXT NOT NULL DEFAULT 'DISCOVERED' CHECK (candidate_status IN (
    'DISCOVERED','ELIGIBILITY_CHECKED','QUEUED','CALL_INITIATING','CALL_ACTIVE','CALL_FINISHED',
    'EVALUATING','MATCH','PARTIAL_MATCH','NOT_MATCH','NO_ANSWER','BUSY','FAILED',
    'RECORDING_DECLINED','OPT_OUT','NO_CONTACT_CHANNEL','SKIPPED','NEEDS_REVIEW'
  )),
  hard_gate_results JSONB NOT NULL DEFAULT '{}'::jsonb,
  soft_score NUMERIC(6,2),
  decision_reason TEXT,
  years_claimed NUMERIC(5,2),
  years_public_profile NUMERIC(5,2),
  years_documented NUMERIC(5,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(request_id, vendor_id),
  UNIQUE(request_id, rank)
);
CREATE INDEX IF NOT EXISTS idx_candidates_queue ON service_request_candidates(request_id, candidate_status, rank);

CREATE TABLE IF NOT EXISTS call_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES service_request_candidates(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  sarvam_attempt_id TEXT UNIQUE,
  sarvam_interaction_id TEXT,
  sarvam_app_id TEXT,
  sarvam_app_version INTEGER,
  status TEXT NOT NULL DEFAULT 'INITIATING' CHECK (status IN (
    'INITIATION_UNKNOWN','INITIATING','RINGING','CONNECTED','NO_ANSWER','BUSY','FAILED',
    'COMPLETED','CANCELLED','RECORDING_DECLINED','OPT_OUT'
  )),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  call_language TEXT,
  recording_consent BOOLEAN,
  final_agent_variables JSONB NOT NULL DEFAULT '{}'::jsonb,
  raw_webhook JSONB,
  failure_reason TEXT,
  transcript_status TEXT NOT NULL DEFAULT 'PENDING',
  recording_status TEXT NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_call_attempts_request ON call_attempts(request_id, created_at);
CREATE INDEX IF NOT EXISTS idx_call_attempts_interaction ON call_attempts(sarvam_interaction_id) WHERE sarvam_interaction_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_call_per_request
ON call_attempts(request_id)
WHERE status IN ('INITIATION_UNKNOWN','INITIATING','RINGING','CONNECTED');
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_call_per_workspace
ON call_attempts(workspace_id)
WHERE status IN ('INITIATION_UNKNOWN','INITIATING','RINGING','CONNECTED');

CREATE TABLE IF NOT EXISTS vendor_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES service_request_candidates(id) ON DELETE CASCADE,
  call_attempt_id UUID REFERENCES call_attempts(id),
  currency TEXT NOT NULL DEFAULT 'INR',
  visit_fee_inr NUMERIC(12,2),
  labour_min_inr NUMERIC(12,2),
  labour_max_inr NUMERIC(12,2),
  materials_min_inr NUMERIC(12,2),
  materials_max_inr NUMERIC(12,2),
  travel_inr NUMERIC(12,2),
  tax_inr NUMERIC(12,2),
  total_min_inr NUMERIC(12,2),
  total_max_inr NUMERIC(12,2),
  quote_is_fixed BOOLEAN NOT NULL DEFAULT false,
  duration_minutes INTEGER,
  additional_charges TEXT,
  warranty_terms TEXT,
  payment_terms TEXT,
  quote_valid_until TIMESTAMPTZ,
  vendor_confirmed_readback BOOLEAN NOT NULL DEFAULT false,
  source_claim JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_vendor_quotes_request ON vendor_quotes(request_id, created_at DESC);

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES service_requests(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES service_request_candidates(id),
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'PENDING_TERMS' CHECK (status IN (
    'PENDING_TERMS','PENDING_ADDRESS_APPROVAL','CONFIRMED','RESCHEDULED','CANCELLED',
    'VENDOR_CANCELLED','COMPLETED','DISPUTED'
  )),
  appointment_start TIMESTAMPTZ,
  appointment_end TIMESTAMPTZ,
  service_area_disclosed TEXT,
  address_release_consent_id UUID REFERENCES user_consents(id),
  exact_address_released_at TIMESTAMPTZ,
  agreed_scope TEXT,
  agreed_total_min_inr NUMERIC(12,2),
  agreed_total_max_inr NUMERIC(12,2),
  final_terms JSONB NOT NULL DEFAULT '{}'::jsonb,
  vendor_confirmation_reference TEXT,
  user_approved_at TIMESTAMPTZ,
  confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  completion_evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_booking_per_request
ON bookings(request_id)
WHERE status IN ('PENDING_TERMS','PENDING_ADDRESS_APPROVAL','CONFIRMED','RESCHEDULED');

CREATE TABLE IF NOT EXISTS commitments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  responsible_user_id UUID REFERENCES profiles(id),
  related_person_label TEXT,
  due_at TIMESTAMPTZ,
  amount_inr NUMERIC(12,2),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','IN_PROGRESS','WAITING','COMPLETED','CANCELLED')),
  next_action TEXT,
  completion_evidence JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_commitments_due ON commitments(workspace_id, status, due_at);

CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
  call_attempt_id UUID REFERENCES call_attempts(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('CALL_WAV','TRANSCRIPT_JSON','TRANSCRIPT_DOCX','REPORT_PDF','SUMMARY_MP3','QUOTE','INVOICE','PHOTO','OTHER')),
  storage_key TEXT NOT NULL,
  original_filename TEXT,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT,
  sha256 TEXT,
  language_code TEXT,
  retention_until TIMESTAMPTZ,
  access_scope TEXT NOT NULL DEFAULT 'WORKSPACE' CHECK (access_scope IN ('OWNER_ONLY','WORKSPACE','SHARED_WITH_VENDOR')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_documents_request ON documents(request_id, created_at DESC);

CREATE TABLE IF NOT EXISTS webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_key TEXT NOT NULL,
  request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  call_attempt_id UUID REFERENCES call_attempts(id) ON DELETE SET NULL,
  payload JSONB NOT NULL,
  processing_status TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (processing_status IN ('RECEIVED','PROCESSING','PROCESSED','FAILED','IGNORED')),
  processing_error TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  UNIQUE(provider, event_key)
);
CREATE INDEX IF NOT EXISTS idx_webhook_events_status ON webhook_events(processing_status, received_at);

CREATE TABLE IF NOT EXISTS vendor_suppressions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  phone_hmac TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, phone_hmac)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES profiles(id),
  actor_type TEXT NOT NULL CHECK (actor_type IN ('USER','SYSTEM','AGENT','PROVIDER')),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  before_state JSONB,
  after_state JSONB,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_workspace ON audit_logs(workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  description TEXT,
  amount_inr NUMERIC(12,2) NOT NULL CHECK (amount_inr >= 0),
  expense_date DATE NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'RECORDED' CHECK (payment_status IN ('RECORDED','DUE','PAID','REFUNDED')),
  receipt_document_id UUID REFERENCES documents(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_expenses_workspace_date ON expenses(workspace_id, expense_date DESC);

CREATE TABLE IF NOT EXISTS learning_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'gu-IN',
  daily_minutes INTEGER NOT NULL DEFAULT 10 CHECK (daily_minutes BETWEEN 1 AND 120),
  schedule JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','PAUSED','COMPLETED','CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Suggested RLS approach:
-- 1. Enable RLS on every workspace-owned table before production.
-- 2. At the beginning of each DB transaction, backend sets LOCAL app.user_id and app.workspace_id
--    from an authenticated session, never from untrusted request JSON.
-- 3. Add policies that require both the active workspace and an ACTIVE workspace_members row.
-- 4. Use a narrowly scoped service role only for trusted webhooks; still validate provider event IDs.
-- The exact RLS policy implementation depends on the selected authentication provider and must be
-- completed before multi-user production. Do not deploy this starter schema without RLS/repository tests.
