# DailySarvam — Agent Instructions

Read `SKILL.md` (local workspace) first when available before inspecting or editing any file.

## Repository Commands

- Full test suite (unit, integration, E2E, live-smoke): `python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke`
- Run FastAPI backend locally: `python -m uvicorn backend.app.main:app --reload --port 8000`
- Run Python worker locally: `python -m backend.app.workers.main`
- Serve `frontend/` locally: `npm run dev` (or `python -m http.server 5173 --directory frontend`)
- Syntax check all `frontend/` JS files: `npm run check`
- Lint Python: `python -m ruff check backend tests`

## Rules Summary

- Work on `main` only with commit message `Updated`. Preserve GitHub (`krishsangani8628/DailySarvam_DS`) and Vercel (`https://dailysarvam.vercel.app`) connections serving `frontend/`.
- Never commit secrets, `.env` values, `commit.md`, `SKILL.md`, or `ARCHITECTURE.md`. `.env.example` keeps `NAME=` placeholders only.
- Never mark `MOCKED` or `BLOCKED` integrations as `LIVE_VERIFIED`.

