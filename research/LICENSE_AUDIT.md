# Licence audit (Phase 1)

DailySarvam is licensed **AGPL-3.0-only** (see `LICENSE`).

| Repository | Licence found | Copyleft? | Compatible with AGPL-3.0? | Code reused? | Decision |
|---|---|---|---|---|---|
| pipecat-ai/pipecat | BSD-2-Clause (`LICENSE`) | No | Yes | No | Pattern only (voice pipeline order) |
| NexaFlowFrance/OpenFamily | AGPL-3.0-only (`licence.md`) | Yes (network) | Yes — same licence | No | Pattern only (workspace roles) |
| kylesean/finvo | AGPL-3.0 (`LICENSE`) | Yes (network) | Yes — same licence | No | Pattern only (categories, budgets) |
| aftabmujawar/ServiceHub | MIT (`LICENSE`) | No | Yes (keep notice) | No | Pattern only (request → booking lifecycle) |
| Puffrain/lumiquote | MIT (`LICENSE`) | No | Yes (keep notice) | No | Pattern only (quote fields) |
| Dolibarr/dolibarr | GPL-3.0 (`COPYING`) | Yes (distribution) | Yes, AGPL-3.0 ⊃ GPL-3.0 — but only if code is reused | No | Pattern only (receivable/payable, follow-up) |
| MikeyAndersen/lifehub | **none found** | — | — | **No** | Functional research only |
| granthx/KiranaMate | README says MIT; **no LICENSE file** | — | — | **No** | Functional research only |

## Result

- No third-party source code is present in this repository.
- Therefore no copyright notice or source-disclosure obligation applies beyond our own `LICENSE` (AGPL-3.0).
- If code from an MIT/BSD repository is ever copied in, add the copyright line and licence text to
  `THIRD_PARTY_NOTICES.md` with the repository URL and the commit SHA above.
- Re-check the licences before any future copy; this audit is a snapshot of 2026-12-26.
