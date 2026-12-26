# Implementation Checklist and Acceptance Gates

## Phase 0 — setup
- [ ] Create Git repository and protect `main`.
- [ ] Use branch `kriya-fixes`; open PRs; `AUTO_MERGE=false`.
- [ ] Set up Vite + Vanilla JS + Vercel deployment.
- [ ] Create Neon project and migration workflow.
- [ ] Create Upstash Redis and QStash.
- [ ] Select auth provider and confirm server-side session validation.
- [ ] Configure private object storage and encryption keys.
- [ ] Create Sarvam Voice Agents test workspace, application, deployment and approved telephony connection.
- [ ] Verify that the chosen calling use case is permitted by Sarvam and telecom provider.
- [ ] Select one permitted vendor discovery source and check its current terms.

## Phase 1 — safe app skeleton
- [ ] Responsive app shell, Voice Home, Request Review and Request Detail.
- [ ] Language selection and typed fallback.
- [ ] Voice upload and server-side Saaras intake.
- [ ] 105B structured extraction with schema validation.
- [ ] User can edit every critical extracted requirement.
- [ ] Consent and permission scopes are persisted before action.
- [ ] Basic activity/audit timeline.

## Phase 2 — vendor search and candidate eligibility
- [ ] Vendor search and contact-request adapter interfaces.
- [ ] One working source integration plus user-entered vendor option.
- [ ] No-phone candidate path can submit a permitted appointment request with explicit source/field approval; mark pending, not booked.
- [ ] Normalize phone, location, service category, source evidence and discovery time.
- [ ] Calculate approximate distance using coarse location; never transmit exact address.
- [ ] Deduplicate vendors using normalized phone HMAC.
- [ ] Filter do-not-call, invalid, out-of-radius and unsupported candidates.
- [ ] Present candidate source and uncertainty in UI.

## Phase 3 — sequential calling
- [ ] Persist call attempt before external call request.
- [ ] Transactionally claim candidate and enforce unique active call.
- [ ] Create Sarvam Instant Outbound request via server adapter.
- [ ] Store Sarvam `attempt_id` immediately.
- [ ] Configure `webhook_config.url` and `webhook_config.metadata`.
- [ ] Validate and store webhook idempotently.
- [ ] Confirm webhook `attempt_id` maps to the active attempt.
- [ ] Run deterministic hard-gate evaluation.
- [ ] Start next vendor only after previous attempt is terminal and webhook processed.
- [ ] Stop future calls on match/cancel/cap exhaustion.
- [ ] UI shows exactly one active call.

## Phase 4 — matching and booking
- [ ] Store claimed years separately from independently evidenced years.
- [ ] Quote has visit fee, labour, material, travel, tax, total range, exclusions and validity.
- [ ] Unknown mandatory condition leads to partial/review, never pass.
- [ ] Budget maximum enforced server-side.
- [ ] Exact appointment window and service area read back.
- [ ] Exact address release approval is scoped to selected vendor and request.
- [ ] Booking approval requires all terms complete.
- [ ] No payment is possible by default.
- [ ] Booking creates linked commitment and follow-up.

## Phase 5 — evidence and report
- [ ] Fetch dual-channel WAV privately after call.
- [ ] Fetch analytics interaction/transcript/trace as available.
- [ ] Run Saaras Batch with original language, `verbatim` and appropriate diarization/timestamp options.
- [ ] Preserve original transcript separately from English translation.
- [ ] Build DOCX transcript, PDF summary and structured JSON.
- [ ] Generate one final MP3 with Bulbul; chunk if TTS text limit requires.
- [ ] Store checksum, duration, language, timestamps and retention metadata.
- [ ] Ensure download URLs are short-lived and access-controlled.

## Phase 6 — daily-life modules
- [ ] Commitment and task creation from voice/text.
- [ ] Task ownership, due date, next action, snooze and completion evidence.
- [ ] Reminder scheduler and user-configurable quiet hours.
- [ ] Expense capture and receipt attachment.
- [ ] Financial obligations for receivables/payables/dues.
- [ ] Family and Business workspace membership and roles.
- [ ] Learning goal and short daily practice flow.

## Release gate — no shortcuts
- [ ] Tenant isolation/RLS policies implemented and tested.
- [ ] Exact address and phone encrypted at application layer.
- [ ] Secret management and rotation tested.
- [ ] Webhook auth/correlation and replay handling verified.
- [ ] Vendor opt-out/suppression works.
- [ ] Recording disclosure and consent behaviour tested end-to-end.
- [ ] Telecom provider classification and permitted number/call use confirmed.
- [ ] Privacy notice, retention, export/deletion and processor contracts reviewed.
- [ ] Backup restore and incident response test completed.
- [ ] Load/cost limits and stop switches tested.
- [ ] Human approval and PR checks green; no auto-merge.
