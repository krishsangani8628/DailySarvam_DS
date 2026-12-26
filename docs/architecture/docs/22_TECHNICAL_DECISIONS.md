# Architecture Decision Records (ADRs)

## ADR-001 — Backend owns orchestration
**Decision:** DailySarvam backend, not an LLM prompt or voice agent, owns request state, candidate progression, budget, address access and booking.  
**Reason:** Hard constraints and concurrency must be deterministic, auditable and recoverable.  
**Consequence:** Voice agent returns structured outcomes; backend validates and decides the next action.

## ADR-002 — One outbound call at a time
**Decision:** By default, one active vendor call per workspace across all requests.  
**Reason:** User explicitly wants one-by-one screening and stop-on-match behaviour.  
**Enforcement:** DB row lock + unique partial indexes on request and workspace + webhook-driven next-call dispatch. Upstash is supplementary, not source of truth.

## ADR-003 — Direct Instant Outbound for MVP
**Decision:** Use Sarvam Voice Agents Instant Outbound for one candidate at a time.  
**Reason:** It provides an outbound attempt ID and a call-ended webhook, fitting the sequential state machine.  
**Consequence:** Do not create a multi-vendor campaign for the core workflow; campaigns may be considered later for different broadcast use cases only if approved.

## ADR-004 — Vercel is not a call worker
**Decision:** Vercel serves frontend and short API/webhook handlers.  
**Reason:** Serverless request duration is bounded and phone calls are asynchronous external activity.  
**Consequence:** Start call, persist provider attempt ID, return immediately; webhook resumes workflow. Use QStash/outbox for downstream jobs.

## ADR-005 — Neon is source of truth
**Decision:** Neon PostgreSQL owns authoritative state. Redis is an accelerator/lock/rate-limit layer.  
**Reason:** Transactions, unique constraints, audit history and durable recovery are needed.  
**Consequence:** Recover missed queue messages through outbox and reconciliation.

## ADR-006 — Coarse search, delayed exact address
**Decision:** Search with approximate location and radius; exact address encrypted separately and released only after a selected match and scoped authorization.  
**Reason:** Minimise third-party disclosure and prevent early leakage.  
**Consequence:** A vendor may be marked not bookable if exact locality/area is insufficient and the user declines disclosure.

## ADR-007 — Vendor statements are not verification
**Decision:** Keep self-reported experience, public profile evidence and documents as distinct fields.  
**Reason:** A vendor saying “5 years” is not independent proof.  
**Consequence:** UI says “Vendor says 5 years” until evidence is reviewed.

## ADR-008 — Do not auto-pay
**Decision:** Payments and purchase orders are disabled by default.  
**Reason:** Budget negotiation does not authorize financial transfer or purchase.  
**Consequence:** Record payables/receivables and prepare a payment action, but require a separate payment integration and approval to execute.

## ADR-009 — Original transcript is primary evidence
**Decision:** Keep original-language transcription separately from English translations or analytics summaries.  
**Reason:** The documented Instant Outbound webhook transcript returns `en_text`, translated where the call is in another language.  
**Consequence:** Retrieve the WAV and run Saaras on the audio with original-language/verbatim and timestamp options; label machine translation separately.

## ADR-010 — Product is broader than one service vertical
**Decision:** Keep shared commitment memory, tasks, finance, family/business workspaces, learning and service execution under the DailySarvam brand.  
**Reason:** User's product vision is an everyday-life companion; plumber calling is a flagship execution workflow, not the whole product.  
**Consequence:** Build the flagship vertical slice first, then activate supporting modules incrementally.

## ADR-011 — Open Initiative is proposed, not guaranteed
**Decision:** Position the main problem as fragmented everyday responsibility and commitment continuity.  
**Reason:** This is broader than any single task, savings or learning flow.  
**Consequence:** Request written organizer confirmation; do not claim acceptance in advance.

## ADR-012 — Preserve user-provided engineering workflow
**Decision:** `kriya-fixes` → Pull Request → `main`, `AUTO_MERGE=false`.  
**Reason:** Directly present in the uploaded Project Brief template.  
**Consequence:** Green CI is necessary but human approval remains mandatory.
