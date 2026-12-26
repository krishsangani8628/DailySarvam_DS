# Repository analysis — 8 open-source projects studied (Phase 1)

Cloned shallow (`--depth 1`) on 2026-12-26. For each: latest default-branch commit, licence,
size, stack and the patterns that were useful for DailySarvam. **No source code was copied**
from any repository — only ideas and rules were re-implemented in our own stack.

| # | Repository | Commit SHA | Licence | Files / stack | What it does | What we learned |
|---|---|---|---|---|---|---|
| 1 | pipecat-ai/pipecat | `7d96b511` (2026-12-24) | BSD-2-Clause | 2,539 files · Python | Voice-agent pipeline framework (frames, processors, STT → LLM → TTS, transports, interruption) | Voice pipeline order and turn-taking; our chain in `js/voice.js` (record → STT → extract → confirm → save, with browser fallback) follows the same order in vanilla JS |
| 2 | NexaFlowFrance/OpenFamily | `a9af571c` (2026-12-26) | AGPL-3.0-only | 734 files · TypeScript server + client | Self-hosted family management (members, roles, shared lists) | Family workspace roles and shared assignment → `workspace_members`, `is_member()` RLS, family page |
| 3 | kylesean/finvo | `474fda1d` (2026-09-23) | AGPL-3.0 | 1,075 files · Dart client, Python server | Personal finance tracker (accounts, categories, budgets) | Category + budget model → `js/expenses.js` (categories, monthly budget, budget status) |
| 4 | aftabmujawar/ServiceHub | `83a6b868` (2026-09-12) | MIT | 145 files · Java, React | Service request / provider booking platform | Request → provider → booking lifecycle → `service_requests` / `bookings` state model in migration 0002 |
| 5 | Puffrain/lumiquote | `6a5b882b` (2026-08-27) | MIT | 113 files · TypeScript (Next.js, Drizzle) | Quote and supplier quotation app | Quote breakdown fields (visit, labour, materials, travel, tax, total) → `vendor_quotes` and the quote card in `service.html` |
| 6 | Dolibarr/dolibarr | `e41b9ee6` (2026-12-26) | GPL-3.0 | 15,773 files · PHP | ERP/CRM: invoices, payments, suppliers, members | Receivable / payable direction and payment follow-up → `commitments` kind `payment`, `draftFollowup()` |
| 7 | MikeyAndersen/lifehub | `a2830298` (2026-08-11) | **No licence file** | 125 files · Python, React, Astro | Family dashboard + Telegram assistant + agent "brain" | High-level only: family dashboard sections and an assistant that answers from stored context → memory module (`js/memory.js`) |
| 8 | granthx/KiranaMate | `762fd08a` (2026-11-19) | README says MIT, **no LICENSE file** | 45 files · Python | Kirana-store AI agents (inventory, vision, dashboard) | High-level only: small-business follow-up flows → business workspace page |

## Notes

- lifehub has no LICENSE file → treated as "no licence": functional research only, no code reused.
- KiranaMate's README declares MIT but the repository has no LICENSE file → treated the same way.
- GPL-3.0 (Dolibarr) and AGPL-3.0 (OpenFamily, finvo) were studied for behaviour only; no code was copied, so no copyleft obligation is triggered.
- MIT (ServiceHub, lumiquote) and BSD-2-Clause (pipecat) code could be reused with attribution; we chose to re-implement in vanilla JS / SQL instead.
