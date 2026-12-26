# Sarvam 105B, 105B Conversations and Token Factory

Research note, 2026-12-26. Sources: docs.sarvam.ai (URLs at end). Facts not stated there are marked **unverified**.

## What they are
- **Sarvam 105B** (`sarvam-105b`) — flagship chat LLM: 105B+ parameter Mixture-of-Experts trained from scratch, Multi-head Latent Attention, 12T pre-training tokens, 128 sparse experts, 10 most-spoken Indian languages + English (native script, romanized, code-mixed), Apache 2.0. Reasoning on by default (`low`).
- **Sarvam 105B Conversations** (`sarvam-105b-conversations`) — post-trained conversational variant of the same weights, for voice agents, chatbots and multi-turn dialogue; reasoning always off (a `reasoning_effort` value is accepted but ignored). Both IDs now run the `Sarvam-105B-1711` weights, no API change.
- **Token Factory** — how you call Sarvam 105B, Sarvam Prism and the open-weight models running on Sarvam infrastructure, on the same API key, credits and OpenAI-compatible `/v2` endpoints.
- **Open-weight models** (serverless unless noted): `glm5.3`, `glm5.3-flash`, `gemma4`, `deepseekv4.1-flash-1017`, `deepseekv4.1-flash-1214`, `qwen38-27b`, `clef`, `embeddinggemma-2`; Provisioned Throughput, enabled per organisation: `deepseekv4-pro`, `kimi-k3.1-pro`. `clef` is a Decisions model (`/v2/systemone`, calibrated probabilities, not generated text) and `embeddinggemma-2` an Embeddings model (`/v2/embeddings`) — neither is a chat-completions model.

## Model IDs

| Model ID | Context | Reasoning |
| --- | --- | --- |
| `sarvam-105b` | 128K | hybrid, on by default (`low`) |
| `sarvam-105b-conversations` | 32K | always off |
| `glm5.3` / `glm5.3-flash` | 1M (1,048,576) | `low`/`high`/`max` |
| `gemma4` | 256K (262,144), text+image | off by default |
| `deepseekv4.1-flash-1017` / `deepseekv4.1-flash-1214` | 1M, text+image | `low`/`high`(default)/`max`, can be off |
| `deepseekv4-pro` (provisioned) | 1M, text | `low`/`high`(default)/`max` |
| `kimi-k3.1-pro` (provisioned) | 1M, text+image+video | `low`/`high`/`max`, always on |
| `qwen38-27b` | 256K (262,144), text+image | thinks by default; `none` turns off |
| `clef` (Decisions) | 64K (65,536) per request | no |
| `embeddinggemma-2` (Embeddings) | 8K per input | no |

Also documented: `deepseekv4.1-flash-1017-interactive` (high-throughput variant of 1017). IDs are case-sensitive; unknown ids return `404`.

## Endpoints
- `POST /v1/chat/completions` — **legacy**. Serves `sarvam-105b` and `sarvam-105b-conversations` only, no open-weight models; docs say use V2 for all new integrations.
- `POST /v2/chat/completions` — OpenAI-compatible chat completions for both Sarvam models and the open-weight chat models; streaming via `stream: true` (SSE ending in `[DONE]`).
- `POST /v2/responses` — OpenAI Responses format. Stateless: send the full conversation in `input` every call; `store: true` returns `400`; `GET /v2/responses/{id}` is always `404`.
- `GET /v2/models` — lists served model IDs (`data[].id`, `created`, `owned_by`, `access`: `standard` = serverless, `provisioned` = Provisioned Throughput). The models pages say this lookup needs no API key, while the API reference lists both auth headers as required — **unverified** which holds.

## Parameters (Chat Completions)
- `messages` (required) — non-empty list; roles `system`, `developer`, `user`, `assistant`, `tool`; content is a string or parts (`text`, `image_url`; images must be inline `data:image/...;base64,...`, remote URLs rejected).
- `model` (required) — one of the IDs above.
- `temperature` — 0–2. Default: `sarvam-105b` 1.0 with reasoning on, 0.6 with reasoning off; `sarvam-105b-conversations` 0.6 on chat completions, 0.5 on `/v2/responses`.
- `max_tokens` — plan-capped: Starter 4096 / Pro 16384 / Business 128000. Legacy `/v1` defaults it to 2048; on `/v2` omitting it lets generation run to the context limit, so set it explicitly. Reasoning tokens count toward it and are billed as output.
- `reasoning_effort` — `low`/`high`/`max`, off via `None`; accepted but ignored on `sarvam-105b-conversations`. On `/v2/responses` it is the object field `reasoning.effort`, and `glm5.3`/`glm5.3-flash` reject the literal string `max` with `400`; the Responses budget field is `max_output_tokens`, no default cap.
- Also documented: `top_p` 0–1, `n` (only `1`; higher returns `400`), `frequency_penalty`/`presence_penalty` -2 to 2, `stop` (up to 4 sequences), `stream`.

## Auth headers
- `api-subscription-key: <key>` — required on every Sarvam API.
- `Authorization: Bearer <key>` — additionally accepted for OpenAI-compatible tooling. Both headers are listed on `/v2/chat/completions` and `/v2/models`; whether `/v1/chat/completions` accepts the Bearer form is **unverified**.

## How DailySarvam uses them today
From the project context supplied with this task (**not re-verified** — the repo was not available in this sandbox):
- `api/sarvam-proxy.js` calls `POST https://api.sarvam.ai/v1/chat/completions` — the legacy endpoint.
- `sarvam-105b` → "extract" (strict JSON) and "draft" (payment follow-up message); `sarvam-105b-conversations` → "learn" feedback.
- Auth: not stated in the supplied context; presumably `api-subscription-key` — **unverified**.

## What is missing
- No Token Factory / open-weight models wired in: `glm5.3`, `gemma4`, `deepseekv4.1-flash-1017`, `kimi-k3.1-pro`, `qwen38-27b`, `clef` are all unused. (`clef` would need the Decisions API `/v2/systemone`, not chat completions.)
- No `GET /v2/models` check anywhere — model availability is assumed, not discovered.
- Still on `/v1/chat/completions`, which cannot reach open-weight models; docs recommend `/v2` for new integrations. Moving to `/v2` means setting `max_tokens` explicitly (no 2048 default) and budgeting for reasoning tokens.
- `/v2/responses` unused. **Unverified:** whether `/v1` and `/v2` behave the same for these IDs, and whether the proxy sets `reasoning_effort` (with reasoning on by default, a small `max_tokens` can be consumed entirely by reasoning).

## Sources (retrieved 2026-12-26)
docs.sarvam.ai: /api/token-factory/models/sarvam-105b · /api/token-factory/models · /api/token-factory/chat-completions · /api/token-factory · /api/token-factory/responses-api · /api/getting-started/models · /api-reference/chat/chat-completions-v2 · /api-reference/chat/chat-completions-v1 · /api-reference/chat/models-v2 · /api-reference/responses/create · /llms.txt
