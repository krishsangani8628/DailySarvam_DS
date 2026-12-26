# Product Requirements Document (PRD)

## 1. Product vision

DailySarvam એક voice-first everyday life companion છે જે વ્યક્તિ, પરિવાર અને નાના વ્યવસાયને રોજિંદી જવાબદારીઓ યાદ રાખવા અને પૂર્ણ કરાવવામાં મદદ કરે છે. User પોતાની ભાષામાં બોલે; system context, owner, time, money, people, documents અને next actionને એક shared commitment memoryમાં ગોઠવે અને જરૂરી repetitive work user-approved agentsથી કરે.

Productનું goal લોકોને વધુ કામ એકસાથે કરાવવાનું નથી. Goal એ છે કે રોજિંદી જવાબદારીઓ માથામાં રાખવાની જરૂર ઓછી થાય અને યોગ્ય કામ યોગ્ય વ્યક્તિ સુધી યોગ્ય સમયે પહોંચે.

## 2. User segments

| Segment | Job to be done | MVP priority |
|---|---|---|
| Individual / working professional | Personal tasks, appointments, home repairs, follow-ups and daily reminders | P0 |
| Family / household | Shared chores, service appointments, bills, responsibilities and household expenses | P1 |
| Micro-business | Customer follow-ups, supplier sourcing, payment commitments, orders and dues | P1 |
| Small organisation | Assigned responsibilities, shared operational follow-ups and weekly visibility | P2 |

## 3. Core product objects

- **Workspace:** Personal, Family or Business context with scoped members and permissions.
- **Request:** A spoken or typed instruction to do something.
- **Commitment:** Who promised what, to whom, by when, amount/documents, next action and completion proof.
- **Service Request:** A structured request to find/call/book a vendor.
- **Vendor Candidate:** A source-backed provider considered for a service request.
- **Call Attempt:** One outbound call to one vendor, including attempt status and interaction ID.
- **Quote:** Price and terms collected from a vendor, broken down by fee categories.
- **Booking:** Confirmed appointment/purchase arrangement subject to defined confirmation rules.
- **Evidence:** Recording, transcript, message, invoice, photo, receipt or completion confirmation.

## 4. Product modules

### A. Voice Home / Capture (P0)
- Large speak button and typed fallback.
- Detect/request language; preserve code-mixed words.
- Convert spoken request into editable structured information.
- Read back critical fields: problem, budget, time, radius, location-sharing permission and action permission.
- Never start an outbound call until user confirms the parsed request or has previously enabled a scoped capture-and-execute policy.

### B. Shared Commitment Memory (P0 foundation, P1 complete)
- Store person/vendor, promise, owner, deadline, related service request, amount, document, next action and status.
- Link service calls, quote, booking and post-service follow-up to one commitment.
- Reminders and escalation based on user-selected rules.
- Completion only from evidence/user confirmation, not inferred from elapsed time.

### C. Service Discovery & Execution (P0 flagship)
- Categories: plumber, electrician, AC, TV/cable, appliance repair, supplier and configurable service categories.
- Natural-language problem description plus optional photos/documents.
- User-defined minimum experience and max search radius (25–50 km preference; exact value chosen per request).
- User-defined budget floor/target/absolute ceiling; never exceed absolute ceiling.
- Candidate discovery through permitted local directories, first-party APIs, user-provided numbers and approved vendor platforms.
- Sequential one-at-a-time calling.
- Structured question plan by service category.
- Compare quote, experience claim, travel radius, availability, visit fee, labour/material and other terms.
- Match / partial match / reject / no-answer classification.
- Booking only after exact confirmation requirements pass.
- Follow-up to check arrival and completion.

### D. Expenses & Savings (P1)
- Voice expense capture and manual correction.
- Personal, family and business categories.
- Budget tracking; savings goals.
- Bills, dues, receivables and payables.
- Service quote comparison and actual final invoice vs quote.
- No autonomous transfer/payment in MVP; payments are read/record/prepare only unless separately approved integration and explicit authorization are implemented.

### E. Stop Procrastinating / Next Action (P1)
- Detect user-stated pending tasks and blockers.
- Break into next actionable step.
- Remind at user-configured time; do not nag excessively.
- Support snooze, delegate, close and reschedule.

### F. Daily Learning (P2)
- User chooses a skill/goal.
- Daily short voice lesson or practice prompt.
- Track consistency and next practice.
- Content Studio can produce authored learning material; do not make it a blocking dependency for service booking.

### G. Documents & Reports (P0 for calls)
- WAV call recording, original language transcript, speaker attribution, timestamps, extracted quote JSON, DOCX/PDF summary, and one user-language MP3 summary.
- Vendor invoice/quotation OCR/field extraction with Document AI where useful.
- Document output is evidence; model-extracted fields should retain source pointer and confidence.

## 5. Service request fields

Required/conditional fields:
- `category`, `problem_description`, `user_language`, `vendor_language_preference` (optional / auto-detect)
- `minimum_experience_years` (nullable if no constraint)
- `search_radius_km` (user chosen; suggested default 25 km; hard max 50 km unless user changes policy)
- coarse `search_area` and approximate centre, no exact address in discovery payload
- `budget_min_inr`, `budget_target_inr`, `budget_max_inr` (hard ceiling)
- `preferred_windows[]` with local timezone Asia/Kolkata
- `scope_questions[]`, `required_materials/brands/quantity` for supplier cases
- `exact_address_release_policy` and `society_name_release_policy`
- `max_vendor_attempts`, `retry_policy`, `call_time_window`, `call_recording_policy`
- `auto_book_allowed`, `payment_allowed=false` by default

## 6. Acceptance criteria for flagship service flow

1. User speaks in Gujarati; system extracts service category/problem and asks for correction.
2. User selects/confirm radius, budget ceiling, experience and preferred time.
3. Candidate list contains source URLs/IDs and discovery timestamp.
4. At most one active outbound vendor call exists per workspace across all requests by default (therefore also one per request).
5. Every connected call starts with transparent automated-agent identity and recording notice.
6. Agent asks one concise question at a time, with no repetitive filler.
7. Structured call output captures years claimed, estimated cause, visit fee, labour, material, total range, duration, availability, exact arrival slot, area, terms and uncertainty.
8. Backend checks all hard requirements independently of the agent's narrative.
9. If not matched, next candidate is called only after webhook processing is complete.
10. If matched, no next vendor call is initiated.
11. Booking is confirmed only when all mandatory fields and address-sharing approval are satisfied.
12. Exact address remains masked until approved.
13. WAV, original-language transcript and report are saved privately.
14. Final user-language audio summary identifies the selected vendor, claim vs verified evidence, appointment slot and quoted terms.
15. User can stop/cancel the workflow at any time; cancellation prevents new calls and handles any active attempt safely.

## 7. Non-functional requirements

- Privacy by default; minimum required vendor data disclosure.
- Idempotent webhooks and retries.
- Audit trail for all outbound calls, user approvals and booking changes.
- Secrets never shipped to browser.
- Database multi-tenant isolation.
- Resilient handling of provider outages, call failure, no answer and duplicate callbacks.
- Accessible responsive interface, multilingual text and audio controls.
- Cost caps per request and per workspace.
- Observability for queue depth, call states, webhook processing, transcription and report generation.

## 8. Out of scope for initial demo

- Automatic payments, deposits or purchases.
- Full vendor identity/experience background verification without evidence providers.
- Unrestricted automated signup/scraping on every marketplace.
- Emergency diagnosis or safety-critical remote repairs.
- All India vendor coverage or guaranteed availability.
- Full organisation IAM, accounting or ERP integrations.
- Full production compliance certification.
