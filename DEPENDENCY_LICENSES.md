# Dependency licences

DailySarvam frontend is plain HTML/CSS/vanilla JS (no bundler, no runtime npm packages). The backend is Python 3 + FastAPI. Everything below is what actually runs (`pyproject.toml`, `package.json`).

## Python runtime dependencies (`pip install .`)

| Dependency | Licence |
|---|---|
| fastapi | MIT |
| pydantic | MIT |
| pydantic-settings | MIT |
| uvicorn | BSD-3-Clause |
| sqlalchemy | MIT |
| asyncpg | Apache-2.0 |
| alembic | MIT |
| httpx | BSD-3-Clause |
| redis | MIT |
| upstash-redis | MIT |
| playwright | Apache-2.0 |
| cryptography | Apache-2.0 OR BSD-3-Clause |
| sarvamai (`==0.1.37`) | licence not declared in package metadata — check with the vendor |
| python-dotenv | BSD-3-Clause |
| python-multipart | Apache-2.0 |
| boto3 | Apache-2.0 |

## Python dev-only dependencies (`pip install -e ".[dev]"`)

| Dependency | Licence |
|---|---|
| pytest | MIT |
| pytest-asyncio | Apache-2.0 |
| aiosqlite | MIT |
| ruff | MIT |

## Node dev-only (`npm install`)

| Dependency | Where | Licence |
|---|---|---|
| typescript | `package.json` devDependencies, used by `npm run check` (`tsc --noEmit`) | Apache-2.0 |

## External services

| Service | Where used | Notes |
|---|---|---|
| Sarvam AI APIs | `backend/app/integrations/sarvam/` | Sarvam terms (API key from env) |
| Neon PostgreSQL | `DATABASE_URL` (`backend/app/db/`) | hosted Postgres |
| Upstash Redis | `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | cache / rate limits |
| S3-compatible object storage | `OBJECT_STORAGE_*` (`backend/app/integrations/storage/`) | document uploads |
