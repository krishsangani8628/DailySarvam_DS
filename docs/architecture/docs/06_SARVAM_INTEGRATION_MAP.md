# Sarvam Integration Map — What to Use, Where and Why

**Verification date:** 26 December 2026. Model IDs, prices, availability and product entitlements can change; verify in the Sarvam workspace before deployment.

## 1. Recommended integration strategy

Sarvam Voice Agents should run the vendor phone conversation end to end. It already orchestrates its speech recognition, reasoning model and speech synthesis stack. Avoid separately calling Saaras, 105B and Bulbul in the live call loop unless a custom LiveKit/Pipecat orchestration is deliberately chosen. DailySarvam uses the Model APIs mainly before/after calls for request parsing, deterministic structured extraction, original-language transcript quality, translation and final user-facing report.

## 2. Product-by-product mapping

| Sarvam product | DailySarvam use | Runtime position | Decision |
|---|---|---|---|
| **Voice Agents (Samvaad)** | Natural phone conversation with a plumber/electrician/AC tech/supplier; multilingual dialogue; tool calls; outbound call execution | Core live-call runtime | P0 core |
| **Sarvam 105B** | Convert user speech/text into structured request; explain ambiguity; summarize outcomes; generate concise next-action text | Before/after call | P0 core |
| **Token Factory** | Common API access to 105B, Prism and other models; OpenAI-compatible chat/response endpoints | Model gateway | P0 core integration surface |
| **Saaras v4** | Transcribe uploaded user voice notes; post-call original-language/verbatim transcript; word timestamps; Batch diarization | Intake + post-call reporting | P0 core for intake/report quality |
| **Bulbul v4 Flash** | Final one-file audio report in user's language; spoken reminders and learning content | After workflow | P0 for audio summary |
| **Prism / Decisions API** | Optional binary/label/probability helper for non-binding classification or prioritization | Supporting | P1 optional; never overrides hard rules |
| **Dictate** | Optional conversion of voice clips into polished finished text for notes/commitments | Supporting voice-to-text workflow | P1 optional; not required if Saaras + 105B already solve the intake path |
| **Mayura** | Conversational/cross-language translation where a user/vendor language bridge is required | Supporting language bridge | P1 conditional; confirm product/API availability and exact fit |
| **Sarvam Translate** | Formal/consistent translation of documents, quote terms and user-facing written summaries | Document/report pipeline | P1 conditional |
| **Document AI** | Extract line items, totals, invoice number, date, GST/tax fields, quote validity and terms from uploaded documents | After vendor quote/invoice upload | P1 |
| **Content Studio** | Create authored multilingual tutorial/onboarding/learning audio/video assets; could power the Learning capability | Content publishing workflow | P2 supporting; not in call critical path |
| **Managed Agents** | Optional research, scheduled background workflows and internal multi-step orchestration where API/account access supports it | Back-office automation | P2 optional; keep core deterministic orchestrator in our backend |
| **Cowork** | Internal operator/research workspace or connector-assisted work, not assumed to be an embeddable end-user runtime API | Separate internal work surface | Not a core runtime dependency |

> Note: the project discussion groups Mayura and Sarvam Translate together, and also mentions 11 product groups. Product naming/grouping may differ from an individual API product count. This file records the full set discussed without pretending every named product is required on every request.

## 3. Why Voice Agents is the phone-call core

Official Voice Agents documentation describes outbound campaigns and an Instant Outbound API. The Instant Outbound endpoint places one call to a specified phone number and returns an `attempt_id`; when `webhook_config` is supplied, the platform POSTs call outcome after the attempt ends. This single-call API is the cleanest fit for DailySarvam's strict sequential workflow.

- API: `POST https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds`
- Auth: `X-API-Key` header, server side only.
- Key request values: `app_config.app_id`, `app_config.app_version`, `app_config.connection_config.connection_id`, `app_config.connection_config.agent_phone_number`, `user_config.user_phone_number`, and optional `webhook_config`.
- Response: `attempt_id`.
- Webhook statuses: `connected`, `no_answer`, `busy`, `failed`.
- Webhook may include `interaction_id`, `duration`, `failure_reason`, `final_agent_variables` and `interaction_transcript`.

Official docs:
- https://docs.sarvam.ai/api-reference/instant-outbound/create
- https://docs.sarvam.ai/api-reference/instant-outbound/webhook-payload
- https://docs.sarvam.ai/voice-agents/overview

## 4. Recording and transcript pipeline

1. Before real-vendor use, verify whether the connected telephony recording can be disabled/delayed until the vendor affirmatively consents. If the platform records immediately and cannot pause, block production recording until the approved legal/provider design is in place.
2. Start one call through Instant Outbound API.
3. Persist `attempt_id` before advancing any state.
4. Accept webhook and persist attempt status + `interaction_id`.
5. Use Sarvam Analytics API to fetch call transcript, recording and trace by `interaction_id`.
6. Recording endpoint returns a WAV stream. Voice Agents supports stitched dual-channel recording; left/right channel mapping is described in the recording metadata.
7. Run Saaras v4 Batch with original-language `verbatim` or `transcribe` mode, `with_diarization=true`, `num_speakers=2` and `timestamp_granularity="word"` where the selected batch API supports the combination. Verify the accepted batch schema before implementation; if word timing and diarization are not returned together in the chosen response, persist segment timing plus diarization and do not invent precision.
8. Build a transcript with speaker label, native-script text, start/end seconds and source confidence.
9. Create DOCX/PDF and store privately.

Official docs:
- Analytics overview: https://docs.sarvam.ai/api-reference/analytics/overview
- Recordings: https://docs.sarvam.ai/api-reference/analytics/recordings
- Dual-channel WAV: https://docs.sarvam.ai/voice-agents/monitor/call-recordings
- Saaras v4: https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras
- Batch API / diarization: https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/batch-api
- Word timestamps: https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/word-level-timestamps

Important transcript detail: the Voice Agents transcript endpoint's example contains turns and language names but does not itself show per-turn timestamps. Do not fabricate timestamps from turn order. Use Saaras v4 timestamps on the recording and diarization for speaker attribution; optionally use Voice Agents trace for system turn timing.

## 5. Language matrix — do not assume uniform support

| Component | Current documented coverage | Practical rule |
|---|---|---|
| Voice Agents | Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese and English | Check configured language list and in-call switching on the deployed agent. |
| Saaras v4 | 22 Indian languages + English (23 total) | Better choice for broad post-call transcription; test the specific language/dialect. |
| Bulbul v4 Flash | 10 Indian languages + English (11 total), including Gujarati, Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi and Odia | Final audio summary must use a supported language and explicit `language_code`/speaker. |
| Sarvam 105B | Current docs describe 10 most-spoken Indian languages + English | Test native script, romanized and code-mixed input per language. |

Languages required by the product roadmap: Gujarati, Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi and Odia. Add English and Assamese where available. Do not claim identical support across all endpoints.

## 6. Cost reference (official public rates; ₹, excludes GST)

| Service | Current public reference |
|---|---:|
| Voice Agents Pay-as-you-go | ₹3.50 per connected agent minute, rounded up to 60-second pulses |
| Sarvam Vobiz telephony | ₹0.20 per 30-second pulse; separate from agent minutes |
| Sarvam rented phone number | ₹59 per 30 days per number |
| Saaras Speech-to-Text | ₹0.49/minute Pay-as-you-go |
| Saaras Batch with diarization | ₹0.59/minute Pay-as-you-go |
| Bulbul v4 Flash | ₹2 per 1,000 characters Pay-as-you-go |
| Token Factory `sarvam-105b` | Docs currently list introductory input/output token rates; check pricing page before estimating production spend |

Official rate card: https://docs.sarvam.ai/voice-agents/pricing and https://docs.sarvam.ai/api/getting-started/pricing

Cost controls:
- Cap max vendor attempts per request.
- Cap max call duration (for example 2–3 minutes for initial screening; configurable).
- Do not call candidates outside permitted hours.
- Treat voicemail that answers as a connected/billable call under current pricing FAQ; test carefully.
- Record actual usage per request and show estimated/actual cost to workspace owner.

## 7. Data retention and recordings

Sarvam workspace retention settings include Voice Agents retention overrides; zero retention is not currently supported for Voice Agents. Public signed recording URLs are off by default; if enabled, links expire after 14 days and anyone with the link can listen. Keep public signed URLs off. Fetch recordings server-side with the Analytics API and place the copy in private storage after consent and policy checks.

Official docs: https://docs.sarvam.ai/api/platform/data-retention and https://docs.sarvam.ai/voice-agents/monitor/call-recordings

## 8. Agent tools / API integration

Sarvam Voice Agent should have a limited set of server-side tools:
- `get_call_context` — retrieve only approved request/vendor fields for this exact attempt.
- `save_vendor_answer` — save a fact/claim with source turn, source language and confidence.
- `get_allowed_locality` — return only permitted area/society fields.
- `validate_quote_against_rules` — submit the collected quote breakdown; backend returns `NEEDS_MORE_INFO`, `NOT_MATCH`, `READBACK_ALLOWED` or `USER_REVIEW_REQUIRED` based on deterministic gates.
- `record_vendor_final_confirmation` — save the vendor's affirmative/negative response to the complete read-back, including date/time, locality, scope and charges. This captures evidence; it does not itself make the booking `CONFIRMED`.
- `request_clarification` — record unknown terms or ask the backend which missing field must be clarified.
- `end_call_with_outcome` — submit the structured outcome; backend still evaluates it after the call-ended webhook.

The backend may return `BOOKING_CONFIRMATION_PENDING` only after the call has ended, webhook is processed and all hard conditions pass. If the user has not enabled scoped auto-book for this request, return `USER_APPROVAL_REQUIRED`. The agent must not tell the vendor “the booking is finally confirmed” merely because the vendor answered yes; it can say it has recorded their confirmation and the customer will receive the final status after validation.

Do not expose unrestricted database or search access to the voice agent. Use server-side API tools with scoped request token and minimal fields. All tool calls are audited and correlated to the current `request_id`, `candidate_id` and internal `call_attempt_id`.

## 9. When to use LiveKit/Pipecat instead

Only choose a custom LiveKit/Pipecat voice pipeline if the project specifically needs control over audio transport, custom ASR/LLM/TTS composition, non-telephony real-time sessions or a provider-independent stack. For the current hackathon service-calling requirement, Sarvam Voice Agents + Instant Outbound API reduces integration surface and gives built-in call analytics/recordings.
