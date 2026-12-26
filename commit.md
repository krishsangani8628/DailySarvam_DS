# commit.md — commit log

Every commit on `main`, oldest first. Times are IST (Asia/Kolkata).

`git log --oneline` prints the same list from git itself; this file is the readable copy.


| # | Commit | When (IST) | Message |
|---|---|---|---|
| 1 | `d1c0c07` | 2026-12-25 23:57 | Initial commit |
| 2 | `34116c1` | 2026-12-26 17:45 | Updated |
| 3 | `6cc662e` | 2026-12-26 17:45 | Updated |
| 4 | `e6536fa` | 2026-12-26 17:45 | Updated |
| 5 | `6f1380f` | 2026-12-26 17:45 | Updated |
| 6 | `428c41b` | 2026-12-26 17:45 | Updated |
| 7 | `93b4ca2` | 2026-12-26 17:45 | Updated |
| 8 | `e399fee` | 2026-12-26 17:57 | Updated |
| 9 | `b9ad441` | 2026-12-26 17:57 | Updated |
| 10 | `fe92cc6` | 2026-12-26 17:57 | Updated |
| 11 | `d8c6fef` | 2026-12-26 17:58 | Updated |
| 12 | `5bdeb63` | 2026-12-26 17:58 | Updated |
| 13 | `f9bec85` | 2026-12-26 18:20 | Updated |
| 14 | `a3f680c` | 2026-12-26 18:30 | Updated |
| 15 | `471386b` | 2026-12-26 18:29 | Updated |
| 16 | `9ac26fd` | 2026-12-26 18:48 | Updated |
| 17 | `46d15b5` | 2026-12-26 18:48 | Updated |
| 18 | `b168e5e` | 2026-12-26 18:48 | Updated |
| 19 | `c28668e` | 2026-12-26 18:48 | Updated |
| 20 | `b02c0fe` | 2026-12-26 20:11 | Updated |
| 21 | `07b639a` | 2026-12-26 21:10 | Updated |
| 22 | `3cd0f97` | 2026-12-26 21:10 | Updated |
| 23 | `a40df32` | 2026-12-26 21:16 | Updated |
| 24 | `d0a226e` | 2026-12-26 21:16 | Updated |
| 25 | `557d13b` | 2026-12-26 21:22 | Updated |
| 26 | `e76fe3a` | 2026-12-26 21:23 | Updated |
| 27 | `40bf1de` | 2026-12-26 21:38 | Updated |
| 28 | `60ea04b` | 2026-12-26 21:38 | Updated |
| 29 | `d483244` | 2026-12-26 22:12 | Updated |
| 30 | `41e4fe3` | 2026-12-26 22:12 | Updated |
| 31 | `aab6f60` | 2026-12-26 22:14 | Updated |
| 32 | `6f49b82` | 2026-12-26 22:14 | Updated |
| 33 | `07cd0a3` | 2026-12-26 22:15 | Updated |
| 34 | `b7cf070` | 2026-12-26 22:36 | Updated |
| 35 | `cb0ba01` | 2026-12-26 22:37 | Updated |
| 36 | `1f4de91` | 2026-12-26 22:37 | Updated |
| 37 | `37b501b` | 2026-12-26 22:49 | Update LICENSE |
| 38 | `4fd46a0` | 2026-12-26 22:57 | Updated |
| 39 | `167d71c` | 2026-12-26 22:57 | Updated |
| 40 | `67f3396` | 2026-12-26 23:02 | Updated |
| 41 | `8a77f17` | 2026-12-26 23:02 | Updated |
| 42 | `20fd418` | 2026-12-26 23:02 | Updated |
| 43 | `eb5a0eb` | 2026-12-26 23:14 | Update LICENSE |
| 44 | `4a1a331` | 2026-12-26 23:15 | Update LICENSE |
| 45 | `eb39ea3` | 2026-12-26 23:36 | Updated |
| 46 | `aa5697d` | 2026-12-26 23:36 | Updated |
| 47 | `8cf049b` | 2026-12-26 23:44 | Updated |
| 48 | `43e4a40` | 2026-12-26 23:44 | Updated |
| 49 | `090c824` | 2026-12-27 00:40 | Open Initiative: universal issue engine + voice-first problem resolution |
| 50 | `1551e60` | 2026-12-27 00:46 | updated |
| 51 | `359fa0b` | 2026-12-27 00:46 | updated |
| 52 | `5c9986b` | 2026-12-27 00:46 | updated |
| 53 | `2988d91` | 2026-12-27 00:47 | updated |
| 54 | `b30ffa3` | 2026-12-27 00:47 | updated |
| 55 | `82872e9` | 2026-12-27 00:50 | updated |
| 56 | `89a595e` | 2026-12-27 00:51 | updated |

## Notes on the latest change

**Live demo (GitHub Pages)** — the app is published from `main` at
<https://krishsangani8628.github.io/DailySarvam_DS/>. No Supabase is configured there, so it runs in
demo mode: data stays in the browser, and the issue understanding uses the local rules instead of
Sarvam 105B. `service-worker.js` now resolves its shell against the worker's scope, so the same file
works at a domain root and under `/DailySarvam_DS/`.


`1551e60` — **updated** (docs only; no behaviour changed)

- added `architecture.md` — the whole system on one page
- added `commit.md` — this commit log (removed from `.gitignore` so it lives in the repo)
- `README.md` — a "Documents" table pointing at the docs

`090c824` — **Open Initiative: universal issue engine + voice-first problem resolution**

Repositions DailySarvam as an Open Initiative: a voice-first everyday problem resolution and
coordination platform for India, with an *issue* (not a task or an expense) as the central unit.

- `supabase/migrations/0008_issue_engine.sql` — issues, issue_events (append-only),
  issue_commitments, issue_costs, issue_parties, issue_documents; RLS on all six.
- `js/issue-engine.js`, `js/issue-store.js`, `js/issue-ai.js` — the universal issue engine.
- `report.html`, `issues.html`, `issue.html`, `records.html` — the new screens.
- navigation repositioned; i18n at 460 keys across 11 languages; 415 tests pass.
- `architecture.md`, `docs/ISSUE_ENGINE.md`, `docs/DEPLOYMENT.md`,
  `docs/IMPLEMENTATION_AUDIT.md`, `docs/assets/screenshots/`.

See `changes.md` for the line-by-line detail of the earlier commits.
