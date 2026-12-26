# Competitor note: Kalki for Home (goKalki) — 2026-12-26
Basis: goKalki's own public pages, read 2026-12-26 (their pages say "Last updated 10 October 2026").

## What it does (verified facts only)
- AI assistant that works inside WhatsApp (Android, iPhone, web), no app to install; made by goKalki, in India. Sibling product: Kalki for Business. [about](https://gokalki.com/about/)
- Household spending: "Aaj sabzi 340, doodh 62" is logged; you can ask the month's cost by category; it gives "one real saving a week". [home](https://gokalki.com/home/)
- Medicine reminders: set once (whose medicine, which dose, what time), reminded daily, with a record of doses taken; gives no medical advice. [home](https://gokalki.com/home/)
- Doctor visits: who / which doctor / when, with a reminder the day before. [home](https://gokalki.com/home/)
- Kitchen: recipes from what is in the house or a fridge photo, a weekly menu, and a shopping list ("Doodh khatam") that comes grouped, "ready to send to your kirana". [home](https://gokalki.com/home/)
- Tasks and reminders: bills, school fees, plumber — captured from a mention, reminded when it matters. [home](https://gokalki.com/home/)
- Family sharing: add each member's WhatsApp number; one person's messages stay theirs unless shared. Day-one onboarding asks your name, who lives at home, and what to take off your mind first. [home](https://gokalki.com/home/)
- Scope is stated as narrow: "Can it help with homework or plan trips? No." [home](https://gokalki.com/home/)
- Languages: English plus 11 Indian — Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese — by text, voice note or photo. [about](https://gokalki.com/about/)
- Platform-level (not Home-specific): a separate instance per customer, only approved numbers can talk to it, and it can send a UPI payment request to your own UPI ID but "never moves money on its own". [about](https://gokalki.com/about/)
- Unverified: any vendor discovery, calling, price negotiation or booking capability — no goKalki page read claims one. Also unverified: transcription quality across all 12 languages, independent reviews, user numbers.

## Availability
- ₹499/month, includes 1,500 messages; first 3 days free, no card needed; when messages run out it pauses until you top up. Cancel any time from app.gokalki.com. [home](https://gokalki.com/home/)
- Sign-up is entering your number and sending one WhatsApp message; no app, no password. [gokalki.com](https://gokalki.com/)
- Hindi-localised marketing pages exist (gokalki.com/hi/home/). [hi/home](https://gokalki.com/hi/home/)
- Not stated: launch date, funding, user counts, cities live in, any native app or offline mode.

## Overlap with DailySarvam (user estimate: 35-40%)
- User's estimate, 26 Dec 2026: ~35-40% overlap. My reading of the pages is consistent with that band.
- Shared: family workspace on WhatsApp, everyday tasks/reminders, expense tracking and savings, medicine reminders, doctor visits, shopping lists, voice notes, Indian-language support.
- Not shared: vendor discovery → call → negotiate → book; learning; the wider everyday-life scope.

## Where DailySarvam differs
- The vendor service engine is a main feature, not a side note: discover → call → negotiate → book. Kalki for Home stops at a grouped list the user still has to send. [home](https://gokalki.com/home/)
- No verified call, negotiation or booking on Kalki's side (unverified, see above).
- Learning is in scope for DailySarvam; Kalki for Home says it does not do homework or trip planning. [home](https://gokalki.com/home/)
- Channel: Kalki is WhatsApp-only ("No app"); DailySarvam is a voice-first app with its own UI and vendor engine.
- Metering: Kalki caps at 1,500 messages/month then pauses; DailySarvam has no stated cap.

## What DailySarvam should borrow (pattern only)
- Household reminders as a ritual: one setup, daily repeat, plus a dose-taken record — anchored to a named family member (Maa/Papa). [home](https://gokalki.com/home/)
- Doctor-visit reminder one day before. [home](https://gokalki.com/home/)
- Language support list, as a target to close against: 11 Indian languages + English. [about](https://gokalki.com/about/)
- DailySarvam already has 10 Indian languages in `i18n/*.json`; the gap to Kalki's 11 is one language. Assamese is the candidate; treat this as a one-item backlog, not a gap area.
- Also worth copying: the three-question day-one onboarding and the "one real saving a week" nudge.
