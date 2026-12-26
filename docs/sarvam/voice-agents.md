# Sarvam Voice Agents (formerly Samvaad / Conversations) — research note

Date: 2026-12-26. Prepared for DailySarvam. Facts are taken from Sarvam's public documentation on this date; anything the docs do not state is marked **unverified**.

## 1. What it is

Sarvam Voice Agents is Sarvam's platform for building, testing and deploying AI calling agents on your own phone numbers, speaking 11 Indian languages plus English (docs.sarvam.ai/voice-agents/overview). The product was formerly called Conversations (internally "Samvaad"); it was renamed Voice Agents on 18 August 2026 (docs.sarvam.ai/changelog/2026/8/18).

On every turn the agent listens with Sarvam speech-to-text (Saaras v4), reasons with an LLM (`sarvam-105b-conversations` plus open-weight models) and speaks with Sarvam text-to-speech (Bulbul v3/v4); every model in the stack is self-hosted by Sarvam (docs.sarvam.ai/voice-agents/build/models). One workspace covers build, test, manage, deploy, campaigns, call logs and analytics (docs.sarvam.ai/voice-agents/introduction). Channels: telephony (inbound and outbound), web widget, API/SDK, WhatsApp (on request). The run-time handles barge-in, mid-call language switching, voicemail detection, hold and long silences; simulated test calls run against scripted scenarios (docs.sarvam.ai/voice-agents/why-voice-agents).

## 2. What is needed to use it

- A Sarvam workspace: agents, versions and settings are workspace-scoped, and API calls need an `X-API-Key` header plus paths carrying `org_id` and `workspace_id` (docs.sarvam.ai/api-reference/conversations).
- A configured and committed agent — required before a campaign can be scheduled (docs.sarvam.ai/voice-agents/deploy/campaigns).
- A telephony connection and phone number: bring your own provider (Exotel, Twilio, Smartflo, Pulse, Intalk, Vobiz, Plivo, or Custom SIP) or rent a number from Sarvam (docs.sarvam.ai/voice-agents/deploy/telephony/bring-your-own). Whether a connection needs an explicit *approval* step by Sarvam before it can place calls: **unverified** — not stated in the pages read.
- For outbound: a contact list (CSV, one contact per row) and a campaign with a schedule (start/end timestamps, allowed days, daily calling window), a dialing rate (`attempts_per_second`, default 2), retries (max retries 0–20, default 3; interval default 30 min; retry on busy / no-answer / failed / short-duration / provider error / internal error), concurrency limits, and an optional webhook URL (docs.sarvam.ai/voice-agents/deploy/campaigns/create-campaign).
- Concurrency limits apply organisation-wide across campaigns, instant outbound and inbound calls: pay-as-you-go 4 concurrent calls / 20 calls started per minute, Pro 10/50, Growth 30/150, Business 200/800, Enterprise custom. A separate default limit of 10 concurrent agent campaigns (Active or Scheduled) applies and is not raised by upgrading the plan (docs.sarvam.ai/voice-agents/pricing).

## 3. Pricing note

Billed per minute of conversation, end to end — the rate covers the platform and the ASR/LLM/TTS models, with no separate model or token charge; prices in INR, excluding GST (docs.sarvam.ai/voice-agents/pricing). Rates: pay-as-you-go ₹3.50/min, Pro ₹3.25, Growth ₹3.15, Business ₹3.00, Enterprise custom — i.e. from ₹3.50 per minute on lower plans down to ₹3.00 per minute at the top.

A minute is one 60-second pulse and each call rounds up to whole pulses. Telephony is metered separately in 30-second pulses: Sarvam telephony (Vobiz) ₹0.20, forwarding to a PSTN number ₹0.40, forwarding to SIP ₹0.35; phone number rental ₹59 per number per 30 days; simulated test run ₹2 per run. Bring-your-own telephony carries no Sarvam charge (your provider bills you). Only connected calls are charged; busy, no-answer and failed calls cost nothing, but a call answered by voicemail is billed (docs.sarvam.ai/voice-agents/pricing).

## 4. API surface (documented)

- Instant outbound call: `POST https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds` with `app_config` (`app_id`, `app_version`, `connection_config` = `connection_id` + `agent_phone_number`), `user_config` (`user_phone_number`) and optional `webhook_config`. Response: `{"attempt_id": "..."}` (docs.sarvam.ai/api-reference/instant-outbound/create).
- Post-attempt webhook: Sarvam POSTs after each attempt ends, whether or not it connected, carrying `attempt_id` (matching the create response), `status` (`connected`/`no_answer`/`busy`/`failed`), `duration`, `interaction_id`, `failure_reason`, `final_agent_variables`, `interaction_transcript` and the echoed `webhook_config` (docs.sarvam.ai/api-reference/instant-outbound/webhook-payload).
- Campaign webhook payload is richer: adds `campaign_id`, `cohort_id`, `completion_status`, `connectivity_status`, `next_action_status`, `retry_attempt`, `output_agent_variables`; deliveries are HMAC-signed (`Sarvam-Signature`, `Sarvam-Timestamp`) when a stored webhook config is used (docs.sarvam.ai/voice-agents/api/campaigns/webhooks/webhook-payload).
- Also documented: create campaign, list and retry webhook deliveries (up to 200 attempt IDs per request), analytics attempts, boards, test suites (docs.sarvam.ai/api-reference/conversations).
- A webhook event literally named "call-ended": **unverified** — the docs describe a POST sent after each attempt completes but do not name the event.

## 5. Where DailySarvam would use it

DailySarvam's service engine (`js/service-engine.js`, migration `0002_service_engine.sql`) currently simulates vendor calls via `simulateCall` because no telephony is approved. The fit is sequential vendor calling: (1) keep one active call per workspace — place one instant outbound call to the first vendor candidate and hold the rest of the queue; (2) on the call-ended webhook, evaluate the outcome from `status`, `final_agent_variables` and `interaction_transcript`; (3) move to the next candidate and repeat until a vendor confirms or the list is exhausted.

The documented API supports this shape — `attempt_id` correlates each call, and the post-attempt webhook supplies the evaluation hook. The one-active-call rule is a DailySarvam design choice, not a platform limit (the documented minimum is 4 concurrent calls on pay-as-you-go).

**Current status: BLOCKED** — no Sarvam workspace and no approved telephony connection / phone number, so the engine stays on `simulateCall`. Nothing here was tested against a live account; the API shapes above are read from documentation only.

## 6. Sources (all accessed 2026-12-26)

- https://docs.sarvam.ai/voice-agents/overview · https://docs.sarvam.ai/voice-agents/introduction
- https://docs.sarvam.ai/voice-agents/why-voice-agents · https://docs.sarvam.ai/voice-agents/build/models
- https://docs.sarvam.ai/voice-agents/pricing
- https://docs.sarvam.ai/voice-agents/deploy/campaigns · https://docs.sarvam.ai/voice-agents/deploy/campaigns/create-campaign
- https://docs.sarvam.ai/voice-agents/deploy/telephony/bring-your-own
- https://docs.sarvam.ai/api-reference/conversations · https://docs.sarvam.ai/api-reference/instant-outbound/create
- https://docs.sarvam.ai/api-reference/instant-outbound/webhook-payload · https://docs.sarvam.ai/voice-agents/api/campaigns/webhooks/webhook-payload
- https://docs.sarvam.ai/changelog/2026/8/18
