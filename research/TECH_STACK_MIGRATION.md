# Technology stack migration (Phase 3)

The studied repositories use TypeScript/Next.js, Java/React, PHP, Dart, Python. DailySarvam keeps its
locked stack: **HTML + CSS + vanilla JS PWA, Supabase (Auth + Postgres + RLS), Vercel, Sarvam APIs**,
with **Python** added only as a tooling function (`api/vendor_search.py`).

| Original component | Original stack | DailySarvam stack | Strategy |
|---|---|---|---|
| Frontend | Next.js / React / Astro | HTML + CSS + vanilla JS | Rebuilt — no framework, no build step |
| Backend API | Python/FastAPI, Java, PHP | Vercel functions (Node `api/sarvam-proxy.js`, Python `api/vendor_search.py`) | Rebuilt — small serverless functions only |
| Database | Neon / SQLite / Drizzle | Supabase Postgres + RLS | Migrated — `0001`, `0002`, `0003` migrations |
| Queue / locks | Redis / QStash | Postgres unique partial index + `claim_next_candidate()` RPC | Replaced — no extra service |
| File storage | S3 | none (audio is never stored) | Dropped for now |
| Voice pipeline | Pipecat (Python) | `js/voice.js` + `/api/sarvam-proxy` (Saaras, Bulbul) | Re-implemented in vanilla JS |
| Automation | Playwright | not added | Deferred (needs a paid runtime) |

## Why

- ₹0 budget: every extra provider (Neon, Upstash, S3) adds a paid tier and another secret.
- One database gives one RLS model; the service-engine invariants live in Postgres (unique partial
  index for one active call per workspace) instead of Redis.
- Python stays for pure computation (vendor screening) where it adds value; the browser falls back to
  the identical JS implementation when the Python function is not deployed.

## Migration risks

- No Redis means no distributed queue; the current single-active-call rule is enforced by the
  database, which is enough for the hackathon scale.
- Real vendor calls need Sarvam Voice Agents + telephony credentials (MANUAL ACTION) — the demo
  uses a deterministic simulator.
