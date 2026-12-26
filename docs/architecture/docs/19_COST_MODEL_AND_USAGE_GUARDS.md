# Cost Model, Quotas and Free-User Sustainability

## 1. Cost categories

DailySarvam has both per-user product usage and system-wide operating costs. “Free for user” does not mean free to operate.

| Cost bucket | Trigger | Control |
|---|---|---|
| Sarvam Voice Agents | Each vendor-call minute | Per-request call-duration limit, vendor-attempt limit, daily workspace cap |
| Telephony carrier | Outbound call duration/pulses and number rental | Provider rate limit, call window, no parallel calls, budget alerts |
| Saaras transcription | Post-call audio transcription / batch jobs | Transcribe only calls that require evidence; deduplicate by interaction ID |
| Bulbul TTS | Final audio summary | Generate one summary per completed request; chunk long text only when needed |
| 105B / Token Factory | Intake parsing, extraction, report text | Structured prompts, bounded context, cache immutable results |
| Vendor search | Places/API/search usage | Cache source-backed vendor records; search only the required locality/category/radius |
| File storage | WAV, transcripts, DOCX/PDF/MP3, uploads | Retention schedule, lifecycle deletion, compression where appropriate |
| Vercel | Frontend, API, functions, bandwidth | Short webhook handlers; no waiting for calls inside a Function |
| Neon | PostgreSQL compute/storage/connections | Pooling, indexes, query budgets, retention and archive policies |
| Upstash | Redis commands and QStash deliveries | Idempotent jobs; avoid polling loops and duplicate sends |
| Auth/monitoring | Users, logs, traces, alerting | PII redaction and retention caps |

## 2. Voice Agents pricing snapshot

At the time this pack was prepared (26 December 2026), Sarvam's public Voice Agents page listed Pay-as-you-go at **₹3.50 per minute**, with tiered plan rates also listed. Minutes are billed in minute pulses; telephony and number rental are separate. Verify the live pricing page and the selected telephony provider quote immediately before launch because rates and plan conditions can change.

Official pricing: https://docs.sarvam.ai/voice-agents/pricing

## 3. Cost formula

Let:
- `N` = vendors attempted per request
- `M_i` = billed minutes for call attempt `i`, rounded according to provider billing pulses
- `R_voice` = selected Voice Agents price per minute
- `C_tel_i` = telephony price for attempt `i`
- `C_stt` = transcription charges for retained call audio
- `C_tts` = final summary TTS charge
- `C_llm` = request parsing/reporting model charge
- `C_search` = vendor discovery charges
- `C_storage` = retained recording/report/document storage cost

Then:

`Estimated request cost = Σ(M_i × R_voice) + Σ(C_tel_i) + C_stt + C_tts + C_llm + C_search + C_storage`

Do not assume a Voice Agent call incurs a second separate Saaras/Bulbul/LLM charge for the same built-in live conversation; the Voice Agent runtime bundles its live speech/LLM/TTS components. Separate calls to those APIs for post-call original transcript or final summary can create additional usage.

## 4. Hard usage controls

Initial proposed settings (adjust only through user-visible settings):
- Maximum 5 vendor attempts per service request by default.
- Maximum 3 minutes per vendor call by default; permit a higher limit only with explicit user configuration.
- One concurrent outbound vendor call per workspace by default; this is stricter than the per-request limit.
- No automatic redial by default.
- One final Bulbul summary per completed request.
- No automatic repeated transcription/report generation when the source artifact checksum and pipeline version are unchanged.
- Stop discovery/calling when the user request is cancelled, matched, exhausted, or reaches a cost cap.

## 5. Free / NGO / community tier strategy

The user wants community-friendly or free access, including NGO use where feasible. The sustainable design should separate:
- **Free base app:** task/commitment capture, manual expense records, limited reminders, local workspace basics.
- **Sponsored/pooled AI allowance:** a limited amount of Sarvam voice and transcription minutes funded by hackathon credits, grants, donors, NGO sponsors or company sponsorship.
- **Bring-your-own-key / organisation plan:** optional for organisations that need high usage or private deployments.
- **Fair-use cap:** clear monthly call-minute, call-attempt and storage quotas; no surprise charges.

Do not promise unlimited free outbound phone calls. It is not supported by the provider's public pricing model.

## 6. Cost dashboard metrics

Track at minimum:
- Voice minutes and telephony charges per request/workspace.
- Search API requests and results per request.
- Transcription/TTS/model usage per request.
- Storage bytes and retention age.
- Cost per successful booking and per exhausted search.
- Provider failure rate, no-answer rate, average call length and conversion rate.
- User-visible monthly quota consumption.
