# DailySarvam

The things you keep forgetting every day — tasks to do, spending, money to receive and pay, and
speaking practice — in one place, in your own language, by voice. So work stays remembered, the
money adds up right, and five minutes of learning happens every day.

**DailySarvam** is a free, open-source (AGPL-3.0), voice-first web app in Gujarati, Hindi and
English — built for mobile, opens even without internet. No paid service.

## The four tracks

| Track | The problem it answers | What you get |
|---|---|---|
| **Open Initiative** | An everyday problem that eats time and phone calls | Speak the problem in your own language; it gets solved |
| **Stop Procrastinating** | Half-done work, forgotten duties, missed follow-ups | Every pending task, its date and its person in one place |
| **Save More Money** | Not knowing where the money goes | Spending, budget, dues and a reminder message |
| **Learn a New Skill** | No daily practice, no feedback | Five minutes of speaking practice with a score |

One rule runs through all four: you should never have to learn to use the technology. Say your
need in your own language — the rest should be simple, personal and trustworthy.

![DailySarvam architecture](docs/assets/architecture.svg)

![DailySarvam screens](docs/assets/screens.svg)

## What you can do

- **To do** — many tasks from one sentence, with date and person; mark what is done.
- **Spending** — daily spending, categories, monthly budget, money to receive and to pay, and a reminder message.
- **Share** — one workspace for family, business or an organisation: members, task assignment, weekly account.
- **Learn** — a 5-minute speaking practice every day, with feedback and a score.
- **Services** — speak a problem; vendors are found, called one at a time (demo calls), quotes
  compared and a booking made only after you release your address.

## Sarvam products used

| Product | Model | Where in the code | What it does |
|---|---|---|---|
| Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:19`, `:226` · `js/voice.js:61` | voice → text, mic on every screen |
| Sarvam 105B — chat | `sarvam-105b` | `api/sarvam-proxy.js:20`, `:166` | one sentence → structured commitments (strict JSON), roleplay feedback, payment follow-up draft |
| Bulbul — text to speech | `bulbul:v3` | `api/sarvam-proxy.js:21`, `:248` · `js/voice.js:92` | the app speaks its answers |
| Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:23`, `:264` · `js/sarvam.js:44` | text translation between languages |

All four calls go through `api/sarvam-proxy.js` (Supabase JWT check → 50 calls per user per day →
size limit → masked errors). The API key never reaches the browser.

## Languages

- **UI + voice, end to end:** Gujarati (default), Hindi, English — `i18n/gu.json`, `i18n/hi.json`,
  `i18n/en.json`; the language code is mapped in `js/config.js:15` and sent to Saaras and Bulbul in
  `js/voice.js:61` and `js/voice.js:92`.
- **Voice:** the proxy accepts any Indian language code (`api/sarvam-proxy.js:227`), so Saaras
  covers the 22 Indian languages it supports. Adding one UI language is one `i18n/<code>.json` file
  plus one line in `js/config.js`.
- Today 2 Indian languages (Gujarati, Hindi) plus English work end to end in the UI.

## End-to-end flow

1. 🎤 on any screen → `js/voice.js` records → `api/sarvam-proxy.js` (Saaras) → text
2. `js/commitments.js` (or Sarvam 105B) extracts → confirmation sheet → you confirm → Supabase (RLS)
3. Dashboard, Money, Workspace, Learn and Services read the same `commitments` table
4. Services: hard gates → one vendor call at a time → quote → booking only after you release the address

## How to use

1. Open `index.html` → log in with the code sent to your email.
2. Tap the big 🎤 in the middle → speak or type → check and correct what was understood → only then it saves.
3. **Money** → spending, budget, to receive / to pay, "remind" message.
4. **Workspace** → members, join with a code, assign tasks, weekly account.
5. **Learn** → today's practice, speak your answer, feedback and score.
6. **More** → change language, new workspace, install app, log out.

Try these (say them in Gujarati):

- "કાલે સવારે 10 વાગ્યે મિટિંગ છે, મમ્મીની દવા લેવાની છે અને Plumberને ફોન કરવો છે." → 3 tasks
- "આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું." → 3 expenses, total ₹1,000
- On the Money page, add a payment: `ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending`

## Download

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
python3 -m http.server 8080        # then open http://localhost:8080/index.html
```

No build step, nothing to install. Without any setup the app runs in demo mode (data stays on
that device only).

## Setup (once)

1. Create a new **Supabase** project → run `supabase/migrations/0001_init.sql` in the SQL Editor.
2. Copy **Project URL** and **anon key** from Supabase → Project Settings → API into `js/config.js`.
3. Import this GitHub repo into **Vercel** (Framework: *Other*, build command empty) and add these
   names under Environment Variables:
   - `SARVAM_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
4. Keep Email (OTP) on in Supabase → Authentication, and set the Site URL to your Vercel domain.

`.env.example` lists the variable names only — never commit the values. The same code also runs
on any static host with a self-hosted Supabase.

## License

AGPL-3.0 — see `LICENSE`. Architecture and full specs: `docs/architecture/`.
