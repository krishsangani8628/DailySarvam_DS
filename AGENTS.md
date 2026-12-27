# DailySarvam — Agent Instructions

Read `SKILL.md` first before inspecting or editing any file. `SKILL.md` is the single master specification for DailySarvam.

## Repository Commands

- Existing root static/PWA tests: `node --test tests/*.test.js`
- Python backend & E2E tests: `python -m pytest tests/unit tests/integration tests/e2e`
- Run FastAPI backend locally: `python -m uvicorn backend.app.main:app --reload --port 8000`
- Run Python worker locally: `python -m backend.app.workers.main`
- Serve `frontend/` locally: `python -m http.server 5173 --directory frontend`
- Syntax check frontend JS: `node --check frontend/js/app.js`
- Lint Python: `python -m ruff check backend tests`

## Rules Summary

- Preserve GitHub (`krishsangani8628/DailySarvam_DS`) and Vercel (`https://dailysarvam.vercel.app`) connections and existing root live paths until an explicit cutover is approved.
- Never commit secrets or `.env` values. `.env.example` keeps `NAME=` placeholders only.
- Never mark `MOCKED` or `BLOCKED` integrations as `LIVE_VERIFIED`.

