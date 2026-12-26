# DailySarvam Architecture Pack — File Index

## Root
- `MASTER_ARCHITECTURE.md` — single consolidated product and technical architecture.
- `PROJECT-BRIEF.md` — completed project brief.
- `THEME-SPEC.md` — proposed website theme/design specification.
- `README.md` — orientation and reading order.
- `AGENTS.md` — coding-agent implementation contract.

## Track, product and engineering docs
- `docs/00_SOURCE_INPUTS_AND_DECISIONS.md` — audit of uploaded templates and decision status.
- `docs/01_OPEN_INITIATIVE_TRACK.md` — primary track framing.
- `docs/02_PRODUCT_REQUIREMENTS.md` — complete product requirements.
- `docs/03_END_TO_END_ARCHITECTURE.md` — system-level architecture and runtime responsibilities.
- `docs/04_SERVICE_EXECUTION_STATE_MACHINE.md` — sequential vendor calling, hard gates and booking state machine.
- `docs/05_VENDOR_DISCOVERY_AND_MATCHING.md` — provider discovery, source policy and candidate matching.
- `docs/06_SARVAM_INTEGRATION_MAP.md` — Sarvam ecosystem mapping and technical facts.
- `docs/07_AGENT_PROMPTS.md` — Laxmi prompt and structured call output.
- `docs/08_API_CONTRACTS.md` — frontend/backend/provider API contracts.
- `docs/09_SECURITY_PRIVACY_COMPLIANCE.md` — security, privacy, consent, telecom and launch gates.
- `docs/10_DEPLOYMENT_OPERATIONS.md` — deployment topology, secrets, health checks, rollback.
- `docs/11_TEST_PLAN.md` — unit/integration/E2E tests and acceptance criteria.
- `docs/12_48_HOUR_BUILD_ROADMAP.md` — time-boxed hackathon implementation plan.
- `docs/13_ASSUMPTIONS_AND_OPEN_DECISIONS.md` — unresolved choices and blockers.
- `docs/14_DEMO_SCRIPT.md` — demo storyline and pitch.
- `docs/15_ARCHITECTURE_REFERENCE_LINKS.md` — official external technical references.
- `docs/16_SCREEN_MAP.md` — every major UI screen and user journey.
- `docs/17_EVENT_CATALOG_AND_DATA_FLOWS.md` — domain events, webhook sequence, idempotency and outbox.
- `docs/18_FAILURE_MODES_AND_RECOVERY.md` — fail-safe behavior and recovery handling.
- `docs/19_COST_MODEL_AND_USAGE_GUARDS.md` — pricing snapshot, cost formula and quotas.
- `docs/20_VENDOR_QUESTION_LIBRARY.md` — plumber/electrician/AC/TV/supplier question packs.
- `docs/21_IMPLEMENTATION_CHECKLIST.md` — build steps and production release gates.
- `docs/22_TECHNICAL_DECISIONS.md` — architecture decision records.
- `docs/23_DATA_MODEL_AND_ERD.md` — data ownership, entities and relationships.

## Database and configuration
- `db/001_initial_schema.sql` — base PostgreSQL schema.
- `db/002_daily_life_modules.sql` — tasks, reminders, obligations, learning sessions, activity timeline and outbox.
- `config/.env.example` — environment variable inventory; replace placeholders in deployment secrets, never commit actual credentials.
- `ui/tokens.css` — initial CSS design tokens and dark-mode variables.

## Original uploaded files (preserved)
- `source-originals/knowledge_THEME-SPEC.md.md`
- `source-originals/knowledge_PROJECT-BRIEF.md.md`

The original two uploaded files are preserved as submitted. They contained template placeholders; the completed values are in the root project/theme specifications and detailed docs.
