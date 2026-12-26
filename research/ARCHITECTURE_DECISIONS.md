# Architecture decisions (short ADR log)

| # | Decision | Why | Alternative rejected |
|---|---|---|---|
| ADR-1 | Vanilla HTML/CSS/JS PWA, no framework, no build step | locked stack, ₹0, works offline, easy to deploy on Vercel | Vite/Next.js (build step, extra dependencies) |
| ADR-2 | One `commitments` table drives DO, SAVE, SHARE, LEARN | simple data model, one RLS rule | separate tables per feature |
| ADR-3 | Supabase RLS on every table via `is_member(workspace_id)` | one policy pattern, no service-role key anywhere | app-level filtering only |
| ADR-4 | Sarvam key only in `api/sarvam-proxy.js` (Vercel env) | key never reaches the browser; quota per user per day | direct browser calls (key leak) |
| ADR-5 | Voice is never auto-saved — confirmation sheet first | product rule, prevents wrong data | auto-save from STT |
| ADR-6 | Service engine: one active call per workspace enforced by a unique partial index + `claim_next_candidate()` | invariant from the state-machine spec, no Redis needed | in-memory lock (lost on serverless) |
| ADR-7 | Demo call simulator, no real telephony | no Voice Agents / telephony credentials; never fake a real call | pretend live calls (dishonest) |
| ADR-8 | Python only as `api/vendor_search.py` with a JS fallback | adds Python without changing the stack; parity is tested | Python backend rewrite |
| ADR-9 | 10 Indian languages in `i18n/*.json`, voice codes in `js/config.js` | 2 points per language, one file per language | translation API at runtime (cost, latency) |
| ADR-10 | Memory facts saved only after user confirmation; one row per fact (`memory_items`) | personalisation without surprises; RLS keeps personal rows private | raw conversation log |
| ADR-11 | Architecture documents are not kept in the repo | owner's instruction: architecture lives in the Knowledge Base only | `docs/architecture/` in the repo (removed) |
| ADR-12 | `changes.md` records every change with before/after lines | owner's requirement, audit trail | git log only |
