# Application Screen Map and UX Behaviour

## 1. Navigation model

### Primary navigation
- Home / Speak
- My Requests
- Calls & Vendors
- Bookings
- Commitments
- Tasks
- Expenses & Money
- Family / Business Workspace
- Learning
- Reports
- Settings & Privacy

Mobile uses a compact bottom navigation for Home, Requests, Commitments and More. The microphone/speak action stays available from the main app shell.

## 2. Screens and responsibilities

| Screen | Main content | Primary actions | Privacy / accessibility rules |
|---|---|---|---|
| Home / Voice Capture | Large mic, language selector, recent activity, quick text input | Record, stop, review transcript, submit | Mic permission explained; text fallback; keyboard activation |
| Request Review | Extracted service/problem, budget, experience, radius, time and permissions | Edit, confirm, save draft | No call until user sees and confirms critical fields |
| Service Request Detail | Timeline, current state, constraints, queued candidates | Start, pause/cancel, edit before execution | Exact address masked; show authorization and spending cap |
| Vendor Discovery | Candidate list, source, distance band, evidence timestamp | View source, skip candidate, stop search | Separate public facts from vendor claims; do not expose private address |
| Active Call | One active vendor, state, elapsed time, short call status, stop/cancel | Stop workflow, request human review | Never imply parallel calls; announce state changes to assistive tech |
| Vendor Comparison | Vendor, distance, experience claim/evidence, quote, time, hard-gate status | Choose/reject/request clarification | Claims and verified evidence visually distinct |
| Quote Detail | Visit fee, labour, materials, taxes, travel, total range, quote validity | Approve terms, ask follow-up | Highlight amount above cap; never auto-accept unknown charges |
| Address Release | Selected vendor identity, exact fields to disclose, purpose, one-request scope | Approve once / decline | Address stays masked until explicit action; require re-authentication if supported |
| Booking Confirmation | Vendor, service scope, location release state, appointment, terms | Confirm, change time, cancel | Read-back of terms; no payment by default |
| Booking Follow-up | Arrival check, vendor cancellation, work progress, completion evidence | Arrived / not arrived / reschedule / mark complete | Do not mark work complete based only on a timer |
| Call Recordings | Vendor call list, duration, audio player, consent state | Play, download, request deletion | Private URLs, permission checks, visible retention date |
| Transcript | Original-language turns, speaker, timestamps, translation toggle | Export DOCX / JSON / PDF | Original transcript remains primary; distinguish machine translation |
| Commitments | Who promised what, owner, due date, linked request, next action | Add, assign, snooze, complete | Workspace roles apply; completion requires user/evidence |
| Tasks & Reminders | Inbox, Today, Upcoming, overdue, delegated | Create, assign, reschedule, snooze, complete | Avoid excessive notification patterns; time zone shown |
| Expenses & Money | Voice expense capture, categories, monthly view, due/receivable/payable | Add/edit, attach receipt, reconcile | No bank transfer; financial data restricted by role |
| Family / Business Workspace | Members, roles, shared responsibilities, linked resources | Invite, remove, assign, switch workspace | Strong authorization; least-privilege roles |
| Learning | Goal, daily practice, lesson, streak/progress | Choose goal, start lesson, mark practice | Optional module; do not block core requests |
| Reports | Activity, outcomes, overdue commitments, spending summaries | Export/share | No public links; redact private fields by default |
| Settings & Privacy | Language, radius defaults, calling preferences, consents, retention, export/delete | Update settings, revoke consent, export/delete | Clear consent scopes and consequences |

## 3. Core user journey — service request

1. User taps Speak and explains the problem in Gujarati or another supported language.
2. The app shows transcript and extracted request fields.
3. User edits/approves budget maximum, minimum experience, radius, time window and permissions.
4. User sees a “Before I call” confirmation: number of expected attempts, recording disclosure, data that will be shared, and exact-address policy.
5. Discovery returns candidates with source evidence.
6. Only one call is active. The timeline updates from backend events.
7. If a candidate fails a hard gate, the next candidate is offered to the orchestrator after call completion and webhook processing.
8. If a candidate matches, the queue stops. User reviews quote and address release.
9. Booking is confirmed under approved mode.
10. App produces evidence pack and a single Gujarati (or selected language) summary audio.
11. User receives an arrival/completion follow-up reminder.

## 4. Core user journey — everyday commitment

1. User says: “કાલે સવારે દૂધવાળાને પૈસા આપવા યાદ કરાવજે; રવિ આપશે.”
2. System proposes a commitment: owner, due time, related person, amount if specified and next action.
3. User confirms or corrects the proposal.
4. Reminder fires at the chosen time; snooze or reassignment updates the same commitment.
5. User confirms completion or attaches evidence; the timeline records the change.

## 5. Trust and status language

Prefer explicit labels:
- “Vendor says: 5 years” rather than “Verified 5 years”.
- “Possible cause (vendor opinion)” rather than “Diagnosis”.
- “Estimate” rather than “Final price”, unless fixed and explicitly confirmed.
- “Booking requested” vs “Booking confirmed”.
- “Address hidden” vs “Address shared with [vendor] at [time]”.

Avoid colour-only status; include text and icon/shape. All call-state changes should be announced politely to screen readers without excessive chatter.
