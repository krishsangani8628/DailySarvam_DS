# DailySarvam

**Speak once. Get the work handled.**

Everyday work is scattered across calls, messages, portals, bills, and reminders. DailySarvam gives individuals, families, and small businesses one Pan-India multilingual voice-first companion to organise one or many problems at once, clarify missing details, coordinate permitted actions, and track verified results.

## What the project is

DailySarvam is an open-source, voice-first everyday digital-action system built with HTML5/CSS3/Vanilla JavaScript, Python + FastAPI, Neon PostgreSQL, Upstash Redis, Playwright, and Sarvam AI APIs.

## How to download

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
```

## How to set up

1. Copy `.env.example` to `.env` and add your credentials locally (never commit `.env`):
   - App & security: `APP_ENV`, `APP_NAME`, `PUBLIC_BASE_URL`, `FRONTEND_ORIGIN`, `CORS_ALLOWED_ORIGINS`, `LOG_LEVEL`, `GUEST_SESSION_SIGNING_SECRET`, `APP_ENCRYPTION_KEY`, `COOKIE_SECURE`, `GUEST_SESSION_TTL_HOURS`, `DEFAULT_LANG`, `QUOTA_PER_DAY`
   - Database & cache: `DATABASE_URL`, `DATABASE_DIRECT_URL`, `DB_POOL_SIZE`, `DB_MAX_OVERFLOW`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `REDIS_KEY_PREFIX`
   - Sarvam: `SARVAM_API_KEY`, `SARVAM_API_BASE_URL`, `SARVAM_VOICE_API_BASE_URL`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_VOICE_AGENT_APP_ID`, `SARVAM_VOICE_AGENT_APP_VERSION`, `SARVAM_TELEPHONY_CONNECTION_ID`, `SARVAM_AGENT_PHONE_NUMBER`, `SARVAM_VOICE_SESSION_CONFIG_ID`, `SARVAM_WEBHOOK_SHARED_SECRET`
   - Storage, search, maps & feature gates: `OBJECT_STORAGE_ENDPOINT`, `OBJECT_STORAGE_BUCKET`, `OBJECT_STORAGE_REGION`, `OBJECT_STORAGE_ACCESS_KEY_ID`, `OBJECT_STORAGE_SECRET_ACCESS_KEY`, `OBJECT_STORAGE_PUBLIC_BASE_URL`, `SERVICE_SEARCH_PROVIDER`, `SERVICE_SEARCH_API_KEY`, `MAPS_PROVIDER`, `MAPS_API_KEY`, `ENABLE_LIVE_OUTBOUND_CALLS`, `ENABLE_LIVE_BROWSER_SUBMISSIONS`, `ENABLE_REAL_PAYMENTS`, `ENABLE_MEDICAL_MODULE`, `ENABLE_MANAGED_AGENTS`
2. Install Python dependencies and browser runtime:

```bash
pip install -e ".[dev]"
python -m playwright install chromium
```

3. Run migrations (when `DATABASE_URL` is configured):

```bash
alembic upgrade head
```

## How to use

1. Start the API server:

```bash
uvicorn backend.app.main:app --reload --port 8000
```

2. Open `http://localhost:8000/index.html` (or run `npm run dev` for the static frontend).
3. Speak or type one problem or multiple problems across Home, Office, Warehouse, or School, answer any single clarifying question, review your grouped plan, and approve any external actions before execution.

## License

DailySarvam Public Fork & Attribution Licence v1.0 — see `LICENSE` and `COPYRIGHT.md`.

---

## Copyright and Ownership

**DailySarvam — Original Project by Krish Sangani**

Copyright © 2026 Krish Sangani. All rights reserved, subject to the project licence.

Original Repository:  
[https://github.com/krishsangani8628/DailySarvam_DS](https://github.com/krishsangani8628/DailySarvam_DS)

### Project Ownership

DailySarvam is an independently developed project. Original code, implementations, documentation and other original materials created by Krish Sangani remain protected by applicable copyright laws.

### Licence

This project uses the DailySarvam Public Fork & Attribution Licence v1.0.

Public forking and modification are permitted only subject to the terms in the LICENSE file.

### Attribution

Derivative projects and authorised commercial deployments must preserve the original project attribution and source repository reference as required by the licence.

### Third-Party Components

Third-party libraries, tools, APIs, models and other external components retain their respective licences and ownership rights.

### No Endorsement

Use of DailySarvam does not imply any partnership, sponsorship or endorsement by Krish Sangani.
