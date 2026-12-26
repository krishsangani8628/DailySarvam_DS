# Sarvam Bulbul text-to-speech — research note
Date: 2026-12-26. Facts are from Sarvam's official docs unless marked "unverified".
## 1. What it is
Bulbul is Sarvam AI's text-to-speech model family: text into natural speech in 11 languages
(10 Indian + Indian English), including code-mixed text such as Hindi with English. Transports:
REST `POST /text-to-speech`, HTTP stream `/text-to-speech/stream`, WebSocket `/text-to-speech/ws`;
delivery tunable via `pace`, `pitch`, `loudness`, `temperature`.
## 2. Model IDs
| Model | Voices | Default `speaker` | Notes |
| --- | --- | --- | --- |
| `bulbul:v3` | 37 named speakers | `shubh` | API default when `model` is omitted |
| `bulbul:v4-flash` | 200+ persona voices | `shubh_enhi_ads` | Latest; recommended for new integrations |
Same request format, parameters and limits on both. Speaker IDs are not shared — a v3 name on v4-flash (or vice versa) returns HTTP 400.
## 3. Endpoint
`POST https://api.sarvam.ai/text-to-speech` · header `api-subscription-key: <key>`.
Response JSON: `request_id` plus `audios`, an array of base64-encoded audio strings. Decode `audios[0]`
to get the file (base64 text, not binary); match the extension to the codec.
## 4. Request fields
| Field | Req | Default | Values |
| --- | --- | --- | --- |
| `text` | Yes | — | 1 to 2,500 characters; code-mixed supported |
| `language_code` | Yes | — | BCP-47, one of the 11 codes below |
| `speaker` | No | model-dependent | must be valid for the chosen `model` |
| `model` | No | `bulbul:v3` | `bulbul:v3`, `bulbul:v4-flash` |
| `pace` | No | `1.0` | 0.5–2.0 |
| `pitch` | No | `0.0` | -0.5–0.5 |
| `loudness` | No | `1.0` | 0.1–2.5 |
| `speech_sample_rate` | No | `22050` | 8000, 16000, 22050, 24000, 32000, 44100, 48000 |
| `output_audio_codec` | No | `wav` | wav, mp3, aac, flac, linear16, mulaw, alaw, opus |
Also documented: `temperature` (0.01–1.0, default 0.6), `enable_preprocessing`, `dict_id`.
`opus` returns 400 at the default 22,050 Hz — use 8000/16000/24000/48000. Unknown fields are ignored.
## 5. Speaker names (bulbul:v3)
37 lowercase, case-sensitive names; default `shubh`.
Male: shubh, aditya, rahul, rohan, amit, dev, ratan, varun, manan, sumit, kabir, aayan, ashutosh, advait, anand, tarun, sunny, mani, gokul, vijay, mohit, rehan, soham.
Female: ritu, priya, neha, pooja, simran, kavya, ishita, shreya, roopa, tanya, shruti, suhani, kavitha, rupali.
Docs recommend per language: `en-IN` ratan/ishita; `hi-IN` shubh, ashutosh / priya, suhani; `od-IN` shubh / ritu, pooja.
## 6. Language codes (11)
`hi-IN`, `en-IN`, `bn-IN`, `gu-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `pa-IN`, `ta-IN`, `te-IN`,
`od-IN` (Odia). Odia is `od-IN` as a language code; v4 persona IDs use the tag `or`.
## 7. Limits and price
- 2,500 characters per REST request; 3,500 per HTTP stream; 2,500 per WebSocket message.
- Billed per 1,000 characters, in ₹, excl. GST, same for REST/stream/WebSocket. Pay-as-you-go: Bulbul v3
  ₹3.00, Bulbul v4-flash ₹2.00. Pro/Growth/Business: v3 ₹2.85/₹2.70/₹2.60; v4-flash ₹1.85/₹1.70/₹1.60.
  ₹100 free signup credits. (Read 2026-12-26; re-check before budgeting.)
## 8. How DailySarvam uses it
Per project context (not re-verified in the repo this pass): `api/sarvam-proxy.js` calls the endpoint with
`model: bulbul:v3`, `speaker: shubh` under action `tts`; `js/voice.js` `speak` plays the audio with a
`speechSynthesis` fallback.
## 9. What could improve
- Audio reports: read a daily/weekly summary aloud — same action `tts`, low effort.
- Learning audio: pronunciation clips and listen-again lessons.
- Consider `bulbul:v4-flash` (cheaper, ₹2.00/1K chars, 200+ persona voices); a model change needs a matching `speaker` change.
- Use HTTP streaming if playback latency matters; REST returns only after the full clip.
- Request `mp3` at a mobile-friendly sample rate, expose speaker/language choice, and cache clips.
## Sources
docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api · .../text-to-speech/overview · .../models/bulbul
.../text-to-speech/how-to/change-the-speaker-voice · .../text-to-speech/how-to/set-the-language
.../text-to-speech/bulbul-v3-best-practices · docs.sarvam.ai/api/api-reference/text-to-speech/convert
docs.sarvam.ai/api/getting-started/pricing · www.sarvam.ai/api-pricing  (all https://)
