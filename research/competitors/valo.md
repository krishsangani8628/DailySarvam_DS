# Competitor note — Valo – Your Personal AI
Date: 2026-12-26 · Prepared for DailySarvam competitive research

## 1. What it does (verified only)
- AI personal assistant app by **Persin Private Limited** (India); tagline "Finally, a personal assistant every Indian can have." — https://www.tellvalo.com/ ; https://play.google.com/store/apps/details?id=ai.persin.valo
- **Places calls for you** to customer care, clinics, restaurants, service centres; asks questions and "gets it done" in **English, Hindi or Hinglish**. — Play Store listing (above)
- **Call Assist:** forwards your phone's calls to Valo when busy/unanswered; AI voice answers, takes a message, you get a **call summary + recording**. — https://www.tellvalo.com/terms
- **Follow-ups:** chases refunds/repairs by email, WhatsApp or phone "till it's done". — Play Store listing
- **Bookings & shopping:** movie tickets, restaurant tables, AC service, doctor appointments; compares options, picks one, books. **Payment is from the user's own UPI app; Valo never holds money.** — Play Store listing; https://www.tellvalo.com/refunds
- **WhatsApp assistant** for group planning (messages contacts from your own WhatsApp, collects replies); **Gmail + selected WhatsApp chats → tasks** (e.g. a form due today). — Play Store listing; https://www.tellvalo.com/privacy
- **Can act on websites** for orders/bookings and may ask for sign-in details/OTP/UPI ID/card details; stays signed in. — https://www.tellvalo.com/terms
- Example prompts on site include "Find a plumber", "Find a nearby electrician", "Book an AC service", "Follow up on repairs", "Arrange Dad's airport pickup". — https://www.tellvalo.com/
- Calls Valo answers/places are recorded, transcribed and summarised; summaries are kept with your tasks. — https://www.tellvalo.com/privacy
- Unverified: multi-vendor calling in sequence, any negotiation with vendors, per-vendor experience/rating filters, a hard spend cap, an expense/savings tracker, any skill-learning feature, and any user numbers beyond store install counts (Play shows 1K+ downloads; App Store 14 ratings, 4.7 — https://play.google.com/store/apps/details?id=ai.persin.valo ; https://apps.apple.com/in/app/valo-your-personal-ai/id6776128933).

## 2. Availability / markets
- **India-first by design**: "Made in India, for India"; publisher country IN; main servers in India; payments (when live) via an India-licensed partner; UPI-native payments. — https://www.tellvalo.com/privacy ; https://www.tellvalo.com/terms
- iOS (App Store India, iPhone) and Android (Google Play). Free to use today; Call Assist may be a free trial; paid plans not yet announced. — https://www.tellvalo.com/terms
- Play listing updated 27 Nov 2026; version 0.1.53 — early-stage product. — https://play.google.com/store/apps/details?id=ai.persin.valo
- No other-market availability or language support stated (not stated).

## 3. Overlap with DailySarvam — user estimate ~60%
User's own 26 Dec 2026 estimate (not a benchmark): closest overall product to DailySarvam.
Overlapping surface: vendor discovery + calling vendors on the user's behalf, booking a service, follow-ups, recording + summarising calls, task capture from Gmail/WhatsApp, India-first + UPI, English/Hindi/Hinglish voice.

## 4. Where DailySarvam differs
- **Vendor engine:** sequential multi-vendor calling, minimum-experience filter, **hard budget cap**, and **negotiation** inside the call — no Valo equivalent found (unverified for Valo).
- **Expense / savings module** — Valo books and you pay via your own UPI; no spend tracking or savings ledger found (unverified).
- **Skill learning** — no equivalent found (unverified).
- **10 Indian languages** — Valo states English, Hindi and Hinglish only.
- **Family workspace** and the everyday-life task/expense loop beyond single errands.
- Our **call summary → reminders** pipeline (js/reminders.js) as an owned, deterministic path, vs. Valo keeping summaries with tasks.

## 5. What DailySarvam should borrow (pattern only, not copy)
- **India-focused onboarding**: "Made in India, for India" framing plus a list of concrete Indian everyday prompts (plumber, electrician, AC service, Dad's airport pickup) as first-run examples.
- **Follow-up after booking**: keep chasing a pending repair/refund across channels until closed — a natural extension of our booking flow.
- **Call summary → reminders**: a plain-language note of who called and what they wanted, then an automatic reminder — map to js/reminders.js. (Valo's "quiet note" per call is the pattern; their feature, our implementation.)
- **Consent-first posture**: "nothing goes out in your name until you say yes" and "we see only the chats you pick" — cheap trust win in India copy.
