# Sarvam Speech-to-Text (Saaras): Research Note

Date: 2026-12-26. Scope: Saaras v4 REST, Realtime STT, Batch STT. Facts taken from docs.sarvam.ai as read on this date; anything not stated there is marked unverified.

## 1. What it is

Saaras is Sarvam's speech-recognition model family, covering 23 languages (22 Indian languages + English) with automatic language detection and 8 kHz telephony-audio tuning. One `mode` parameter returns a transcript, an English translation, verbatim text, romanized text, or code-mixed text. Three transports run the same model: REST (short clips), Realtime streaming (WebSocket, live audio), Batch (long recordings).

## 2. Model IDs

| ID | Status |
| --- | --- |
| `saaras:v4` | Default, recommended, latest. Adds Global English (alongside `en-IN`) and keyterm prompting. Use for new integrations. |
| `saaras:v3` | Legacy; still accepted on REST/Batch. Same five modes, different output formatting, no `keyterms`, no word-level timestamps. |
| `saaras:v3-realtime` | Legacy Realtime-streaming model; still accepted for existing integrations. |

`keyterms` (up to 50 terms, 64 chars each) and `timestamp_granularity="word"` are `saaras:v4`-only.

## 3. Endpoints

- REST: `POST https://api.sarvam.ai/speech-to-text`, `multipart/form-data`, one file per request, synchronous.
- Realtime: `GET /speech-to-text-realtime/ws` (WebSocket; raw PCM only — `linear16`, `linear32`, `mulaw`, `alaw`; 8 kHz or 16 kHz, mono).
- Batch: `POST /speech-to-text/job/v1` job flow (upload → start → poll → download); up to 20 files per job; speaker diarization available.
- `mode` (all transports): `transcribe` (default), `translate` (to English), `verbatim`, `translit`, `codemix`.
- REST duration limit: 30 seconds per request. Batch: up to 2 hours per file. Realtime: continuous, chunked.
- REST/Batch formats: WAV, MP3, AAC, FLAC, OGG/Opus, M4A/MP4, AIFF, AMR, WMA, WebM; raw PCM `pcm_s16le` via `input_audio_codec` (16 kHz). 16 kHz mono recommended.
- `language_code` (BCP-47, optional; `unknown` = auto-detect on REST/Batch, `auto` on Realtime): `hi-IN`, `bn-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `od-IN`, `pa-IN`, `ta-IN`, `te-IN`, `en-IN`, `gu-IN`, `as-IN`, `ur-IN`, `ne-IN`, `kok-IN`, `ks-IN`, `sd-IN`, `sa-IN`, `sat-IN`, `mni-IN`, `brx-IN`, `mai-IN`, `doi-IN`.
- REST response: `request_id`, `transcript`, `language_code`, `language_probability` (only when auto-detected), optional `words`/`segments`.

## 4. Auth

Header `api-subscription-key: <key>` on every request (REST, Batch, and as the WebSocket header on Realtime).

## 5. Limits and pricing notes

- Rate limits, whole account, by plan (Pay as you go / Pro / Growth / Business): REST and streaming 150 / 200 / 1,000 / 4,000 req/min; Batch 20 / 100 / 500 / 700 req/min. Enterprise: custom.
- Pricing is per minute of audio, billed per second, in INR excluding GST: Speech to Text (REST, realtime streaming, batch) ₹0.49 / ₹0.45 / ₹0.41 / ₹0.38 per min; Batch with diarization ₹0.59 / ₹0.54 / ₹0.50 / ₹0.47 per min.
- ₹100 free credits on signup, credits never expire. Exhausted credits return HTTP 402 (`insufficient_quota_error`), distinct from HTTP 429 rate limiting.
- REST accepts stereo (channels merged); Realtime is mono only. Diarization is Batch-only. Maximum upload file size in MB: not stated in the docs I read — unverified.

## 6. How DailySarvam uses it today

Per the project description supplied with this task (the repo was not available in this environment, so the code itself is unverified): `api/sarvam-proxy.js` exposes an `stt` action that calls the Saaras REST endpoint `POST https://api.sarvam.ai/speech-to-text` with `model: "saaras:v4"`, and `js/voice.js` captures audio in the browser and posts it to that action, reading back the transcript. Confirm details against the repo before relying on them.

## 7. What is missing

- Realtime STT (WebSocket streaming, partial transcripts, VAD) — not used by DailySarvam as described. Unverified.
- Batch STT (long audio, diarization, timestamps) — not used by DailySarvam as described. Unverified.
- Whether the proxy sends `mode`, `language_code` or `keyterms`, and whether it enforces the 30 s REST limit or allowed audio formats, is not stated in the project description — unverified.

## 8. Sources (read 2026-12-26)

- https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api
- https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/which-api-to-use
- https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/realtime-api
- https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/batch-api
- https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras
- https://docs.sarvam.ai/api-reference/speech-to-text/transcribe
- https://docs.sarvam.ai/api/speech-to-text/faq
- https://docs.sarvam.ai/api/pricing
