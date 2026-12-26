# Sarvam — complete integration audit

Checked against the official docs on **2026-12-26** (docs.sarvam.ai: Models page, Embeddings API,
Document AI overview, llms.txt, Voice Agents llms.txt).

Status labels: **IMPLEMENTED** = code path exists and is unit-tested · **PARTIAL** = adapter/helper
exists, UI or live run missing · **BLOCKED** = needs an account, credential or paid entitlement ·
**NOT STARTED** = no code yet.

Live API calls were **not** verified in this sandbox (no `SARVAM_API_KEY` here). Every call goes
through `api/sarvam-proxy.js` (Supabase JWT → 50 calls/user/day quota → size limit → masked error).

| # | Sarvam product | Model ID | Endpoint | Where in DailySarvam | Status |
|---|---|---|---|---|---|
| 1 | Saaras — speech to text (REST) | `saaras:v4` | `POST /speech-to-text` | `api/sarvam-proxy.js` action `stt` · `js/voice.js:transcribeBlob` | IMPLEMENTED |
| 2 | Sarvam 105B — chat / reasoning | `sarvam-105b` | `POST /v1/chat/completions` | actions `extract`, `draft` | IMPLEMENTED |
| 3 | Sarvam 105B Conversations | `sarvam-105b-conversations` | `POST /v1/chat/completions` | action `feedback` (Learn roleplay coach) | IMPLEMENTED |
| 4 | Bulbul — text to speech | `bulbul:v3` | `POST /text-to-speech` | action `tts` · `js/voice.js:speak` (device `speechSynthesis` fallback) | IMPLEMENTED |
| 5 | Mayura — translate (conversational) | `mayura:v1` | `POST /translate` | action `translate` (default) | IMPLEMENTED |
| 6 | Sarvam Translate — formal, 22 languages | `sarvam-translate:v1` | `POST /translate` | action `translate` with `formal: true` | IMPLEMENTED (adapter) |
| 7 | Embeddings (EmbeddingGemma 2) | `embeddinggemma-2` | `POST /v2/embeddings` | action `embed` · `js/sarvam.js:embed` · `js/memory.js:cosineSimilarity/rankByEmbedding` | PARTIAL (helper ready, memory screen still keyword-ranked) |
| 8 | Document AI — Parse / Extract | `sarvam-vision-v1` | `POST /doc-ai/v1/job/parse` · `/extract` | — | NOT STARTED (₹0.50–₹1 per page, needs key + job polling) |
| 9 | Document AI — Split / Classify / Translate | (no model param) | `/doc-ai/v1/...` | — | NOT STARTED |
| 10 | Sarvam Prism — Decisions | `sarvam-prism` | `POST /v2/systemone` | — | NOT STARTED |
| 11 | Dictate | `dictate-v1-2026-11-05` | `/v2/dictate` clip / jobs / live WS | — | NOT STARTED |
| 12 | Realtime speech to text | Saaras realtime (WebSocket) | — | — | NOT STARTED |
| 13 | Batch speech to text | `saaras:v4` batch | — | — | NOT STARTED |
| 14 | Voice Agents (Samvaad) — real vendor calls | platform | platform.sarvam.ai | demo call simulator `js/service-engine.js:simulateCall` | BLOCKED — needs workspace + telephony, ₹3–3.50/min |
| 15 | Content Studio — dubbing / voice / video | — | creative API | — | BLOCKED — no access |
| 16 | Voice cloning | — | — | — | BLOCKED — needs consent + access |
| 17 | Dubbing | — | — | — | BLOCKED — no access |
| 18 | Managed Agents / Indus Cowork | — | — | — | BLOCKED — no official API access here |
| 19 | Token Factory open-weight models (GLM, Gemma, DeepSeek, Kimi, Qwen, Clef) | e.g. `glm5.3`, `gemma4` | `POST /v2/chat/completions` | — | NOT STARTED |
| 20 | `GET /v2/models` (model list) | — | `GET https://api.sarvam.ai/v2/models` | — | NOT STARTED |

## What is used where (feature → product)

| DailySarvam feature | Sarvam product | Flow |
|---|---|---|
| Voice intake on every page | Saaras `saaras:v4` | record → `stt` → text → confirmation sheet → save |
| One sentence → many commitments | Sarvam 105B | `extract` → strict JSON → validated → confirmation sheet |
| Learn roleplay feedback | 105B Conversations | transcript → `feedback` → feedback + score → `learning_sessions` |
| Payment follow-up message | Sarvam 105B | `draft` → message → copy / WhatsApp |
| Spoken answers | Bulbul | `tts` → audio; fallback `speechSynthesis` |
| Language switch (11 languages) | static i18n JSON | `i18n/*.json`, voice codes in `js/config.js` |
| Memory retrieval | keyword rank (now) + EmbeddingGemma 2 (adapter ready) | `js/memory.js` |

## Language codes (checked)

- Speech + TTS BCP-47 codes: `gu-IN, hi-IN, bn-IN, ta-IN, te-IN, mr-IN, kn-IN, ml-IN, pa-IN, od-IN, en-IN`
  (Odia is `od-IN` in the Sarvam API — `js/config.js` maps `or → od-IN`).
- Mayura (`mayura:v1`) covers the 11 languages used by the UI; `sarvam-translate:v1` covers 22 Indian languages (formal only).

## Next (in order)

1. Wire `embed` into the memory screen (semantic ranking with keyword fallback).
2. Document AI Extract for receipts → expense (needs key + page budget).
3. Dictate for long voice notes; Prism for routing/scoring; `/v2/models` check at HEAL time.
4. Voice Agents when a workspace + telephony number are approved (MANUAL ACTION).
