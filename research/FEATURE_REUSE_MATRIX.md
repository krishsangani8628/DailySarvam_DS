# Feature reuse matrix (Phase 1)

| DailySarvam feature | Studied in | Licence | What we took | How it exists in DailySarvam | Status |
|---|---|---|---|---|---|
| Voice chain (record → STT → extract → confirm → save) | pipecat | BSD-2-Clause | pipeline order, turn handling | `js/voice.js`, `js/app.js` (openVoiceSheet) | COMPLETE (re-implemented) |
| Family / business workspace roles | OpenFamily | AGPL-3.0-only | role-based membership | `supabase/migrations/0001_init.sql` (`workspace_members`, `is_member`) | COMPLETE |
| Spending categories + monthly budget | finvo | AGPL-3.0 | category + budget model | `js/expenses.js`, `money.html` | COMPLETE |
| Service request lifecycle | ServiceHub | MIT | request → candidate → booking states | `supabase/migrations/0002_service_engine.sql`, `js/service-engine.js` | COMPLETE |
| Quote breakdown | lumiquote | MIT | visit / labour / materials / travel / tax / total | `vendor_quotes` table, quote card in `js/service.js` | COMPLETE |
| Receivable / payable + follow-up | Dolibarr | GPL-3.0 | direction of money, reminder message | `commitments` kind `payment`, `draftFollowup()` in `js/commitments.js` | COMPLETE |
| Family dashboard sections | lifehub | none | layout idea only | `dashboard.html` | pattern only |
| Small-business follow-up | KiranaMate | none (README says MIT) | flow idea only | `business.html` | pattern only |
| Deep user memory | lifehub "brain" | none | idea of stored context | `js/memory.js`, `supabase/migrations/0003_memory.sql` | COMPLETE (own design) |
| Personalized questions | — | — | — | `buildPersonalizedQuestions()` in `js/memory.js` | COMPLETE (own design) |
