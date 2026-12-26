# Telephony options for DailySarvam (India) — research note

Date: 2026-12-26 · Scope: replacing `simulateCall` in `js/service-engine.js` with real outbound calls via Sarvam Voice Agents.
Prices are pre-GST unless stated. "Unverified" = no public per-minute rate found on 2026-12-26.

## 1. Options

| Option | What it is | What it needs | Approval time | Cost |
|---|---|---|---|---|
| **Sarvam rented number** (Vobiz, embedded) | Buy a number inside Voice Agents → Deploy → Phone Numbers; no provider account, keys or webhook setup. Billed to the Sarvam wallet. | KYC only: individual = PAN + Aadhaar via DigiLocker; business = company PAN + GSTIN. Entity on the docs must match the account. | Near-instant ("about 2 minutes plus KYC"); a doc can sit pending for a few minutes. Number is provisioned instantly after KYC. | ₹59 per number per 30 days; ₹0.20 per 30-sec pulse on Sarvam telephony; agent minutes billed separately. |
| **Exotel** (bring your own) | Sarvam connects your existing Exotel account; you enter API key, API token, Account SID and set up an App Bazaar voicebot. | Exotel KYC: PAN, business details, authorised-signatory link (varies by entity). Promotional calling needs a 140-series number + DLT. | KYC "about 3 to 5 minutes"; Exotel says allow up to 24 working hours before chasing. | BYO is free on Sarvam's side. Exotel does not publish a per-minute rate — calls are charged against prepaid credits per your bill plan (**unverified**). Entry pack ₹9,999 (₹4,999 rental + 5,000 credits, 5 months, 1 Exophone). |
| **Twilio** (bring your own) | Sarvam connects Account SID + Auth Token + webhook config. | Twilio account, no Indian KYC needed for an international number. **But Twilio blocks outbound calls from any +91 caller ID (DNO block since 1 Aug 2024)** — calls to India must originate from a non-Indian number. | Instant once credentials are added. | $0.0496/min to Indian mobiles, $0.0699/min to local/landline (**USD as published**). Not viable if DailySarvam must show an Indian caller ID. |
| **Plivo** (bring your own) | Sarvam connects Auth ID + Auth Token + voice application. | India data-region organisation only; individual KYC (Aadhaar/DigiLocker, ≤5 numbers, ₹5,000/month cap) or business KYC (GSTIN/CIN/Udyam + authorised signatory + sealed authority letter). | KYC ~15 min to 1 business day; 140-series 5–10 business days. | ₹0.38/min outbound and inbound (30-sec pulse); ₹200/month per domestic number. |
| **Others Sarvam supports** | Vobiz (own account), Smartflo, Pulse, InTalk, Custom SIP trunk. | Same pattern: provider credentials on Sarvam + change the number's call settings on the provider. | Provider-dependent. | Not researched here. |

## 2. What DailySarvam needs to switch from the simulator to real calls

- **Env vars:** `SARVAM_API_KEY` (sent as `X-API-Key`), `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_AGENT_APP_ID`, `SARVAM_APP_VERSION`, `SARVAM_CONNECTION_ID`, `SARVAM_AGENT_PHONE_NUMBER` (E.164), `PUBLIC_WEBHOOK_URL`, and a flag `TELEPHONY_MODE=simulate|live`. Keep the simulator as the fallback when the flag is unset (₹0 path).
- **Call create:** `POST https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds` with `app_config { app_id, app_version, connection_config { connection_id, agent_phone_number }, agent_variables }`, `user_config { user_phone_number }`, `webhook_config { url, metadata }`. Response is `{ "attempt_id": "..." }`.
- **attempt_id storage:** persist `attempt_id → { vendor_id, service_request_id, phone, state:"dialing", created_at }` *before* returning to the UI, and put your own `{vendor_id, service_request_id}` into `webhook_config.metadata` — it is echoed back in every webhook, so you can correlate even if storage is lost.
- **Call-ended handler:** one HTTPS endpoint, e.g. `POST /api/webhooks/sarvam-call-ended`. Read `attempt_id`, `status` (`connected` | `no_answer` | `busy` | `failed`), `duration`, `interaction_id`, `failure_reason`, `final_agent_variables`, `interaction_transcript` (array of `{role, en_text}`). Update the attempt row, then let the service engine advance (vendor accepted → next vendor or close). Webhook fires after every attempt, connected or not, so a `no_answer`/`busy` must still move the queue forward. Reply 200 fast, process async.
- **Idempotency:** deliveries retry (up to 200 attempts per request); key the update on `attempt_id` and ignore repeats/out-of-order.
- **Security:** with a stored webhook config, deliveries carry `Sarvam-Signature` (HMAC-SHA256) and `Sarvam-Timestamp`; verify before trusting the payload.
- **Agent side:** build the agent in the dashboard, record `app_id` + `app_version`, and pass per-vendor context through `agent_variables` (vendor name, service, amount) so the script is dynamic.

## 3. Risks

- **TRAI / A2P declaration (new, live now):** the TCCCPR Third Amendment 2026 (gazetted 18 Sep 2026) defines an A2P call as one placed by an application or automated platform, including artificial voice, and requires every entity using A2P calls to pre-declare that use and the numbers it will call from to its TSP. Undeclared A2P calls are treated as UCC. Parts came into force 30/60/90 days after gazettal (so ~Oct–Dec 2026). Confirm current status with the operator before dialling real users.
- **DLT:** DLT entity/template registration is an SMS requirement; for voice the constraints are the A2P declaration, consent, and the number series — 140 = promotional only (explicit consent), 1600/1601 = regulated service/transactional, fixed-line 022/080 = service/transactional only, promotional prohibited. A Sarvam-rented number is a fixed-line (079/080/011) series, so it is fine for transactional service calls but not for promotional blasts.
- **Consent:** consent must be voluntary, specific, recorded and revocable; complaint handling can ask you to prove it. DailySarvam's use case (calling vendors the user has chosen) sits on a customer relationship, which is the defensible ground — but keep a consent record per number and honour opt-outs.
- **Recording / AI disclosure:** I found no general Indian statute requiring a recording disclosure on a business call (medium confidence, secondary source). Two things pull the same way: DPDP Act duties (notice, purpose, erasure) start 13 May 2027, and RBI recovery-call directions from 1 Jan 2027 ask lenders to intimate borrowers that calls are recorded. Cheapest mitigation: a one-line opening ("this call is being recorded and handled by an AI assistant"), which also satisfies the 2026 IT Rules synthetic-audio labelling expectation if a platform is treated as an intermediary.
- **Credit burn:** number rental renews every 30 days from the Sarvam wallet with no grace period — if credits are short the number is released and its campaigns cancelled. At pay-as-you-go a 45-second call costs ≈₹3.50 agent + ₹0.40 telephony.
- **Hackathon hygiene:** dial only team-owned numbers in the demo, never a scraped list; a blocked number or a UCC complaint on a shared account costs more than the demo is worth.

## 4. Recommended order for a hackathon team (₹0 today, Sarvam credits)

1. Build and test the agent in the Sarvam dashboard (free of telephony cost).
2. Rent a number from Sarvam — individual KYC (PAN + Aadhaar via DigiLocker) is the fastest path; ₹59 comes out of the credits.
3. Add the env vars and the call-create call behind `TELEPHONY_MODE=live`; keep `simulateCall` as the default.
4. Ship the webhook handler with attempt_id storage, idempotency and signature verification; test with a call to your own phone.
5. Demo only to consenting team numbers; state the recording/AI notice in the opening line.
6. Only if volume or rate matters, evaluate Exotel or Plivo BYO — both need Indian registered-entity documents (GSTIN, COI/CIN) that a student team may not have.
7. Before any real customer calling: A2P declaration with the operator, consent capture, and the correct number series.

## 5. Sources (read 2026-12-26)

- Sarvam — rent: https://docs.sarvam.ai/voice-agents/deploy/telephony/rent-from-sarvam · BYO: https://docs.sarvam.ai/voice-agents/deploy/telephony/bring-your-own · pricing: https://docs.sarvam.ai/voice-agents/pricing · create call: https://docs.sarvam.ai/voice-agents/api/instant-outbound/create · webhook payload: https://docs.sarvam.ai/voice-agents/api/instant-outbound/webhook-payload · signatures: https://docs.sarvam.ai/voice-agents/settings/webhooks
- Vobiz + Sarvam KYC walkthrough: https://www.vobiz.ai/docs/integrations/sarvam
- Exotel — pricing & plans FAQ: https://developer.exotel.com/docs/faqs/pricing-plans · onboarding/KYC: https://docs.exotel.com/business-phone-system/onboarding · TRAI: https://developer.exotel.com/docs/faqs/trai-regulations
- Plivo — India voice pricing: https://www.plivo.com/voice/pricing/in/ · India number KYC: https://www.plivo.com/docs/numbers/rent-india-numbers · India calling regulations: https://www.plivo.com/docs/voice/concepts/india-calling
- Twilio — India voice pricing: https://www.twilio.com/en-us/voice/pricing/in · India voice guidelines: https://www.twilio.com/en-us/guidelines/in/voice · +91 caller ID block: https://help.twilio.com/articles/57566259695003
- TRAI — TCCCPR Third Amendment, 2026: https://www.trai.gov.in/sites/default/files/2026-09/Regulation_18092026.pdf · press note: https://trai.gov.in/sites/default/files/2026-09/PR_No119of2026.pdf
- AI disclosure & call recording in India (secondary, lower confidence): https://callmitra.ai/compliance/ai-disclosure-and-call-recording
- Plivo vs Exotel India costs (secondary, for the "not published" claim): https://www.zian.ai/plivo-vs-exotel/
