# Competitor note: A Wise Home + Wizy AI

Date: 2026-12-26 · Prepared for: DailySarvam · Status: desk research, public sources only
## What it does (verified facts only)

- A Wise Home (AWH) is an Indian family/household management app; Wizy AI is the AI assistant built inside it, not a separate product. Wizy lets a user add an expense, find a document, set a reminder or check who is coming in today by chat or voice (speech-to-text). [1][2][5]
- Modules listed by the company: Documents (secure locker, AI auto-naming/folder, 100+ folders, due-date reminders), Budget/Autobudgeting (budget in under 60 seconds, overspend alerts), Expenses (auto-categorised, family-wide visibility), Bill Payments (electricity, mobile, internet, credit cards, loans, FASTag), Tasks (70+ predefined household tasks, assignable), Calendar (shared family calendar), Staff & Vendors (attendance, leaves, salary calculation, UPI payouts), Location Tracking (consent-based, geofencing), Family Vault (passwords). [1][2][3]
- Savings/finance insight claims on the site: monthly cashflow (expenses, investments, savings in one view), need-want-desire split, "family inflation". [1]
- Document reading: PAN, Aadhaar, voter ID, driving licence, passport, school/college IDs, insurance, utility bills, rent agreements, salary slips, receipts; DigiLocker and Google Drive import, in-app PDF signing. [1][2][5]
- Positioning: "replaces 6-8 different apps"; built for Indian homes; DPDP Act 2023 compliance claimed, AES-256 at rest. [1][3]
- History: launched as HouzeGuru (documents module only), rebranded to A Wise Home around 15 Aug 2026 with five new modules and Wizy AI. [4][6]
## Availability

- iOS and Android only, India-only App Store / Play Store listings; no tablet or desktop version. [1][2]
- Free: company site says up to 8 family members and 10 GB storage on the free tier; FAQ says up to 10 members per household. The two figures conflict — unverified which applies. [1][2]
- English only. Company FAQ: "currently available only in English", regional-language versions planned but "not able to put a timeline to that". [1]
- Scale signal: ~1,040–1,063 Android installs, v1.0.24 last updated 2026-11-27; App Store shows 10 ratings (5.0), developer Lyfebynary 0103 LLP. [5][7]
- Funding, revenue, team size: unverified.
## Overlap with DailySarvam (~45-50% — user estimate, not measured)

- User's 26 Dec 2026 research estimate: ~45–50% overlap on family management and finance — documents, family expenses, budget, bill payments, tasks, shared calendar, staff and vendors, savings insights.
- Confirmed overlap on features: expenses, budget, tasks, shared calendar, staff/vendor roster, savings-style insights. [1][2]
- Shared design pattern: an in-app AI assistant that files an expense or sets a reminder by voice/chat is the same entry point DailySarvam uses. [1]
- The percentage itself is an estimate, not a verified figure.
## Where DailySarvam differs

- Autonomous outbound vendor calling: AWH has no outbound calling; Wizy is inbound chat/voice command inside the app. Whether Wizy places calls on the user's behalf: unverified (no company claim found).
- Negotiation and booking orchestration: not a stated AWH feature. [1][2]
- 10 Indian languages: AWH is English-only with no committed timeline. [1]
- AWH is an in-app assistant that operates the app; DailySarvam's voice-first agent acts outside the app on the user's behalf. (Product positioning claim — to be validated.)
## What DailySarvam should borrow (pattern only)

- Family expense categories: pre-built categories plus needs/wants and capex/opex tagging for per-member, per-category visibility. [1][3]
- Savings insights: a single monthly cashflow view (expenses, investments, savings) with proactive category overspend alerts. [1]
- Shared calendar view: one family timeline with auto-populated due dates, task deadlines and reminders. [1][2]
- Onboarding pattern worth copying: a 5-question budget setup that produces a budget in under a minute. [1][6]
## Current status in DailySarvam

- Expenses module exists at `js/expenses.js`; family workspace is live; weekly report is live. Category taxonomy, savings-insight view and calendar sync are not yet confirmed as built — gap to close.
## Sources

1. https://www.awisehome.app/ · 2. https://www.awisehome.app/pages/faq.html · 3. https://apps.apple.com/in/app/a-wise-home/id6736731069 · 4. https://www.linkedin.com/posts/a-wise-home_awisehome-indianfamilies-homemanagement-activity-7494442653435129857-Grnv · 5. https://storetally.com/android/com.binarybrilliance.hopsys · 6. https://www.linkedin.com/posts/prashant-katiyar-16812620_houzeguru-is-now-a-wise-home-after-11-months-activity-7494454619709018112-v94r · 7. https://chrome-stats.com/d/com.binarybrilliance.hopsys
