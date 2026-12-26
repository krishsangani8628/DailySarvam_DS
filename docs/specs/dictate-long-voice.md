# Build spec — long voice notes with Dictate

Status: proposed · Touches `api/sarvam-proxy.js`, `js/sarvam.js`, `js/voice.js`, `js/app.js`, `i18n/*.json`, `tests/` · Model `dictate-v1-2026-11-05` (pinned dated snapshot; the `dictate-v1` alias moves after 30 days' notice).
## 1. Route choice (one server-side rule)
- ≤30 s, plain transcript, cheapest → REST Saaras, current `action:'stt'` (`saaras:v4`, `/speech-to-text`) — existing path, unchanged.
- ≤30 s and we want cleaned text → Dictate **clip**, `POST /v2/dictate` multipart `file`; one response returns `transcript` (raw) and `text` (finished).
- >30 s up to 1 h → Dictate **job**, `POST /v2/dictate/jobs` → `GET /v2/dictate/jobs/{job_id}` every ≥5 s → `DELETE`. Clip is capped at 30 s; a job is capped at 1 hour and fails `audio_too_long` beyond that. Text is `result.output.text`; results kept 7 days. Each POST is a new billed job — never re-POST to retry a poll.
- Live audio → Dictate WS `/v2/dictate/ws`; out of scope for v1.
## 2. Proxy action `dictate` (add to `ALLOWED_ACTIONS`)
- Body: `{ action:'dictate', mode:'clip'|'job', audio_base64, mime, language_code, duration_ms, job_id? }`.
- `mode:'clip'` → require `audio_base64.length ≤ MAX_AUDIO_B64` (existing 2 MB ≈ 30 s) and `duration_ms ≤ 30000`; POST `/v2/dictate` as `FormData` with `file`, `model`, `language_code`, `mode`; return `{ text, transcript, degraded, usage, model }`.
- `mode:'job'`, no `job_id` → require `30000 < duration_ms ≤ 3600000` and size ≤ new `MAX_DICTATE_AUDIO_B64` (§3); POST `/v2/dictate/jobs`; return `{ job_id, job_state }`.
- `mode:'job'` + `job_id` (UUID regex) → `GET /v2/dictate/jobs/{job_id}`: `Completed` → `{ text, job_state, usage }` plus best-effort `DELETE`; `Failed` → `{ job_state:'Failed', error }`; else return the state and let the client poll.
- Masked errors via `maskError`; upstream body never returned. Quota: one `api_usage` call per job **create**, polls exempt from the daily 50. Audio is forwarded and dropped, as with `stt`.
## 3. Recording limit today, and raising it safely
Today `MediaRecorder` has no timer and the real ceiling is the proxy: `MAX_AUDIO_B64 = 2 MB` base64 ≈ 30 s → `413 AUDIO_TOO_LARGE`; Saaras REST handles only short clips.
1. `createRecorder()` in `js/voice.js`: add `startTimer(ms)` / `onTick` / auto-stop, expose `recordingMs()`; keep streaming into chunks so memory stays bounded. `MAX_RECORD_MS = 60000` default, hard 3600000.
2. Pick mode from `recordingMs`: ≤30000 → `clip`, else `job`; show the mode and a live mm:ss so the user knows a long note is a job.
3. One commit raises the caps for `dictate` only: `MAX_DICTATE_AUDIO_B64 = 8 MB` (gateway refuses ~100 MB; `audio_url` is the escape hatch), `MAX_BODY_CHARS` to 12 MB for this action only. `MAX_AUDIO_B64` for `stt` stays unchanged.
4. Guardrails: one in-flight job per user, `job_id` in `sessionStorage` so a reload resumes polling, hard stop at 3600 s with a clear message, no automatic retry of a failed POST.
## 4. UI flow (mic sheet, existing `mic_*` keys): record → stop → upload → text → confirmation sheet
1. **Record**: mic button, live timer, hint swaps to `dictate_long_hint` after 30 s.
2. **Stop**: on tap or auto-stop at `MAX_RECORD_MS`; produce blob + `recordingMs`.
3. **Upload**: spinner `mic_processing`; a `job` shows `dictate_uploading` → `dictate_transcribing`, polls every 5 s, fails soft after ~20 polls.
4. **Text**: cleaned `text` in an editable textarea; `transcript` behind `dictate_raw_toggle`. If `degraded` is non-null the text is raw — say so with `dictate_degraded_note`, not an error.
5. **Confirmation sheet**: existing sheet (extract → CONFIRM → insert), never auto-save. Cap at 10 rows with "બાકીના જુઓ".

## 5. Text cleanup option
Dictate's `text` is already cleaned — punctuation, fillers and false starts removed, numbers as digits, vocabulary names spelled our way — while `transcript` is untouched raw. So `dictate_cleanup` toggle (default ON) → use `text`; OFF → use `transcript`. No second Chat call, no extra cost. Optional `vocabulary` form part (JSON text) seeded with workspace member names and category labels. `degraded` (`llm_timeout`, `llm_error`, `llm_guard_failed`, `llm_context_limit`, `asr_error`, `asr_timeout`) means `text` equals the transcript and the clip is not billed.

## 6. Cost per minute guard
Dictate bills ₹0.50 per minute of audio on Pay as you go, **silence included**; failed calls and degraded clips/sections are not billed, a repeated request is billed again. `usage` gives audio duration, not rupees.
- `DICTATE_MAX_MS_PER_DAY` per user (default 5 min ≈ ₹2.50): sum `duration_ms` into `api_usage` before creating a job; over → `429 DICTATE_BUDGET`.
- `DICTATE_MAX_JOB_MS = 3600000` hard, warn at 20 min; log `usage.audio_duration_s` per response to compute spend.
- Over budget → fall back to an `stt` clip or browser STT with an honest message, never silently.

## 7. Fallback chain
`dictate` (clip/job) → `stt` (Saaras REST, only ≤30 s or re-recorded) → browser `SpeechRecognition` → plain text input. Job `Failed`/timeout → retry-once or the text box. `transcribeBlob` stays for the short path; `mic_error` copy unchanged.

## 8. New functions
- proxy: `dictateClip(apiKey, buf, mime, lang, model)`, `createDictateJob(...)`, `getDictateJob(apiKey, jobId)`, `deleteDictateJob(apiKey, jobId)`, `dictateAllowed(durationMs, mode)`.
- `js/sarvam.js`: `dictate(payload)` → `callProxy('dictate', payload)`.
- `js/voice.js`: `transcribeLong(blob, ms)` (picks mode, polls, returns `{ text, transcript, via:'dictate', degraded }`), `pollDictateJob(jobId, opts)`, `formatDuration(ms)`. `js/app.js`: `handleLongVoice(blob, ms)` wiring the sheet + cleanup toggle.

## 9. Tests (new `tests/dictate.test.js`, `node --test`)
1. Route pick: `dictateAllowed(20000,'clip')` true, `(31000,'clip')` false, `(31000,'job')` true, `(3600001,'job')` false, `(0,'clip')` false.
2. `dictate` is in `ALLOWED_ACTIONS`; unknown mode / missing `audio_base64` / non-UUID `job_id` → 400 codes, no upstream call.
3. Clip mapping: `{ text, transcript, degraded:'llm_timeout' }` → cleaned text when cleanup ON, `transcript` when OFF; `degraded` surfaced.
4. Job state machine with a fake fetch: Accepted→Running→Completed returns text and calls DELETE once; `Failed` returns `error`; the poll handler never POSTs again.
5. Budget: 5 × 60 s of `duration_ms` exhausts `DICTATE_MAX_MS_PER_DAY`, the 6th returns `429 DICTATE_BUDGET`; failed and degraded calls add nothing to the day's audio total.

## 10. i18n keys (add to all 11 files; Gujarati values shown)
- `dictate_long_hint` "લાંબું બોલો — 1 કલાક સુધીની નોંધ સંભળાશે." · `dictate_uploading` "રેકોર્ડિંગ અપલોડ થઈ રહ્યું છે…" · `dictate_transcribing` "લાંબી નોંધનું લખાણ થઈ રહ્યું છે… થોડી વાર લાગશે." · `dictate_polling` "હજી ચાલુ છે…"
- `dictate_cleanup` "સાફ કરેલું લખાણ વાપરો" · `dictate_raw_toggle` "જેમ બોલ્યા તેમ જુઓ" · `dictate_degraded_note` "સાફ કરવાનું ટાળ્યું — જે સંભળાયું તે જ લખાણ છે."
- `dictate_too_long` "1 કલાકથી વધારે નોંધ ચાલશે નહીં — ટુકડામાં બોલો." · `dictate_budget_done` "આજની લાંબી નોંધની મર્યાદા પૂરી — ટૂંકું બોલો કે લખી દો." · `dictate_failed_fallback` "લાંબી નોંધ ન સમજાઈ — ફરી પ્રયત્ન કરો કે લખી દો." · `dictate_retry_job` "ફરી પ્રયત્ન કરો"
