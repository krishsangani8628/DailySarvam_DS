# Dependency licences

DailySarvam has **no npm dependencies and no build step**. Everything below is what actually runs.

| Dependency | Where | Licence | Notes |
|---|---|---|---|
| Supabase JS SDK v2 | `js/supabase.js` — dynamic import from `cdn.jsdelivr.net` | MIT | only loaded when Supabase is configured |
| Noto Sans Gujarati | Google Fonts (CSS link in every page) | SIL OFL 1.1 | Gujarati text rendering |
| Inter | Google Fonts | SIL OFL 1.1 | Latin text |
| Sarvam AI APIs | `api/sarvam-proxy.js` | Sarvam terms (API key) | Saaras v4, Sarvam 105B, Bulbul v3, Mayura v1 |
| Node.js 20 built-in `node --test` | `tests/` | MIT | zero-dependency test runner |
| Python 3 stdlib | `api/vendor_search.py` | PSF licence | no third-party Python packages |

Dev-only: none (no linter, no bundler, no framework).
