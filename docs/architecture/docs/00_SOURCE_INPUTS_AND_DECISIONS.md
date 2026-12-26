# Source Inputs, Evidence and Decisions

## Files received

1. `knowledge_THEME-SPEC.md.md` — theme name, colours, typography, layout, components, dark mode and references were all placeholder values. Accessibility and three breakpoints were present as requirements.
2. `knowledge_PROJECT-BRIEF.md.md` — project name, goal, user groups, features, implementation notes, stack, repository, database, PII and budget were placeholders. The branch policy (`kriya-fixes → PR → main`), `AUTO_MERGE=false`, Gujarati documentation language and five daily schedule times were supplied values.

The two files did not contain the complete project idea or track description. This architecture pack therefore also uses the DailySarvam project details and the service-calling conversation previously established in this chat. It does not claim those details came from the two template files.

## Status conventions

- **Confirmed:** explicitly supplied by user or present as a concrete value in source files.
- **Proposed:** an architecture/design recommendation created to make the system implementable.
- **TBD:** cannot safely be decided without user, organizer, API provider or legal confirmation.

## High-impact decisions proposed in this pack

| Decision | Status | Why |
|---|---|---|
| DailySarvam remains the overall product name | Confirmed | User's established project identity. |
| Open Initiative is the proposed primary track | Confirmed from earlier project direction; eligibility TBD | Product's central problem is fragmented everyday responsibility and commitment continuity. |
| Voice-first multilingual UI | Confirmed | Central product interaction. |
| Vanilla HTML/CSS/JavaScript frontend | Confirmed preference | Preserve user's stated build preference. |
| Vercel + Neon + Upstash | Confirmed preference | Preserve selected deployment stack. |
| Sarvam Voice Agents for live calls | Confirmed technical direction | Purpose-built calling runtime and API. |
| Instant Outbound API for one-vendor-at-a-time calls | Proposed, verified as documented API | Supports a call to one specified number immediately; webhook after attempt. |
| Backend state machine enforces sequential calls | Mandatory architecture decision | LLM instructions alone are not a concurrency control mechanism. |
| No exact address before match | Confirmed privacy requirement | Minimise location disclosure. |
| Full exact address may require final approval | Proposed safety control | The vendor needs a precise visit destination to perform service. |
| Private object storage for recordings/reports | Proposed | Keep PII out of public links and public buckets. |
| Build 48-hour demo slice, not claim production-grade completion | Proposed | Production requires telephony onboarding, compliance, monitoring and field tests. |
| Theme tokens and palette | Proposed | Uploaded theme was blank. |

## External technical facts checked on 26 December 2026

- Sarvam Voice Agents supports outbound calls via campaigns and an Instant Outbound API; the latter starts one specified outbound call and returns an `attempt_id`. A webhook can report call status, interaction ID, final agent variables and transcript. Official docs: https://docs.sarvam.ai/api-reference/instant-outbound/create and https://docs.sarvam.ai/api-reference/instant-outbound/webhook-payload
- Sarvam Analytics provides transcript, WAV recording and trace retrieval. Official docs: https://docs.sarvam.ai/api-reference/analytics/overview
- Sarvam call recordings can be dual-channel WAV (callee on one channel, agent on the other). Public signed recording links are off by default and, when enabled, expire after 14 days. Official docs: https://docs.sarvam.ai/voice-agents/monitor/call-recordings
- Sarvam Voice Agents currently lists ₹3.50/minute Pay-as-you-go, rounded up to 60-second pulses; telephony and number fees are additional. Official docs: https://docs.sarvam.ai/voice-agents/pricing
- Saaras v4 supports word timestamps; Batch API supports diarization and timestamps. Official docs: https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/word-level-timestamps and https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/batch-api
- Vercel Function maximum duration depends on plan; webhooks should be processed quickly and orchestration should be event-driven. Official docs: https://vercel.com/docs/functions/limitations
- Neon recommends pooled connections for serverless/web workloads. Official docs: https://neon.com/docs/connect/connection-pooling
- Upstash QStash Queues provide ordered/FIFO delivery; still use a database lock and wait for Sarvam's call-ended webhook before enqueueing the next candidate. Official docs: https://upstash.com/docs/qstash/features/queues
- TRAI's sender guidance describes principal-entity/telemarketer requirements for bulk commercial communications. A2P and the correct classification for user-requested vendor calls must be validated with the chosen telecom provider and counsel before production. Official guidance: https://www.trai.gov.in/advice-to-senders
- DPDP Act/Rules implementation is phased. Compliance dates and obligations must be rechecked at go-live; official MeitY source: https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa
