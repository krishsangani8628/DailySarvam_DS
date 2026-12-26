# Sarvam language-support matrix — DailySarvam's 11 languages

Date: 2026-12-26 · Scope: the 11 DailySarvam languages only · ✓ = documented support · — = not supported · unverified = Sarvam does not publish coverage

| Language | Code | saaras:v4 | bulbul:v3 | sarvam-105b | mayura:v1 | sarvam-translate:v1 | embeddinggemma-2 | sarvam-vision-v1 | dictate |
|---|---|---|---|---|---|---|---|---|---|
| Gujarati | gu-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Hindi | hi-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Bengali | bn-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Tamil | ta-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Telugu | te-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Marathi | mr-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Kannada | kn-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Malayalam | ml-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Punjabi | pa-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |
| Odia | od-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ (code is or-IN) |
| English (India) | en-IN | ✓ | ✓ | ✓ | ✓ | ✓ | unverified | ✓ | ✓ |

## Where a language is NOT supported

- No cell in this matrix is a hard "—": all 8 models document coverage of the 11 DailySarvam languages. The gaps are in the 12 remaining scheduled languages.
- bulbul:v3 (TTS) covers 11 languages only (10 Indian + English) — no Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili or Dogri.
- mayura:v1 (conversational translation) covers the same 11 only; for the other 12 use sarvam-translate:v1.
- sarvam-translate:v1 covers 23 (22 Indian + English), formal mode only — no colloquial/code-mixed modes, no transliteration.
- sarvam-105b / sarvam-105b-conversations cover 11 (10 Indian + English) and take no language_code: write the prompt in the language you want back.
- saaras:v4 (STT) 23, sarvam-vision-v1 (Document AI) 23, dictate 23 — all supersets of the 11.
- dictate: `auto` detects exactly the 11 DailySarvam languages; the other 12 need an explicit code and are "not fully evaluated yet".
- embeddinggemma-2: language coverage is not published ("test with your languages") — every cell is unverified; it takes no language code.
- Odia code differs by API: od-IN for STT (REST/Batch/legacy WS), TTS, text translation and Document AI; or-IN for realtime STT and Dictate. The wrong one is rejected.
- DailySarvam's own `or` locale maps to `od-IN` on 7 of the 8 models and `or-IN` on dictate.

## Sources (all docs.sarvam.ai, retrieved 2026-12-26)

- https://docs.sarvam.ai/api/getting-started/supported-languages
- https://docs.sarvam.ai/api/getting-started/models
- https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras
- https://docs.sarvam.ai/api/api-guides-tutorials/models/bulbul
- https://docs.sarvam.ai/api/api-guides-tutorials/models/mayura
- https://docs.sarvam.ai/api/api-guides-tutorials/models/sarvam-translate
- https://docs.sarvam.ai/api/api-guides-tutorials/models/sarvam-vision
- https://docs.sarvam.ai/api/token-factory/models/sarvam-105b
- https://docs.sarvam.ai/api/token-factory/models/embeddinggemma-2
- https://docs.sarvam.ai/api/api-guides-tutorials/dictate/how-to/audio-and-languages
