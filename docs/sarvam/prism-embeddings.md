# Sarvam Prism (Decisions API), Embeddings API (EmbeddingGemma 2), classification/routing

Date: 2026-12-26 · Context: DailySarvam (voice-first everyday-life app)

## 1. What they are

- **Sarvam Prism (`sarvam-prism`)** — a decision model on the **Decisions API**. You send a `state` (the input) plus a map of `questions`; each question is one of three types and every answer returns a typed value with a probability for every option. No text is generated, so nothing to parse. Built on Sarvam 105B; text/JSON input only (no images); English, 10 Indian languages and Hinglish. Best for routing, triage, moderation, scoring, judging agent runs.
- **Clef (`clef`)** — a 27B open-weight decision model on the same API, same question types; unlike Prism it also reads base64 images and takes up to 65,536 tokens per request. Same request returns the same probabilities.
- **EmbeddingGemma 2 (`embeddinggemma-2`)** — an open-weight (Google) embedding model. Turns text into 768-dimension, unit-length vectors, so the dot product of two vectors is their cosine similarity. Text only. Serverless: any Sarvam API key can call it. OpenAI-compatible.
- **Classification/routing options** — Sarvam's own docs point routing, labels and scores at the **Decisions API**, not embeddings (the Embeddings guide lists "Labels, routing or scores" as "Use the Decisions API instead"). The embedding model does expose a `task: classification | query: ` prefix for a vector-similarity classifier.

## 2. Model IDs

| Model ID | API | Endpoint | Notes |
| --- | --- | --- | --- |
| `sarvam-prism` | Decisions | `POST /v2/systemone` | 32,768 tokens/question; 2–255 `choice` options; 2–10 `score` levels; ≤60 s/request; ₹4 per 1M input tokens, ₹0 output |
| `clef` | Decisions | `POST /v2/systemone` | 65,536 tokens/request; 1–255 options; 1–10 levels; accepts images; ₹20 per 1M input tokens |
| `embeddinggemma-2` | Embeddings | `POST /v2/embeddings` | 768 dims; 8,192 tokens per input string |

## 3. Endpoints

### POST /v2/systemone (Decisions API)
- Body: `model` (required; missing → 400, unknown → 404), `state` (string, object or array, rendered as compact JSON; never truncated), `questions` (map of question ID → question, ≥1; no cap on count). Each question accepts only `type`, `instructions`, `criteria`; any other key (incl. misspelling `instruction`) → 422. Generation fields (`temperature`, `max_tokens`, `stream`) → 422.
- Question types and answer fields: `noul` — yes/no, answer `noul` = probability 0–1 that the answer is yes; `choice` — pick one label, `criteria` = object of option ID → description, answer `choice` (top option ID), `confidence`, `probabilities`; `score` — ordered scale, `criteria` = list of levels lowest first, answer `score` (expected level, `Σ index × probability`, a float), `confidence`, `legend`, `probabilities`.
- `probabilities` sum to 1 per question. They can vary slightly between identical requests; the top answer is stable. `output_tokens` is always 0.

### POST /v2/embeddings (Embeddings API)
- Body: `model` = `embeddinggemma-2`; `input` = string or list of strings (empty list → 400); `encoding_format` = `float` (default) or `base64`. `dimensions` is NOT supported → 400; shorten client-side (keep first N values, rescale to length 1).
- Output: one 768-dim, unit-length vector per input, in input order (`data[i].index`).
- **Input prefixes (required — the API does not add them, quality drops without them):**
  - documents: `title: none | text: ` (or `title: {title} | text: `)
  - queries: `task: search result | query: `
  - others documented: `task: question answering | query: `, `task: fact checking | query: `, `task: classification | query: `, `task: clustering | query: `, `task: sentence similarity | query: `, `task: code retrieval | query: ` (full list on the model page)
- Max 8,192 tokens per string, checked against an estimate (~1.25 tokens/English word → keep each string under ~6,500 words). One over-limit string fails the whole request → chunk first.
- Price: **₹2 per 1M input tokens**; output not billed. Missing/invalid key → 403 `invalid_api_key_error`; over limit → 429.

## 4. Auth headers
- `api-subscription-key: <YOUR_SARVAM_API_KEY>` — documented header for both APIs; on the Decisions endpoint `Authorization: Bearer <key>` also works. Embeddings: same header, or the key as OpenAI SDK `api_key` with `base_url = https://api.sarvam.ai/v2` (Bearer).
- Both are serverless: any Sarvam API key can call them; both are listed in `GET /v2/models`.

## 5. Where DailySarvam could use them
- **Route an incoming sentence to task / expense / payment** → Decisions `choice` with options `task`, `expense`, `payment` (description per option); read `choice` + `confidence`.
- **Gate a confirmation step** (e.g. "is this a payment instruction?") → `noul`, threshold on the yes probability.
- **Score vendor quotes** → `score` with ordered levels (e.g. 0–4 on price/fit) per quote, or `choice` for a band; compare `score` across quotes.
- **Semantic memory retrieval** → embed each saved memory once with `title: none | text: `, embed the utterance with `task: search result | query: `, rank by dot product. `js/memory.js` already has `cosineSimilarity` and `rankByEmbedding`; the memory screen still ranks by keyword, so this is the missing wiring. (`api/sarvam-proxy.js` already has an `embed` action calling `POST https://api.sarvam.ai/v2/embeddings` with `model: embeddinggemma-2`.)

## 6. Current status (DailySarvam)
- Embed adapter: **done** (`embed` action in `api/sarvam-proxy.js`). Prism / Decisions API: **not started** — no `/v2/systemone` call in the repo yet.
- Whether the `embed` action adds the required prefixes, and whether the proxy sends `api-subscription-key` or `Authorization: Bearer`: **unverified** — check the proxy before relying on retrieval quality.

## 7. Sources
- Decisions: https://docs.sarvam.ai/api/token-factory/decisions-api · https://docs.sarvam.ai/api-reference/decisions/systemone · https://docs.sarvam.ai/api/token-factory/models/sarvam-prism · https://docs.sarvam.ai/api/token-factory/models/clef
- Embeddings: https://docs.sarvam.ai/api/token-factory/embeddings-api · https://docs.sarvam.ai/api/token-factory/models/embeddinggemma-2
- Also: https://docs.sarvam.ai/api/getting-started/models · https://www.sarvam.ai/token-factory/models/sarvam-prism · https://www.sarvam.ai/token-factory/models/embedding-gemma · https://api.sarvam.ai/v2/models (dimensions 768, normalized true, similarity dot_product, task_prefixes.required true)
