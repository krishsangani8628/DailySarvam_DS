# Docs accuracy review — DailySarvam_DS

Read-only review of commit at `git clone --depth 1` (2026-12-26). Every line number below is from the clone.
Scope: README.md, research/*.md, docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md, changes.md.

| Sev | file:line | Issue | Fix |
|---|---|---|---|
| High | README.md:25 | `api/sarvam-proxy.js:226` is `evaluateQuota(...)`, not the STT call | `:239` (`form.append('model', STT_MODEL)`) and `:242` (`/speech-to-text`) |
| High | README.md:26 | `:166` is the `sarvamFetch` helper; the chat call is elsewhere | `:173` (`chat()`), `:176` (`/v1/chat/completions`); extract `:249`, draft `:310-315` |
| High | README.md:27 | `:21` is `CHAT_CONV_MODEL`; TTS_MODEL is `:22`. `:248` is a `TEXT_REQUIRED` guard in the extract branch | `:22`; TTS at `:254` (`/text-to-speech`) and `:261` (`model: TTS_MODEL`) |
| High | README.md:28 | `:23` is `TTS_SPEAKER`; TRANSLATE_MODEL is `:24`. `:264` is the TTS `if (!r.ok)` check | `:24`; translate at `:270` (`/translate`) and `:277` (model choice) |
| High | README.md:30 | "All four calls" and a 4-row table; the proxy defines 6 model IDs / 7 actions — `sarvam-translate:v1` (`:25`, used `:277`), `embeddinggemma-2` (`:26`, used `:303`), `sarvam-105b-conversations` (`:21`, used `:287`) are missing | add those three rows; say "All Sarvam calls" |
| High | README.md:91 | Setup runs only `0001_init.sql`; `0002_service_engine.sql`, `0003_memory.sql`, `0004_reminders.sql` also exist and Services/Memory/Reminders need them | "run the four files in `supabase/migrations/` in order" |
| Med | README.md:7 | says the app is "in Gujarati, Hindi and English", contradicting :35 and the 11 files in `i18n/` | say 10 Indian languages + English |
| Med | README.md:53 | "the same 228 keys" — every `i18n/*.json` has 241 keys | 241 |
| Med | README.md:30-31 | guard order is wrong: code is JWT (`:197`) → body/size limit (`:214-218`) → quota (`:223-227`); also only successful calls are counted (`:319`) | reorder; note "only successful calls count" |
| Med | README.md:60 | "Dashboard, Money, Workspace, Learn and Services read the same `commitments` table" — Learn reads `learning_sessions` (`js/supabase.js:228`), Services `service_requests`/`vendors`/`bookings` (`0002`), Memory `memory_items` (`:253`), Reminders `reminders` (`:307`) | reword to "the same workspace + Supabase data layer" |
| Med | README.md:8 | "No paid service" — live voice needs a Sarvam API key, and the repo's own audit lists paid Sarvam products (`docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md:22`) | "free to run in demo mode; live voice uses your own Sarvam API key" |
| Med | docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md:11 | repeats the wrong guard order ("quota → size limit") | match `api/sarvam-proxy.js:214-227` |
| Med | research/ARCHITECTURE_DECISIONS.md:6 | ADR-2 "One `commitments` table drives DO, SAVE, SHARE, LEARN" — LEARN uses `learning_sessions` (`js/supabase.js:242`), and memory/reminders/services have own tables | scope it to DO/SAVE/SHARE |
| Low | README.md:86-87 vs :65 | demo mode (no Supabase) shows no login (`js/app.js:842-844`), but "How to use" step 1 says log in with the email code | note "demo mode skips login" |
| Low | README.md:35 | "voice output end to end" — Bulbul falls back to device `speechSynthesis` (`js/voice.js:101-106`), whose language support varies by device | mention the fallback |
| Low | README.md:92 | "Project Settings → API" is the old Supabase label (now "API Keys"); not verifiable from the repo | re-check against the current dashboard |
| Low | docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md:22-34 | 10 of 20 rows (Document AI, Prism, Dictate, Token Factory, Voice Agents, dubbing…) and IDs `sarvam-vision-v1`, `sarvam-prism`, `dictate-v1-2026-11-05`, `glm5.3`, `gemma4` cannot be verified from this repo | re-check at docs.sarvam.ai and keep the checked-on date |
| Low | changes.md:7 | "architecture pack removed from the repo (kept in the Knowledge Base)" — internal process detail in a public repo | say only "architecture docs moved out of the repo" |
| Low | changes.md:71-178 | 37 `docs/architecture/*` entries and the `docs/assets/architecture.svg` reference are all inside "before/DELETED" blocks — history, not broken links | keep, or trim the 300 KB / 5024-line log |
| Low | api/vendor_search.py:8, js/service-engine.js:2, js/service.js:3, supabase/migrations/0002:3, 0003:2, 0004:2 | point to `docs/architecture/...`, a tree that no longer exists | drop the path or write "internal spec, not in repo" |
| Low | research/TECH_STACK_MIGRATION.md:11 | "Migrated — `0001`, `0002`, `0003` migrations" — `0004_reminders.sql` exists too | add 0004 |
| Low | research/REPOSITORY_ANALYSIS.md:13 | "quote card in `service.html`" — service.html is a 1.5 KB shell; the card is rendered in `js/service.js:145` | point to `js/service.js` |
| Low | research/COMPETITOR_ANALYSIS.md:32 | shared commitment memory cited as "`commitments` table + `js/memory.js`"; memory.js works on `memory_items` | reword |
| Low | research/LICENSE_AUDIT.md:21 | "the commit SHA above" — the SHAs are in `research/REPOSITORY_ANALYSIS.md`, not above in this file | name the file |
| Low | audit.md:8 | "3 i18n files", "SQL migration" — now 11 i18n files and 4 migrations (outside the requested scope) | update the scope row |

### Verified correct

- `api/sarvam-proxy.js:19` = `STT_MODEL = 'saaras:v4'`, `:20` = `'sarvam-105b'`; `js/voice.js:61` = STT call, `:92` = TTS call; `js/sarvam.js:44` = `translate()` — all four refs are right.
- Language table: all 11 files (`i18n/gu,hi,bn,ta,te,mr,kn,ml,pa,or,en.json`) exist, 241 identical keys each, real translations (2-3 keys equal to English), codes match `js/config.js:14-23` (`or → od-IN`); `tests/i18n.test.js:12-34` really fails on a missing key, placeholder or voice code.
- Setup env names `SARVAM_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` match `.env.example:5-9` and `api/sarvam-proxy.js:189-191`; `js/config.js:6-7` holds only the two public values; no `SARVAM_API_KEY` in any browser file.
- `docs/assets/screens.svg` exists (920x470 SVG); clone URL and `cd DailySarvam_DS` are correct; license line matches `LICENSE` (AGPL-3) and `package.json` (`AGPL-3.0-only`).
- The three "Try these" examples reproduce: 3 tasks; 3 expenses totalling ₹1,000; one payment ABC Stores / INV-001 / ₹12,000 / 28 Dec / pending (`js/commitments.js:203`, `:228`).
- `node --test tests/` → 80 pass, 0 fail. No secrets, no personal emails or internal hosts in README.
- research/ files contain no broken markdown links; `licence.md` in LICENSE_AUDIT.md:8 is the upstream repo's filename, not a local path.
