# Assumptions, Unresolved Decisions and Build Gates

## Confirmed from the discussion / input templates

- Product name is DailySarvam.
- Main proposed hackathon track is Open Initiative.
- Product is voice-first and multilingual, intended for personal, family and small-business everyday responsibilities.
- Main call example includes plumber, electrician, AC, TV/cable technician and supplier.
- User wants a single spoken instruction to initiate an end-to-end workflow.
- Vendor calls must happen sequentially — one call at a time.
- User requirements include a budget cap, experience minimum, nearby radius and preferred time window.
- Preferred radius is within a configurable 25–50 km range.
- Do not reveal full address, house number or flat number during initial vendor screening.
- Society/colony name can be shared only if permitted.
- User wants full call records, original-language transcripts, timestamps, question/answer attribution, files and a final audio summary.
- Preferred stack includes Vercel, Neon and Upstash; frontend preference is HTML/CSS/JavaScript.
- Branch policy `kriya-fixes → PR → main`; auto-merge false.
- User wants the product to be free for consumers/community/NGO where feasible; operating costs still exist.

## Proposed decisions in this pack

- Use Sarvam Voice Agents Instant Outbound endpoint for each individual vendor call.
- Use backend state machine as the sole owner of sequential call progression.
- Use Neon database lock + unique active-call index; use QStash for async tasks.
- Use one reusable Laxmi agent with category-specific data/knowledge/prompt fields rather than one independent app per service type.
- Use private object storage for WAV and reports; keep public recording links disabled.
- Use original-language Saaras Batch transcription after the call; don't use translated English transcript as the source of truth.
- Start the MVP with plumbing, then add other categories using question packs.
- Use no autonomous payments; booking only after price/scope/time confirmation and address sharing approval.

## Questions requiring user or provider decision

| Item | Why needed | Default proposed for MVP |
|---|---|---|
| Hackathon track organizer approval | Open Initiative must be clearly within rules | Open Initiative; request written confirmation |
| Exact hackathon submission date/requirements | Not in attached templates | TBD |
| Sarvam workspace/org/app/connection IDs | Required for actual phone call API | TBD; create test workspace |
| Telephony provider and number | Outbound calling and regulatory handling | Sarvam-connected approved provider; confirm carrier classification |
| Authentication provider | Secure user/workspace identity | TBD; choose one (Clerk/Auth.js/custom) |
| Vendor discovery provider(s) | Search/listing API access & terms | One approved maps/business provider plus manual vendor fallback |
| Object storage | Private WAV and report storage | S3-compatible private bucket (TBD) |
| Address auto-release | Determine whether a matched vendor gets exact address without another tap | Ask user after match; keep false by default |
| Auto-booking policy | Decide if matched vendor may be booked without second approval | Off by default; request-scoped opt-in later |
| Recording refusal | User wants complete records, vendor may decline | Stop recorded call and skip candidate |
| Call max duration | Cost and focus | 3 minutes first-screening, adjustable |
| Max number of vendors | Prevent runaway calls/cost | 5 candidates per request initial cap |
| No-answer retry | Avoid bothering vendors | 0 retries initially; allow one retry only if user configures it |
| Daily health-check “Heal” schedule | Original field ambiguous | Treat as operational health check until confirmed |
| Theme and brand colours | Original theme file empty | Proposed tokens in `THEME-SPEC.md` |
| GitHub repo owner/name | Not provided | TBD |
| NGO/community sustainability model | Voice minutes and telephony are paid | Free consumer tier funded by sponsor/grant/donation/credits or usage caps; model TBD |

## Assumptions that must not silently become facts

- Vendor self-reported experience is not independently verified.
- Online search radius does not guarantee actual travel willingness or precise location.
- Public reviews do not prove skill or safety.
- A vendor's estimate can change after inspection; only a clear bounded quote passes a strict budget gate.
- The platform may not expose an API for every marketplace.
- Not every Sarvam product has identical language coverage or public API availability.
- “Free for end users” does not mean zero cost to operate.
- A successful call does not automatically mean the appointment is legally/contractually confirmed.
- Track eligibility is a judgment for hackathon organizers.

## Blockers before production

1. Written telephony-provider approval for automated outbound use and correct number/registration configuration.
2. Legal review of DPDP, TCCCPR/A2P, recording notice/consent, vendor data and calling windows.
3. Auth, RLS/tenant isolation, application-layer encryption and secret/KMS setup.
4. Provider terms review for every vendor discovery source.
5. Tested exact-address approval path and no-payment-by-default rule.
6. Incident, retention, deletion, access and restore controls.
