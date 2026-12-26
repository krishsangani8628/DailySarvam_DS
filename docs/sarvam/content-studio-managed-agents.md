# Sarvam Content Studio, Managed Agents and Indus Cowork — research note

Date: 2026-12-26. Method: read the public pages at docs.sarvam.ai and sarvam.ai on 2026-12-26.
Anything not found there is marked **unverified**.

## 1. What each is

- **Content Studio** — Sarvam's web studio for producing audio and video in Indian languages: dub, generate voiceover, clone a voice, transcribe. Each studio tool has a matching API.
- **Managed Agents** — hosted AI agents that run on Sarvam: you write the instructions and pick the tools; Sarvam calls the model, runs built-in tools, stores sessions and streams replies. You do not write an agent loop or run a server.
- **Indus Cowork** — Sarvam's agentic workspace for teams: ad-hoc chat plus reusable "agents" built in plain English with connectors, skills, knowledge bases and schedules.

## 2. Content Studio

- Documented tools: Dubbing, Text to speech, Voice library, Instant voice cloning, Speech to text — each with a matching API (Dubbing API, Text to speech API, Voices, Instant voice cloning API, Speech to text API).
- **Dub video/audio**: localises video or audio into 12 Indian languages keeping each speaker's voice; 38 source languages or auto-detect; one job covers all target languages; exports dubbed video, audio with or without background, and SRT/VTT subtitles. Upload limits by plan (Starter 2 GB/1 hr, Pro 3 GB/1 hr, Enterprise 4 GB/4 hr). Voice cloning on by default; 15 preset voices as an alternative.
- **Clone voices**: Instant Voice Cloning (beta) works from a ~10-second in-browser recording (not a file upload), covers 12 Indian languages, requires an explicit consent checkbox. Cloned-voice output may be used commercially when generated on your account with credits consumed.
- **Generate speech**: text to speech turns a script into narration, voiceover or IVR prompt; the Voice library persona is the same one used by text to speech and Dubbing.
- **Video/audio generation**: no generative *video creation* is documented — Content Studio outputs dubbed video, audio and subtitles from an existing source, or speech from text. Any text-to-video or music-generation claim is **unverified**.
- API access: documented (Dubbing API with async job + polling, text to speech, speech to text, voice cloning), auth via `api-subscription-key`.

## 3. Managed Agents

Documented at docs.sarvam.ai/managed-agents:
- Agent definition with instructions, model and limits; versions and deploy (a new agent is a draft until a version is saved and deployed).
- Sessions and turns; one turn at a time per session; turn statuses `in_progress`, `requires_action`, `completed`, `failed`, `stopped`.
- **Long-running / background**: you can send a message and poll instead of streaming, so nothing has to stay connected (documented for background jobs and serverless); a running turn can be steered via a message queue (`delivery: now|queue`); the lead agent can delegate to **background sub-agents** (`delegate_task`, `background: true` by default) whose results arrive later as new turns; running sub-agents can be listed, sent a note or stopped.
- **Schedules**: cron pattern, timezone, message, `enabled`/`paused`, overlap policy `skip|buffer_one|allow`, `max_runtime_sec` 10–3600, delivery to a new web session, Slack, Teams or WhatsApp; triggers from GitHub, Slack or your own system; webhooks when a turn ends.
- Also documented: structured outputs, function tools, MCP connectors and custom APIs, knowledge bases and skills, tool policy and approvals, files and artifacts, end users.
- Ways to use: REST API, Python SDK (`sarvam-managed-agents`), TypeScript SDK (`@sarvam/managed-agents`), CLI (`@sarvam/cli`), plus an OpenAI-shaped compat client. Auth is a Sarvam API key as `Authorization: Bearer` with `X-Panja-Origin: managed_agents`; the docs say it does not accept the `api-subscription-key` header other Sarvam APIs use.
- SDK packages were published mid-December 2026 (v0.2.0 on 2026-12-23) — the developer surface is very new.
- **Unverified**: pricing, rate limits, free tier, SLA, and whether it is GA or preview — not stated on the pages read. A public interview quote says the managed agents product was live with enterprises and "being launched for all next month"; that is a quote, not a docs statement.

## 4. Indus Cowork

- An agentic workspace: chat for one-off tasks, agents for recurring work; Agent Builder drafts the system prompt from plain English; sub-agents; connectors (Gmail, Slack, GitHub, Notion, 100+ others); skills (incl. a skill-creator); knowledge bases; scheduled tasks; runs in Slack or Indus Chat; results return for approval.
- Its docs at docs.sarvam.ai/cowork are **product/user documentation only** — the index lists Overview, Quickstart, Chat, Create custom agents, Connectors, Skills, Knowledge Bases, Scheduled Tasks, Use cases. No API reference page, no endpoint list, no SDK; the workspace is described as "No code required".
- **Public developer API: not documented.** The site-wide API reference index has no Cowork section and the Cowork docs index has no API pages. Do not assume one exists.
- Plans (sarvam.ai/indus-cowork/plans): Free, Essential ₹500, Professional ₹2,500, Builder ₹5,000 per user/month (excl. GST), Sovereign custom; "Managed agent creation" appears at Builder tier.
- **Conflicting availability**: the indus-cowork page FAQ says "Indus Cowork is not generally available yet" (access via sales), while indus.sarvam.ai/llms.txt calls CoWork "currently free". Treat availability as **unverified / limited**.

## 5. Where DailySarvam could use them — and current status

DailySarvam is a voice-first everyday-life app; lessons live in `learn-content/lessons.json` (8 roleplays, gu/hi/en text). It has no Content Studio or Managed Agents code.

| Use | Product | Status |
| --- | --- | --- |
| Multilingual audio lessons from lessons.json (gu/hi/en) | Content Studio / Text to speech API | **NOT AVAILABLE** — no generated audio or code in repo; lessons are text-only today |
| Onboarding audio | Content Studio / Text to speech API | **NOT AVAILABLE** — not implemented |
| Roleplay voiceovers (one consistent voice per role) | Voice library + Text to speech, or Dubbing if a source recording exists | **NOT AVAILABLE** — not implemented |
| Batch regeneration of lesson audio when text changes | Managed Agents (schedule + a TTS function tool) | **BLOCKED** — documented, but no integration, pricing unverified, SDK days old |
| Anything needing Cowork agents | Indus Cowork | **BLOCKED** — no public developer API documented; availability unverified |

For a future build: the Text to speech and Dubbing APIs are the only documented, code-callable route to lesson audio today; the Content Studio UI is a separate non-code path. Voice cloning needs consent for any recorded voice, so avoid cloned voices for lesson narration unless a real consenting speaker exists.

## 6. Sources (accessed 2026-12-26)

docs.sarvam.ai: `/creative/studio-overview`, `/creative-dubbing-create`, `/creative-voice-cloning.md`, `/creative/api/dubbing/overview`,
`/managed-agents/overview`, `/managed-agents/features/sub-agents`, `/managed-agents/features/send-messages`, `/managed-agents/features/schedules`,
`/managed-agents/quickstart.md`, `/cowork/llms.txt`, `/cowork/overview`, `/llms.txt`.
sarvam.ai: `/indus-cowork`, `/indus-cowork/plans`. Also `https://indus.sarvam.ai/llms.txt`.
