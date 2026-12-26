# Sarvam Dictate, Instant Voice Cloning and Dubbing — research note

Date: 2026-12-26. For DailySarvam (voice-first everyday-life app). Facts come from the docs.sarvam.ai / sarvam.ai pages listed under Sources; anything not confirmed there is marked "unverified".

## What each is
- **Dictate** — turns speech into finished text "a person can send", in English and 22 Indian languages. Returns `transcript` (words heard, unchanged) and `text` (punctuated, fillers and false starts dropped, numbers as digits, names spelled your way). Speech to text writes what was heard; Dictate writes what the person meant.
- **Instant Voice Cloning** — creates a voice from a short reference clip and speaks any text in it (even a language the clip was not recorded in), across 12 Indian languages. In beta, including HTTP and WebSocket streaming.
- **Dubbing** — asynchronous job that translates a source video or audio file into one or more Indian languages, optionally cloning the original speaker's voice, with watermark and translation-register (tone) control.

## Model IDs
- Dictate: `dictate-v1-2026-11-05` and `dictate-v1-2026-11-04` — current dated snapshots. The alias `dictate-v1` defaults to `dictate-v1-2026-11-04` and moves to a newer snapshot after 30 days' notice. A dated snapshot never changes and is kept at least 90 days after notice of retirement.
- `-11-05` differs from `-11-04` only in number/date writing (e.g. "5 March" vs "March 5th"; "₹5,50,000" vs "5,50,000 rupees") and uses ~16% more input tokens. Every result names its snapshot in `model`.
- Instant Voice Cloning and Dubbing take no `model` value (per the Models page).

## Endpoints (base `https://api.sarvam.ai`, auth header `api-subscription-key`)
- Dictate clip: `POST /v2/dictate` — multipart, audio 30 s or less (max 10,000,000 bytes).
- Dictate job: `POST /v2/dictate/jobs` — recordings up to 1 hour; poll or use a callback.
- Dictate live: `WSS /v2/dictate/ws` — live microphone; partial text, one finished text per pause.
- Voice cloning: `POST /voices/create` returns a saved `voice_id`; `POST /voices/clone` synthesises speech (also `/voices/clone/stream`, `/voices/clone/ws`). Send exactly one of `voice_id` or `ref_audio`.
- Dubbing: `POST /dubbing/jobs` → PUT media to the signed `upload_url` → `POST /jobs/{job_id}/start` → `GET /jobs/{job_id}/live-status` → `GET /jobs/{job_id}/export-status` for download URLs.

## What they do
- Dictate clip returns `transcript`, `text`, detected `language_code`, applied `corrections`, and `degraded` (reason the finishing step failed; the raw transcript is then returned). With `output_rules` you also get a whole-recording `output` — e.g. a summary or a JSON record. Optional `vocabulary` (up to 1,000 keyterms), `style.rules`, `context`, `mode` (e.g. codemix, translit).
- Voice cloning: reference clip at least 5 s (10–15 s recommended, single speaker, max 50 MB); ASR transcribes it to `reference_text`; `remove_background_noise` defaults true. Voice count is capped by subscription tier (e.g. 50 voices on Starter).
- Dubbing: one job dubs into all `target_langs`; `voice_cloning` defaults true (false uses a preset `voice_id`); `export_options` picks `video`, `audio`, `audio_vocals`, `srt`, `vtt` — omitted, only the dubbed video is produced.

## Consent and rights rules for voice cloning
- Voice cloning requires consent; clone only voices you have the right to use. The dashboard consent checkbox is mandatory before a clone can be saved — you confirm you hold the rights to record, process, clone and use that voice to generate new content.
- Commercial use of cloned-voice audio is allowed when generated on your account with credits consumed; no separate commercial registration beyond consent.
- Sarvam Terms of Service (v2.0, effective 29 July 2026): do not clone, imitate or synthesise an individual's voice or vocal style without their explicit, informed, and where required written consent (for a minor or deceased person, from the person lawfully entitled to consent). A publicly available recording is not consent. Do not impersonate without consent or generate deepfakes.
- Do not dub or distribute third-party works without holding all necessary rights.
- Audio output may carry provenance/traceability signals; Sarvam may moderate inputs and outputs.

## Where DailySarvam could use them
- Long voice notes → text: Dictate job (`POST /v2/dictate/jobs`, up to 1 hour) with `output_rules` for a JSON record; live socket for in-app dictation. Planned feature; no code yet.
- Learning audio in the user's own voice: Instant Voice Cloning, only with the user's explicit consent for their own voice. Not designed, not implemented.
- Dubbing: no DailySarvam requirement identified.

## Current status
- Dictate in DailySarvam: **NOT STARTED** — no Dictate code exists in DailySarvam.
- Voice cloning in DailySarvam: **NOT STARTED**, and **BLOCKED** pending an in-app explicit consent flow and rights wording (mandatory consent before a clone is saved; Terms require explicit informed consent).
- Dubbing in DailySarvam: **NOT STARTED**.
- Pricing for these endpoints on DailySarvam's account/tier: unverified (pricing page not checked).

## Sources
Dictate overview: https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview · clip: https://docs.sarvam.ai/api-reference/dictate/clip · job: https://docs.sarvam.ai/api-reference/dictate/create-job · live socket: https://docs.sarvam.ai/api-reference/dictate/ws · snapshots: https://docs.sarvam.ai/api/api-guides-tutorials/dictate/how-to/pin-model-version · models: https://docs.sarvam.ai/api/getting-started/models
Voice cloning: https://docs.sarvam.ai/api/api-guides-tutorials/voice-cloning/overview · create voice: https://docs.sarvam.ai/api-reference/voice-cloning/create-voice · licensing/consent: https://docs.sarvam.ai/api/getting-started/commercial-licensing
Dubbing: https://docs.sarvam.ai/api-reference/creative-agents-dubbing/create-dub · https://docs.sarvam.ai/creative/api/dubbing/overview
Terms of Service: https://www.sarvam.ai/terms-of-service
