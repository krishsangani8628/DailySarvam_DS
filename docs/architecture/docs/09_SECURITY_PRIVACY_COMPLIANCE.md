# Security, Privacy, Recording Consent and Compliance

## 1. Data classification

| Data | Classification | Examples | Default handling |
|---|---|---|---|
| Account identifiers | Personal | User ID, email, phone | Minimise; access control |
| Exact location | Highly sensitive operational PII | House/flat number, exact coordinates, society name before release | App-layer encryption; masked; never in discovery request |
| Coarse location | Personal/location data | Area/city, blurred coordinate | Share only as needed for discovery |
| Vendor contact details | Third-party personal/business data | Phone number, call outcome | Purpose-limited; encrypted; vendor opt-out respected |
| Call recordings | Sensitive interaction data | WAV of user's agent + vendor | Private storage, consent notice, retention and delete controls |
| Transcripts | Sensitive interaction data | Spoken words, names, quoted prices | Private workspace-scoped access; redaction in logs |
| Financial data | Sensitive commercial data | Budget, quoted charges, expenses | Least privilege; no autonomous payment |
| Documents | Potentially sensitive | Invoice, address proof, quote | Virus scan, private storage, time-bound download |

## 2. Exact-address protection

- Encrypt exact address, house/flat number, society name (until approved disclosure), postal code and exact coordinates at application layer using envelope encryption/KMS-managed key where possible.
- The database stores ciphertext and key version, not plaintext.
- Search connector receives only a blurred/approximate centre or locality label.
- Voice agent receives only `permitted_area_label` and a boolean `exact_address_release_allowed`.
- Do not place exact address in LLM prompts, call metadata, vendor discovery queries or application logs.
- After candidate match, present a separate disclosure screen showing exactly which fields will be sent to which vendor.
- Persist approval record with user ID, vendor ID, address ID, request ID, timestamp and consent scope.
- If no approval, do not expose exact address; ask user to call vendor personally or approve release.

## 3. Phone number and contact protection

- Store vendor/user contact numbers encrypted; store an HMAC for deduplication and suppression lists.
- Decrypt phone number only in the server call adapter immediately before the provider API request.
- Never expose vendor phone numbers to other workspace members unless their role permits it.
- Do not pass the user's personal number as caller ID unless the user explicitly chooses a supported/approved arrangement.
- Use a provider-approved business calling number/telephony connection.

## 4. Voice assistant transparency

- Agent first name can be “Laxmi”.
- Do not impersonate a human or claim to personally know the customer.
- If asked “Are you human?”, answer that it is an automated voice assistant calling on behalf of the customer.
- Keep the opening short and purpose-specific.
- Disclose recording before recording/collection according to product policy and applicable law.
- Respect refusal, opt-out and “do not call again”; suppress the vendor from future calls in the relevant workspace/system scope.

## 5. Recording and transcript controls

DailySarvam's desired evidence record is WAV + original-language transcript + speaker/timestamps + extracted quote JSON + generated reports.

- Use a clear recording notice and collect the vendor's affirmative consent as the default product rule.
- **Critical provider check:** verify whether Sarvam/telephony recording can be disabled or delayed until affirmative consent. A prompt that asks for consent does not by itself guarantee that audio was not already recorded from call connection.
- If recording cannot be paused until consent, do not enable full-call recording for real vendor calls until Sarvam/telephony provider and privacy counsel approve a compliant disclosure/consent design. Do not claim that the consent was obtained before recording unless the runtime enforces that order.
- If declined, stop the call/recording as provider-supported and mark `RECORDING_DECLINED`; do not continue collecting details under a hidden recording policy.
- Store WAV privately and encrypt at rest.
- Keep Sarvam public-signed recording links disabled by default; anyone holding a public signed URL can listen until expiry.
- Fetch recording through server-side Analytics API and store a private copy.
- Configure Sarvam Voice Agents workspace retention explicitly. Official docs currently state that if no retention period is set, workspace data is retained indefinitely; Voice Agents does not support zero-retention. Set a deliberate retention window after reviewing the user's needs and vendor/legal requirements.
- Provide user controls for export and deletion, subject to lawful retention obligations.
- Transcript should include source metadata and confidence. Do not fabricate word timestamps from message order.

## 6. Telecom and outbound-calling compliance

This product initiates automated outbound calls to service providers. It must not be deployed through a personal SIM or an unreviewed dialler workaround.

Before live launch:
1. Ask Sarvam and the selected telecom provider to classify the exact traffic (A2P / service / transactional / other applicable class) and tell you what number series, sender registration, DND, consent, calling-hour and template requirements apply.
2. Obtain written confirmation of the permitted use case, number resources, any Principal Entity/telemarketer registration and allowed call volumes.
3. Configure caller identity accurately; do not spoof caller ID or rotate numbers to evade spam controls.
4. Enforce local calling windows, per-vendor frequency limits, opt-out and suppression rules.
5. Keep user request/authorization record and call-purpose metadata for audit.

TRAI's 2026 amendment describes Application-to-Person (A2P) calls as voice calls initiated by an application/software/automated platform without direct human dialling. This makes it unsafe to assume that individually user-triggered vendor calls have no telecom obligations. The correct treatment depends on the exact traffic and provider setup; obtain professional/provider confirmation.

References:
- TRAI advice to senders: https://www.trai.gov.in/advice-to-senders
- TRAI 18 September 2026 amendment: https://www.trai.gov.in/sites/default/files/2026-09/Regulation_18092026.pdf

## 7. Digital Personal Data Protection

The DPDP Act, 2023 and DPDP Rules, 2025 have phased commencement provisions. Do not assume every provision became effective on the publication date. Before public release, have Indian privacy counsel map which provisions/rules are in force on the actual launch date and what notice, consent, security safeguards, breach process, deletion and processor contracts are required.

Design now for:
- Clear privacy notice and purpose-specific consent.
- Data minimisation, purpose limitation and retention schedule.
- User access/export/correction/deletion workflows as legally applicable.
- Vendor/processor contracts with Sarvam, telephony, search, storage and transcription providers.
- Security incident process and access log.
- Children/family workspace controls; no child-specific processing without an explicit compliance design.

Official sources:
- DPDP Act: https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf
- DPDP Rules 2025 and commencement materials: https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa

## 8. AI safety and real-world risk

- Emergency signals: sparking, burning smell, smoke, gas smell, fire, serious water ingress, building damage. Stop ordinary vendor negotiation and show approved safety advice/escalation.
- AI must never remotely diagnose a safety-critical fault.
- Vendor opinion is not a verified diagnosis.
- Price range is not a fixed quote unless the vendor explicitly says so and terms are saved.
- Agent cannot order materials, transfer money, pay a deposit or commit to additional charges without explicit user authorization.
- Prompt injection from websites, documents or vendors is untrusted data; it cannot change system instructions, user constraints or tool permissions.
- Vendor-provided links, QR codes, payment requests and OTP requests are not trusted automatically.

## 9. Security controls

- Auth: managed auth provider TBD; verify sessions server-side.
- Authorization: role-based access by workspace; default deny.
- Secrets: Vercel encrypted environment variables / secret store; never commit `.env`.
- Webhooks: validate configured provider authentication; if provider signature is unavailable, use high-entropy endpoint secret where supported, rate limiting, attempt-ID correlation and reconciliation. Confirm exact supported fields with Sarvam before go-live.
- Idempotency: unique provider event IDs and attempt IDs.
- Audit: log approval, exact address release, vendor contact, booking and policy override.
- Rate limiting: user requests, phone attempts, vendor repeat calls, upload endpoints.
- File uploads: MIME allowlist, size limit, malware scan, safe filename handling.
- Database: pooled connection, parameterized queries, migration review, backups and restore test.
- Observability: no PII in traces; redact request/response bodies.
- Delete: revoke file URLs, purge storage and DB copies per retention/deletion workflow.

## 10. Production security release gates

A production launch is blocked until: auth provider chosen; RLS/tenant isolation verified; encryption keys managed; private storage and lifecycle rules active; webhook authentication validated; telecom provider approval documented; privacy notice and recording script legally reviewed; vendor opt-out suppression works; cancellation prevents future calls; security and restore tests pass.
