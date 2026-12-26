# PROJECT BRIEF — DailySarvam

> Completed from the project discussions available in this conversation. Where the original uploaded brief used placeholders, the values below are filled only where context supports them; unresolved choices are marked TBD.

- **Project name:** DailySarvam
- **Primary hackathon track:** Open Initiative (proposed primary track; final eligibility/selection must be confirmed with organizers).
- **One-line purpose:** ભારતીય ભાષામાં voice-first everyday-life companion જે વ્યક્તિ, પરિવાર અને નાના વ્યવસાયની fragmented responsibilities, commitments, service requests, follow-ups અને everyday executionને એક shared memory તથા autonomous agents મારફતે ગોઠવે અને પૂર્ણ કરાવે.
- **Core problem:** કામ, પરિવાર, ઘર, payments, service providers, suppliers, appointments અને personal goals જુદી-જુદી apps, calls અને memoryમાં વિખરાયેલા હોવાથી follow-ups ચૂકી જાય છે, commitments ભૂલાય છે અને લોકોનું mental load વધે છે.
- **Target users:**
  1. Personal users અને working professionals.
  2. Families / household members.
  3. Micro-business owners, shopkeepers અને service/supplier coordinators.
  4. Later: small organisations with shared responsibilities and weekly visibility.
- **Primary experience:** User પોતાની ભાષામાં એક વાર બોલે; DailySarvam intent અને requirements સમજે, task/commitment બનાવે, યોગ્ય workflow ચલાવે, reminders/follow-ups કરે, user-approved actions કરે અને પરિણામ તથા પુરાવા આપે.
- **Primary flagship workflow in this architecture:** Autonomous Service Discovery → Sequential Vendor Calling → Requirement & Budget Matching → Negotiation → Booking → Follow-up → Recording/Transcript/Reports.
- **Service examples:** Plumber, electrician, AC technician, TV/cable technician, appliance repair, suppliers and other approved local services.
- **Core features (product-wide):**
  1. Multilingual voice capture and natural-language request understanding.
  2. Shared commitment memory: who promised what, owner, due time, person/vendor, money/documents, next action and completion evidence.
  3. Task prioritisation and procrastination reduction.
  4. Expense capture, categories, budgets, dues, receivables/payables and savings support.
  5. Service-provider and supplier discovery, screening, calling, quote collection, booking and follow-up.
  6. Family/shared responsibility coordination.
  7. Short daily voice-guided learning/practice.
  8. Audio, transcript, document and action-history generation.
- **Service automation mandatory conditions:** User-defined service type/problem, maximum radius (default selectable between 25–50 km), minimum experience, budget range/absolute cap, preferred appointment window, required service location and other task-specific constraints.
- **Calling rule:** Strict default: only one active outbound vendor call across the entire workspace (which also guarantees one call per request). The next call starts only after the previous attempt has ended and its webhook has been authenticated, stored idempotently and evaluated.
- **Booking rule:** Booking only after every mandatory condition is clear and the vendor explicitly confirms scope, date/time, area, visit fee, labour/material charges and other applicable terms. If any item is unknown, status remains `PARTIAL_MATCH` or `NEEDS_REVIEW`, never `CONFIRMED`.
- **Location/privacy rule:** Search using a coarse/blurred location and 25–50 km radius. Initially share no house/flat number or exact coordinates. Society/colony may be disclosed only if the user has allowed it. Exact address is shared only after vendor match and an explicit per-request or prior scoped approval.
- **Agent identity:** A simple first name such as “લક્ષ્મી”. The agent must not falsely claim to be human; if asked, it identifies itself as an automated voice assistant acting for the customer.
- **Languages:** User-facing design should plan for Gujarati, Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Punjabi and Odia, with English and other supported languages where each specific Sarvam product supports them. Language coverage differs by product; test individually.
- **Technical approach / implementation notes:** Event-driven, webhook-based orchestration. Sarvam Voice Agents performs live phone conversations; DailySarvam backend performs discovery, policy checks, matching, queueing, booking workflow, audit and reporting. Never depend on voice-agent prompt text alone for budget, privacy or concurrency enforcement.
- **Frontend technology:** Vanilla HTML, CSS and JavaScript, packaged with Vite (proposed; user preference preserved).
- **Backend technology:** Node.js JavaScript API routes on Vercel Functions (proposed).
- **Database:** Yes — Neon PostgreSQL.
- **Queue / cache / coordination:** Upstash Redis and QStash (proposed).
- **File storage:** Private S3-compatible object storage; provider TBD.
- **Voice platform:** Sarvam Voice Agents with an approved telephony connection; Sarvam Model APIs / Token Factory for request extraction and reporting; Saaras for post-call original-language transcription; Bulbul for generated audio summary.
- **Sensitive data / PII:** Yes — phone numbers, location/address, recordings, transcripts, payments/quotes, family/business commitments. Encrypt sensitive fields and tightly control access.
- **Budget / expense limit:** No fixed build/API budget specified. User has stated paid infrastructure/API spend is possible. Consumer access is intended to be free or community/NGO-friendly where feasible. Telephony, voice minutes, storage and provider fees are real operating costs and need a sustainability plan.
- **GitHub repo:** TBD (not provided in the uploaded file).
- **Branch policy:** `kriya-fixes` → Pull Request → `main` (from uploaded template; retain).
- **AUTO_MERGE:** `false` (from uploaded template; retain).
- **Document language:** Gujarati; code, commands, identifiers and API payloads in English (from uploaded template).
- **Health/Heal schedule from source template:** 5 checks/day — 06:00, 10:00, 14:00, 18:00, 22:00 IST. Original field says “Heal સમયપત્રક”; intended meaning is unclear. Treat this as a proposed system heartbeat/health-check schedule until confirmed; do not enable user-facing actions based only on it.
- **Design/theme:** See `THEME-SPEC.md`. Theme is a proposal, not a user-confirmed brand decision.
- **Scope statement:** DailySarvam is broader than vendor booking. The service execution engine is the detailed flagship workflow in this pack; personal/family task coordination, expense/savings and daily learning remain part of the overall product roadmap.
