# Third-party notices

DailySarvam — Copyright © 2026 Krish Sangani. See `COPYRIGHT.md` and `LICENSE`.

DailySarvam itself is licensed under the DailySarvam Public Fork & Attribution Licence v1.0 (`LICENSE`, `COPYRIGHT.md`). No third-party source code is copied into
this repository. The projects below were studied for ideas.

| Project | Licence | Used how |
|---|---|---|
| pipecat-ai/pipecat (commit `7d96b511`) | BSD-2-Clause | pattern only — voice pipeline order |
| NexaFlowFrance/OpenFamily (commit `a9af571c`) | AGPL-3.0-only | pattern only — workspace roles |
| kylesean/finvo (commit `474fda1d`) | AGPL-3.0 | pattern only — categories and budgets |
| aftabmujawar/ServiceHub (commit `83a6b868`) | MIT | pattern only — request/booking lifecycle |
| Puffrain/lumiquote (commit `6a5b882b`) | MIT | pattern only — quote fields |
| Dolibarr/dolibarr (commit `e41b9ee6`) | GPL-3.0 | pattern only — receivables/payables |
| MikeyAndersen/lifehub (commit `a2830298`) | none found | research only, no reuse |
| granthx/KiranaMate (commit `762fd08a`) | README says MIT, no LICENSE file | research only, no reuse |

## Services and assets used at runtime

- **Sarvam AI APIs** (Saaras, Sarvam 105B, Bulbul, Mayura) — called only from the backend (`backend/app/integrations/sarvam/`), used under the hackathon credits/terms.
- **Fonts**: the CSS font stack names Inter and Noto Sans Gujarati with `system-ui` fallback; no font files are bundled and no font CDN is loaded.
- **Hosting**: Vercel Hobby (static `frontend/`); **database**: Neon PostgreSQL; **cache**: Upstash Redis.
- **Libraries**: see `DEPENDENCY_LICENSES.md` for the Python and Node packages actually installed.
