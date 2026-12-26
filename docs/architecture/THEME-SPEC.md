# THEME SPEC — DailySarvam Web Application

> The uploaded theme file contained placeholders only. The values below are a proposed baseline for the UI team, not user-confirmed brand guidelines. Keep tokens centralized so they can be changed without redesigning components.

- **Theme name / mood:** Calm, trustworthy, warm-light productivity interface; human, approachable, voice-first; avoid a flashy “AI dashboard” look.
- **Primary colour:** `#2457C5` (clear action blue; proposed).
- **Secondary / accent:** `#0B7163` (positive action / confirmation teal; proposed).
- **Warning / error:** `#A15C00` / `#B42318` (proposed accessible semantic colours).
- **Background / surface:** app background `#F5F7FB`; card surface `#FFFFFF`; secondary surface `#EEF2F7`; text `#172033`; muted text `#586579`.
- **Typography:** Heading `Inter` with Gujarati fallback `Noto Sans Gujarati`; body `Inter`, `Noto Sans Gujarati`, system sans-serif. Do not rely on a Latin-only font for Gujarati.
- **Layout:** Desktop application shell with collapsible left sidebar + top status bar + main workspace. Mobile-first voice home with one prominent “Speak / Start request” control, active-work timeline and bottom navigation. Tablet uses compact sidebar/drawer.
- **Primary navigation:** Home / Speak, My Requests, Calls & Vendors, Bookings, Commitments, Expenses, Family / Workspace, Learning, Reports, Settings.
- **Core components:** voice capture button, language selector, request confirmation card, status timeline, vendor candidate card, budget/experience chips, call-in-progress panel, quote breakdown, booking confirmation, transcript/audio player, file list, reminders, expense entry, empty/error states.
- **Dark mode:** Yes, optional. Ship light mode first; implement semantic CSS variables for dark mode in a later pass.
- **Reference direction:** Calm consumer productivity apps and modern service operations consoles. No reference URLs or screenshots were provided in the source files; exact visual reference is TBD.
- **Accessibility (required):** WCAG 2.2 AA target; minimum text contrast 4.5:1 (3:1 for large text/UI graphical objects where applicable); keyboard navigation; visible focus ring; touch targets at least 44×44 CSS px; semantic labels; alt text for meaningful images; do not use colour alone for status; support reduced motion; announce async call state changes to assistive technology.
- **Responsive breakpoints:** Mobile 360px, tablet 768px, desktop 1280px. Verify 360px, 390px, 768px, 1024px, 1280px and 1440px widths.
- **Voice-first interaction:** The microphone control must be visible without scrolling. Provide text fallback and editable transcription/requirements before any outbound call.
- **Trust UI:** Clearly show what the agent will do, who it will contact, which user data will be shared, the spending cap and the auto-booking permissions before execution.
- **Call progress UI:** Show one active vendor call only, current candidate, call state, elapsed time, stop button, queued vendors count and the next decision. Never visually imply concurrent calls.
- **Privacy UI:** Exact address must appear masked by default. Reveal it only in the final booking-confirmation step or after explicit user approval.
- **Design token implementation:** CSS custom properties in `src/styles/tokens.css`; components must not hard-code colour values.
