# DailySarvam

**Free, open-source, voice-first everyday-life web app** — સામાન્ય વ્યક્તિ પોતાની ભાષામાં બોલીને
જવાબદારીઓ (DO), ખર્ચ (SAVE), payments અને શેર કરવાનું કામ (SHARE) અને શીખવાનું (LEARN) એક જ
જગ્યાએ ગોઠવે.

- License: **AGPL-3.0** (LICENSE જુઓ)
- ભાષાઓ: ગુજરાતી (default), हिंदी, English · voice input 10 ભારતીય ભાષાઓ (Saaras)
- ખર્ચ: **₹0** — Vercel Hobby + Supabase Free + GitHub Free + Sarvam credits

---

## 1. શું છે અંદર (એક જ core engine)

એક `commitments` table ચારેય capabilities ચલાવે છે:

| Capability | `kind` | શું કરે |
|---|---|---|
| DO | `task` | voice/text થી જવાબદારી, due date, વ્યક્તિ, સોંપણી, પૂરું કરવું |
| SAVE | `expense` / `payment` | રોજનો ખર્ચ, કેટેગરી, બજેટ, લેવાના-આપવાના, follow-up draft |
| SHARE | `task` (workspace) | પરિવાર / બિઝનેસ / સંસ્થા — સભ્યો, સોંપણી, સાપ્તાહિક હિસાબ |
| LEARN | `practice` + `learning_sessions` | રોજ 5 મિનિટનો voice roleplay + ફીડબેક + સ્કોર |

**Voice chain:** MediaRecorder → `/api/sarvam-proxy` (Saaras `saaras:v4` STT) → 105B (`sarvam-105b`)
extract → **confirmation sheet (હા/ના/સુધારો)** → પછી જ Supabase insert.
Fallback હંમેશા: browser SpeechRecognition → સાદું text input.
TTS: Bulbul (`bulbul:v3`) → fallback `speechSynthesis`.
**Voice-extracted data ક્યારેય auto-save નથી થતું.**

---

## 2. Locked stack

- **HTML + CSS + Vanilla JS (ES modules)** — કોઈ framework, કોઈ build step, ZERO npm dependencies
- **PWA** — `manifest.json` + `service-worker.js` (cached shell, network-first API, offline queue)
- **Supabase** — Auth (email OTP) + Postgres + **RLS દરેક table પર**
- **Vercel Hobby** — static + `/api/sarvam-proxy.js` (Sarvam key ફક્ત અહીં)
- **Sarvam APIs** — Saaras (STT), Sarvam 105B (extract / feedback / draft), Bulbul (TTS), Mayura (translate)

---

## 3. Folder structure

```
index.html            landing + login (email OTP)
dashboard.html        આજનું: commitments + spending summary + 🎤
money.html            ખર્ચ, બજેટ, receivable/payable, follow-up
family.html           family workspace (સભ્યો, સોંપણી, સાપ્તાહિક હિસાબ)
business.html         business workspace + payment follow-ups
organisation.html     organisation weekly accountability
learn.html            5-min roleplay
more.html             ભાષા, વર્કસ્પેસ બનાવો/જોડાઓ, install, about, logout
css/  style.css · dashboard.css · mobile.css
js/   config.js · app.js · supabase.js · voice.js · sarvam.js · commitments.js
      expenses.js · workspace.js · learning.js · i18n.js
i18n/ gu.json · hi.json · en.json
api/  sarvam-proxy.js
supabase/migrations/0001_init.sql
tests/ commitments.test.js · expenses.test.js · quota.test.js
learn-content/lessons.json
manifest.json · service-worker.js · icons/ · .env.example · LICENSE · package.json
```

---

## 4. ચાલુ કરવા (setup)

### 4.1 ડેમો મોડ (કંઈ સેટ કર્યા વગર, 30 સેકન્ડ)

```bash
python3 -m http.server 8080
# બ્રાઉઝર: http://localhost:8080/index.html
```
Supabase configured ના હોય તો એપ **local demo mode** માં ચાલે છે: ડેટા ફક્ત આ ડિવાઇસના
localStorage માં સચવાય છે અને extraction deterministic local rules થી થાય છે.
આ જ રીતે acceptance utterances ટેસ્ટ કરી શકાય.

### 4.2 પૂરું setup (MANUAL ACTIONS — એક વાર)

1. **Supabase project બનાવો** (free tier) → SQL Editor માં `supabase/migrations/0001_init.sql`
   ની આખી ફાઇલ ચલાવો. (તે tables, indexes, RLS policies, signup trigger અને 2 RPC બનાવે છે.)
2. Supabase → Project Settings → API માંથી **Project URL** અને **anon public key** લો.
3. `js/config.js` માં `SUPABASE_URL` અને `SUPABASE_ANON_KEY` ભરો (આ public values છે).
   ⚠️ `service_role` key ક્યારેય નહીં.
4. **Vercel**: GitHub repo import કરો (Framework: *Other*, Build command: ખાલી, Output: root).
   Settings → Environment Variables માં ઉમેરો:
   - `SARVAM_API_KEY` (server-only)
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
5. Vercel → deploy. PR = preview, main = production.
6. Supabase → Authentication → Providers → Email (OTP) ચાલુ રાખો; Site URL માં Vercel domain નાખો.

### 4.3 NGO / self-host

એ જ code કોઈપણ static host પર + self-hosted Supabase સાથે ચાલે છે: `js/config.js` માં
તમારા Supabase URL/key નાખો, `0001_init.sql` ચલાવો, અને `/api/sarvam-proxy.js` ને
તમારા Node host પર ચલાવો (env variables એ જ). બીજું કંઈ બદલવાનું નથી.

---

## 5. Baseline (દરેક wave પછી આ જ ચલાવો)

```bash
npm run check        # node --check દરેક .js પર
npm test             # node --test tests/  (zero dependency)
```
અત્યારે: **node --check 12/12 ફાઇલો પાસ, tests 22/22 પાસ.**

---

## 6. Acceptance utterances (demo fixtures — પાસ થવા જ જોઈએ)

| # | Utterance | અપેક્ષા |
|---|---|---|
| 1 | "કાલે સવારે 10 વાગ્યે મિટિંગ છે, મમ્મીની દવા લેવાની છે અને Plumberને ફોન કરવો છે." | 3 task commitments, પહેલીનું due_at કાલે 10:00, person મમ્મી / Plumber, confirmation પછી save |
| 2 | "આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું." | 3 expenses, કુલ ₹1,000, કેટેગરી groceries/fuel/food; ₹350 ઘરનો સામાન ઉમેરો તો ₹1,350 |
| 3 | "ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending" (money પેજ → New payment) | follow-up draft બને; "ચુકવણી થઈ" → status verified |
| 4 | Family workspace: સભ્યને task assign → ફક્ત તેને જ દેખાય | RLS: બીજા workspace ને નહીં |
| 5 | Learn: 5-min roleplay → feedback + score save | `learning_sessions` માં row |

Utterances 1, 2, 3 નું logic `tests/commitments.test.js` અને `tests/expenses.test.js` માં
automated છે. 4 (RLS) અને 5 (Learn) manual smoke છે — નીચે.

---

## 7. Manual smoke checklist (ગુજરાતી)

- [ ] `index.html` ખૂલે, ભાષા બદલાય (gu/hi/en), login (Supabase) અથવા ડેમો મોડમાં સીધું dashboard
- [ ] Dashboard: 🎤 દબાવો → બોલો/લખો → **confirmation sheet** આવે → સુધારો → સેવ → યાદીમાં દેખાય
- [ ] Money: ખર્ચ ઉમેરો → આજનો કુલ સાચો; બજેટ સેટ કરો → progress દેખાય
- [ ] Money → New payment → પેમેન્ટ ઉમેરો → follow-up draft → copy / WhatsApp link
- [ ] Payment પર "ચુકવણી થઈ — ચકાસ્યું" → status verified, યાદીમાંથી જાય
- [ ] More → નવું family workspace બનાવો → invite code બીજા એકાઉન્ટથી join → task assign → બીજા એકાઉન્ટને જ દેખાય
- [ ] Learn: scenario વાંચો/સાંભળો → જવાબ બોલો → ફીડબેક + સ્કોર → progress વધે
- [ ] Offline: Wi-Fi બંધ કરો → banner દેખાય → સેવ કરો → ઓનલાઇન થતાં queue flush થાય
- [ ] Keyboard: Tab થી બધું પહોંચી શકાય, focus ring દેખાય, mic status aria-live છે
- [ ] PWA: બ્રાઉઝરમાં "Install app" / "Add to Home screen"

---

## 8. Security baseline

- `SARVAM_API_KEY` ફક્ત Vercel env માં; ફક્ત `api/sarvam-proxy.js` વાપરે. Repo/frontend માં ક્યારેય નહીં.
- Proxy: `Authorization: Bearer <supabase JWT>` verify → per-user daily quota (`api_usage`, 50 calls/day) →
  input size limit (text 4000 chars, audio 2 MB) → Sarvam call → **masked errors**. Unauthenticated = 401.
- Audio server પર store થતું નથી; PII logs માં નથી.
- RLS દરેક table પર: `is_member(workspace_id)` અથવા `user_id = auth.uid()`.
- `service_role` key ક્યાંય વપરાતી નથી.

---

## 9. HEAL + schedule

- HEAL દિવસમાં 5 વખત (06:00, 10:00, 14:00, 18:00, 22:00 IST). દરેક run માં Supabase ને હલકો
  ping (free project 7 દિવસ inactive રહે તો pause થાય છે).
- Documentation ગુજરાતીમાં: `KRIYA.md`, `SOLUTION.md`, `HEAL-LOG.md` (KRIYA/SOLUTION/HEAL modes માં બને છે).

---

## 10. English quick start

```bash
# demo mode (no backend)
python3 -m http.server 8080   # open http://localhost:8080

# baseline
npm run check && npm test
```

Full setup: create a Supabase project, run `supabase/migrations/0001_init.sql`, paste the project
URL + anon key into `js/config.js`, then import the repo into Vercel (Framework: Other) and add
`SARVAM_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` as environment variables. No build step,
no dependencies, ₹0. License AGPL-3.0.

---

## 11. Credits

- AI: [Sarvam AI](https://www.sarvam.ai) — Saaras (STT), Sarvam 105B (chat), Bulbul (TTS), Mayura (translate)
- Fonts: Noto Sans Gujarati, Inter (Google Fonts, OFL)
