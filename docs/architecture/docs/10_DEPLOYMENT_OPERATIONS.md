# Deployment and Operations Runbook

## 1. Deployment topology

| Layer | Platform | Responsibilities |
|---|---|---|
| Web frontend | Vercel | Static Vite app, CDN, frontend environment |
| Backend APIs | Vercel Functions (Node.js) | Authenticated request APIs, webhooks, short jobs |
| Database | Neon PostgreSQL | System of record; pooled runtime connection |
| Queue/cache | Upstash Redis + QStash | Delayed jobs, FIFO delivery, rate limit, secondary mutex |
| Calling | Sarvam Voice Agents + approved carrier | Outbound call runtime and call analytics |
| Models | Sarvam Token Factory / APIs | 105B, Saaras, Bulbul and optional APIs |
| File store | Private S3-compatible bucket (TBD) | WAV, transcript, DOCX/PDF, MP3, uploaded quotes |
| Monitoring | Vercel logs + chosen error/metrics provider | Errors, traces, queue and API health |

## 2. Repository layout proposal

```text
dailysarvam/
  index.html
  package.json
  vite.config.js
  src/
    app.js
    pages/
    components/
    services/api-client.js
    services/audio-capture.js
    styles/tokens.css
    styles/app.css
  api/
    v1/
      voice/intake.js
      service-requests/index.js
      service-requests/[id]/execute.js
      service-requests/[id]/cancel.js
      webhooks/sarvam/instant-outbound.js
      webhooks/qstash.js
  server/
    auth/
    db/
    sarvam/
    vendor-sources/
    orchestrator/
    matching/
    booking/
    reports/
    storage/
    security/
  db/
    migrations/
  prompts/
    laxmi-base.md
    service-plumbing.md
    service-electrical.md
    service-ac.md
    service-supplier.md
  tests/
    unit/
    integration/
    fixtures/
  docs/
```

The `api/` directory is one possible Vercel Functions routing convention; adapt to the selected Vercel framework/build configuration.

## 3. Required environment variables

See `config/.env.example`. Never place provider API keys in browser-exposed variables such as `VITE_*`.

Minimum services to configure:
- Neon pooled connection string and direct migration string.
- Upstash Redis REST credentials and QStash signing keys.
- Sarvam Model API key.
- Sarvam Voice Agents API key, org ID, workspace ID, agent app ID/version, telephony connection ID and agent number.
- Approved vendor discovery provider key(s).
- Auth provider keys and session secret.
- KMS/encryption key or key-management integration.
- Private object storage credentials.

## 4. Sarvam workspace setup checklist

1. Create/verify Sarvam workspace and API key.
2. Create a concise Laxmi voice agent with a category-aware prompt and structured output variables.
3. Enable supported language switching and choose a starting language.
4. Configure only the minimum necessary tools and secrets.
5. Connect an approved telephony provider or rent a Sarvam-managed number.
6. Create an Instant Outbound test call to a test-owned number.
7. Configure webhook URL and safe correlation fields according to the current API contract.
8. Ensure recording/stiched audio is enabled and recording notice is in the prompt.
9. Confirm Analytics API access to transcripts, WAV and traces.
10. Configure explicit workspace/Voice Agents retention; keep public signed URLs off.
11. Record the app ID, app version, org ID, workspace ID and connection ID in server secrets.
12. Run provider test and legal review before calling real vendors.

## 5. Event-driven execution

- `/execute` does not wait for all vendors. It validates request and starts candidate discovery.
- Candidate search persists results before any call is made.
- `start-next-call` starts one call; request state is committed before calling Sarvam.
- Sarvam's call-ended webhook finalizes that attempt.
- A worker/job fetches transcript/recording/trace and starts the next candidate only after backend matching says no match and current attempt is terminal.
- Report generation is a separate async job; booking can be complete even if MP3 generation is pending.

Vercel Functions have bounded execution time (plan-dependent). Design webhook handlers to persist state and enqueue work, not to stay alive for the duration of a phone call.

## 6. Health checks

The uploaded project template contains “Heal schedule: 5 times daily (06:00, 10:00, 14:00, 18:00, 22:00 IST)”. Its exact meaning is unclear. Proposed interpretation pending confirmation: operational heartbeat at those five times.

If confirmed, check:
- `/health` API status and DB pooled connection.
- QStash queue age and oldest pending message.
- active requests with stale `active_attempt_id`.
- Sarvam webhook failures/unmatched attempt events.
- pending recordings/transcripts/reports beyond SLA.
- storage usage and retention/deletion backlog.
- vendor call rate-limit and opt-out suppressions.
- API/provider error rates and daily cost.

Health checks must not initiate new vendor calls or change user data.

## 7. Monitoring and alerts

Alert when:
- a request has an active call longer than configured maximum plus provider grace period;
- active-call lock exists but no corresponding Sarvam attempt is found;
- webhook not received after expected window;
- duplicate call prevention fires repeatedly;
- a webhook payload cannot be correlated to a stored request;
- audio or transcript fetch repeatedly fails;
- cost cap reached;
- provider rate limit or telephony errors spike;
- storage file checksum fails or retention deletion fails.

Dashboards:
- Calls per request and average call duration.
- Candidate match rate / no-answer rate / budget pass rate.
- Booked appointments and completed jobs.
- Average final quote vs user's budget target.
- Report generation success and language quality.
- User stop/cancel rate and vendor opt-out count.

## 8. Backup and retention

- Neon backups/PITR according to chosen plan.
- Private object storage versioning or immutable backup for required business evidence, with deletion schedule.
- App retention is distinct from Sarvam retention; configure both.
- Public signed URLs remain disabled; issue temporary signed download links after authorization.
- Test full restore (database + WAV + reports) before public launch.

## 9. Release and branch policy

From uploaded brief:
- Work on `kriya-fixes`.
- Open Pull Request to `main`.
- `AUTO_MERGE=false`.
- Require lint, unit tests, integration tests, build and security checks green before human approval.
- No production secret or real phone number in repository fixtures.

## 10. Rollback

- Disable new service executions through feature flag.
- Keep webhook endpoints live so active calls can close and update records.
- Stop candidate queue progression for affected requests.
- Revert app deployment while preserving database migrations compatibility.
- Never delete an active call attempt row during rollback.
- Reconcile Sarvam attempts and notify users of incomplete tasks.
