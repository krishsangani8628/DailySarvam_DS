# Sarvam Connections

All Sarvam integrations live under `backend/app/integrations/sarvam/`:
- `client.py`: centralized base URLs (`https://api.sarvam.ai`, `https://apps.sarvam.ai/api`), `api-subscription-key` vs `X-API-Key` headers, read-only exponential backoff retry.
- `voice_agents.py` & `outbound_calls.py` & `webhooks.py` & `analytics.py`: Samvaad browser session config, Instant Outbound API, webhook signature & dedupe (`en_text` strictly labeled as English translation).
- `chat.py` (`sarvam-105b`, `sarvam-105b-conversations`), `speech.py` (`saaras:v4`), `tts.py` (`bulbul:v4-flash`), `translate.py` (`mayura:v1`, `sarvam-translate:v1` + `VERIFIED_LANGUAGE_MATRIX`), `dictate.py`, `document_ai.py`, `embeddings.py` (`embeddinggemma-2`), `prism.py`, `creative.py`, `managed_agents.py`.

