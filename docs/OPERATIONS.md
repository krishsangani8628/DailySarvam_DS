# Operations

- Liveness: `GET /health/live`
- Readiness: `GET /health/ready` (reports per-feature status without exposing secrets)
- Worker: `python -m backend.app.workers.main` processes outbox, due follow-ups, call queue, and interrupted batch reconciliation.
- Feature gates default safely (`ENABLE_LIVE_OUTBOUND_CALLS=false`, `ENABLE_LIVE_BROWSER_SUBMISSIONS=false`, `ENABLE_REAL_PAYMENTS=false`).

