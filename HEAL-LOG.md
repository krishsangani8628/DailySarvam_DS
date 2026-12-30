# HEAL-LOG.md — DailySarvam સ્વયંસંચાલિત હેલ્થ-ચેક લોગ

આ ફાઇલ ફક્ત append થાય છે. દરેક HEAL રનની નોંધ અહીં નવી ઉમેરાય છે.
રન સમય IST માં. સ્ટેક: vanilla HTML/CSS/JS PWA + FastAPI backend + Neon Postgres + Upstash Redis + Sarvam APIs.

| રન સમય (IST) | run_id | baseline પહેલાં | issues મળ્યા | fixed | blocked | manual | commits | baseline પછી |
|---|---|---|---|---|---|---|---|---|
| 2026-12-30 14:05 | heal-20261230-1405 | PASS | 0 | 0 | 0 | 0 | 1 | PASS |

---

## 2026-12-30 14:05 IST — heal-20261230-1405

**સ્થિતિ:** સ્વસ્થ (healthy) — કોઈ ડિફેક્ટ મળ્યો નથી.

**BASELINE (પહેલાં)**

| પગલું | આદેશ | પરિણામ |
|---|---|---|
| TypeScript typecheck | `npx tsc --noEmit` | PASS (0 ભૂલ) |
| Frontend JS syntax | `node --check` (બધા `frontend/**/*.js`) | PASS — "frontend syntax ok" |
| Unit + integration + e2e + live-smoke tests | `python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke -q` | PASS — 44 passed |
| Python lint | `ruff check .` | PASS — All checks passed |
| Python compile | `python -m compileall backend` | PASS |
| App startup smoke | `TestClient(app)` → `/health/live`, `/`, `/index.html` | 200 / 200 / 200 |
| TS build sync | `npm run build` (tsc → `frontend/js/ts`) | PASS — કોઈ ફાઇલ બદલાઈ નથી (TS અને compiled JS સિંકમાં) |

**SCAN (શું તપાસ્યું)**

- CQO: પૂરો ટેસ્ટ સ્યૂટ ગ્રીન, કોઈ failing test નથી.
- CISO: રિપોમાં સિક્રેટ સ્કેન — કોઈ હાર્ડકોડેડ key/token મળ્યો નથી; `.env.example` માં ફક્ત NAME= છે; `frontend/` માં `SARVAM_API_KEY` કે `api.sarvam.ai` નથી; webhook સિગ્નેચર `hmac.compare_digest` થી ચેક થાય છે (`backend/app/integrations/sarvam/webhooks.py:30`, `backend/app/core/security.py:89`).
- CDO: આ રનમાં કોઈ માઇગ્રેશન કે schema ફાઇલ બદલાઈ નથી.
- FDE: `backend/app/config.py` ના Settings ફીલ્ડ અને `.env.example` ના નામ સરખાવ્યા — પૂરો મેળ (બંને બાજુ 0 ગેરહાજર નામ). `frontend/index.html` ના બધા asset/ CSS સંદર્ભ મળે છે; `manifest.webmanifest` ના icons હાજર છે; service-worker ના SHELL એન્ટ્રીઓ હાજર છે.
- Chief UI/UX: આ રનમાં UI ફાઇલ બદલાઈ નથી.

**FIX:** કંઈ નહીં — કોઈ issue નોંધાયો નથી, તેથી કોડમાં ફેરફાર થયો નથી.

**COMMIT:** `HEAL-LOG.md` ઉમેરાયું (આ એન્ટ્રી). કોડ ફાઇલ બદલાઈ નથી.

**SUPABASE PING:** છોડી દીધું — આ પ્રોજેક્ટમાં `SUPABASE_URL` કન્ફિગર કરેલું નથી (ડેટાબેઝ Neon PostgreSQL છે), તેથી કોઈ પિંગ કર્યું નથી.

**નોંધ (આગળના રન માટે):** `.github/workflows/kriya-heal.yml` રિપોમાં હાલ નથી (ફક્ત `pages.yml` છે). HEAL રન બહારના શેડ્યૂલથી ચાલે છે; જરૂર પડે તો યુઝરની મંજૂરીથી workflow ઉમેરી શકાય.

**આગળનો નિર્ધારિત રન:** 2026-12-30 18:00 IST

---

## 2026-12-30 18:08 IST — heal-20261230-1808

**સ્થિતિ:** સ્વસ્થ (healthy) — કોઈ ડિફેક્ટ મળ્યો નથી.

**BASELINE (પહેલાં)**

| પગલું | આદેશ | પરિણામ |
|---|---|---|
| TypeScript typecheck | `npx tsc --noEmit` | PASS (0 ભૂલ) |
| Frontend JS syntax | `node --check` (બધા `frontend/**/*.js`) | PASS — "frontend syntax ok" |
| Unit + integration + e2e + live-smoke tests | `python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke` | PASS — 44 passed |
| Python lint | `ruff check .` | PASS — All checks passed |
| Python compile | `python -m compileall backend` | PASS |
| App startup smoke | `TestClient(create_app())` → `/health/live`, `/`, `/index.html` | 200 / 200 / 200 |

**SYNC:** HEAD = `0a08776` (2026-12-30 14:07 IST નું HEAL-LOG કમિટ). ત્યારથી `main` પર કોઈ કોડ ફેરફાર નથી — તેથી સ્કેન આખા રિપો પર હલકો રાખ્યો.

**SCAN (શું તપાસ્યું)**

- CQO: પૂરો ટેસ્ટ સ્યૂટ ગ્રીન, કોઈ failing test નથી; `backend/` અને `frontend/` માં કોઈ TODO/FIXME નથી.
- CISO: સિક્રેટ સ્કેન — કોઈ હાર્ડકોડેડ key/token મળ્યો નથી (જે હિટ મળી તે `risk_class` શબ્દ છે, સિક્રેટ નથી); `frontend/` માં `SARVAM_API_KEY` કે `api.sarvam.ai` નથી. `frontend/js/app.js` ના ત્રણેય `innerHTML` લખાણ escaped render helper માંથી આવે છે (`renderHeader`, `renderSidebar`, `renderViewHtml`).
- CDO: આ રનમાં કોઈ માઇગ્રેશન કે schema ફાઇલ બદલાઈ નથી.
- FDE: `backend/app/config.py` ના 59 Settings ફીલ્ડ અને `.env.example` ના 59 નામ સરખાવ્યા — પૂરો મેળ (0 ગેરહાજર). `frontend/service-worker.js` નું cache `dailysarvam-celestial-v6` છે, SHELL એન્ટ્રીઓ હાજર છે.
- Chief UI/UX: આ રનમાં UI ફાઇલ બદલાઈ નથી.

**FIX:** કંઈ નહીં — કોઈ issue નોંધાયો નથી, તેથી કોડમાં ફેરફાર થયો નથી.

**COMMIT:** `HEAL-LOG.md` ઉમેરાયું (આ એન્ટ્રી). કોડ ફાઇલ બદલાઈ નથી.

**SUPABASE PING:** છોડી દીધું — આ પ્રોજેક્ટમાં `SUPABASE_URL` કન્ફિગર કરેલું નથી (ડેટાબેઝ Neon PostgreSQL છે), તેથી કોઈ પિંગ કર્યું નથી.

**આગળનો નિર્ધારિત રન:** 2026-12-30 22:00 IST

---

## 2026-12-30 22:13 IST — heal-20261230-2213

**સ્થિતિ:** 1 ડિફેક્ટ મળ્યો અને ફિક્સ થયો (HEAL-002).

**BASELINE (પહેલાં)**

| પગલું | આદેશ | પરિણામ |
|---|---|---|
| TypeScript typecheck | `npm run check` (`npx tsc --noEmit`) | PASS (0 ભૂલ) |
| Frontend JS syntax | `node --check` (બધા `frontend/**/*.js`) | PASS — "frontend syntax ok" |
| Unit + integration + e2e + live-smoke tests | `python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke` | PASS — 44 passed |
| Python lint | `ruff check .` | PASS — All checks passed |
| Python compile | `python -m compileall backend` | PASS |
| App startup smoke | `TestClient(create_app())` → `/health/live`, `/`, `/index.html` | 200 / 200 / 200 |

**SYNC:** HEAD = `ad9f937` (2026-12-30 18:08 IST નું HEAL-LOG કમિટ).

**SCAN (શું તપાસ્યું)**

- CQO: પૂરો ટેસ્ટ સ્યૂટ ગ્રીન; `problem_decomposer.split_clauses_preserving_amounts` ના એજ-કેસ તપાસ્યા.
- CISO: સિક્રેટ સ્કેન — કોઈ હાર્ડકોડેડ key/token નથી; `frontend/` માં `SARVAM_API_KEY` કે `api.sarvam.ai` નથી.
- CDO: આ રનમાં કોઈ માઇગ્રેશન કે schema ફાઇલ બદલાઈ નથી.
- FDE: `backend/app/config.py` ના 59 Settings ફીલ્ડ અને `.env.example` ના 59 નામ સરખાવ્યા — પૂરો મેળ (0 ગેરહાજર). `service-worker.js` ની 69 SHELL એન્ટ્રી હાજર; `index.html` ના બધા asset સંદર્ભ હાજર; `manifest.webmanifest` icons હાજર.
- Chief UI/UX: આ રનમાં UI ફાઇલ બદલાઈ નથી.

**ISSUE REGISTER**

| ID | Severity | ફાઇલ | વર્ણન | Chief |
|---|---|---|---|---|
| HEAL-002 | Medium | `backend/app/core/problem_decomposer.py:30-40` | ક્લોઝ સ્પ્લિટર `.` પર પણ સ્પ્લિટ કરતું હતું, જેથી દશાંશ આંકડા (`4.5 ton`) અને ચલણ સંક્ષેપ (`rs. 5000`) તૂટી જતા હતા અને બજેટ ખોવાઈ જતું હતું. `"under rs. 5000 for plumbing leak"` → `['under rs', '5000 for plumbing leak']` (બજેટ = None). | CQO / CTO |

**FIX (HEAL-002)**

`split_clauses_preserving_amounts` માં બે નવા guard ઉમેર્યા — `NUM_DECIMAL_RE` (`(\d)\.(?=\d)`) અને `CURRENCY_ABBREV_RE` (`\b(rs|inr)\.`) — જે `.` ને \x01 placeholder થી બચાવે છે અને સ્પ્લિટ પછી પાછો `.` બનાવે છે. કોઈ નવી dependency નથી, કોઈ API બદલાયું નથી.

**VERIFY**

- પહેલાં: `decompose_deterministic("AC service 4.5 ton budget ₹6000, under rs. 5000 for plumbing leak")` → 3 items, budget `None` / `600000` ખોટા item પર.
- પછી: 2 items — `AC_SERVICE` (budget 600000) અને `PLUMBING` (budget 500000).
- નવો ટેસ્ટ: `tests/unit/test_batch3_intake_locations.py::test_clause_splitter_keeps_decimals_and_rs_abbreviation_intact`.

**BASELINE (પછી)**

| પગલું | આદેશ | પરિણામ |
|---|---|---|
| TypeScript typecheck + JS syntax | `npm run check` | PASS |
| Tests | `python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke` | PASS — 45 passed (1 નવો ટેસ્ટ) |
| Python lint | `ruff check .` | PASS — All checks passed |
| Python compile | `python -m compileall backend` | PASS |
| App startup smoke | `TestClient(create_app())` → `/health/live`, `/`, `/index.html` | 200 / 200 / 200 |

**COMMIT:** એક કમિટ `Updated` — `backend/app/core/problem_decomposer.py`, `tests/unit/test_batch3_intake_locations.py`, `HEAL-LOG.md`.

**SUPABASE PING:** છોડી દીધું — આ પ્રોજેક્ટમાં `SUPABASE_URL` કન્ફિગર કરેલું નથી (ડેટાબેઝ Neon PostgreSQL છે), તેથી કોઈ પિંગ કર્યું નથી.

**આગળનો નિર્ધારિત રન:** 2026-12-31 06:00 IST
