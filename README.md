# DailySarvam

The things you keep forgetting every day — tasks to do, spending, money to receive and pay, and
speaking practice — in one place, in your own language, by voice. So work stays remembered, the
money adds up right, and five minutes of learning happens every day.

**DailySarvam** is a free, open-source (AGPL-3.0), voice-first web app in Gujarati, Hindi and
English — built for mobile, opens even without internet. No paid service.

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
| Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:19`, `:242` · `js/voice.js:61` | voice → text, mic on every screen |
| Sarvam 105B — chat | `sarvam-105b` | `api/sarvam-proxy.js:20`, `:173` | one sentence → structured commitments (strict JSON), roleplay feedback, payment follow-up draft |
| Bulbul — text to speech | `bulbul:v3` | `api/sarvam-proxy.js:22`, `:254` · `js/voice.js:92` | the app speaks its answers |
| Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:24`, `:270` · `js/sarvam.js:44` | text translation between languages |
| EmbeddingGemma 2 — embeddings | `embeddinggemma-2` | `api/sarvam-proxy.js:26`, `:300` · `js/sarvam.js:49` | memory ranking helper (keyword rank stays the default) |

All Sarvam calls go through `api/sarvam-proxy.js` (Supabase JWT check → 50 calls per user per day →
size limit → masked errors). The API key never reaches the browser.

## Languages

**10 Indian languages + English, end to end** (UI text, voice input and voice output):

| Language | File | Voice code |
|---|---|---|
| Gujarati (default) | `i18n/gu.json` | `gu-IN` |
| Hindi | `i18n/hi.json` | `hi-IN` |
| Bengali | `i18n/bn.json` | `bn-IN` |
| Tamil | `i18n/ta.json` | `ta-IN` |
| Telugu | `i18n/te.json` | `te-IN` |
| Marathi | `i18n/mr.json` | `mr-IN` |
| Kannada | `i18n/kn.json` | `kn-IN` |
| Malayalam | `i18n/ml.json` | `ml-IN` |
| Punjabi | `i18n/pa.json` | `pa-IN` |
| Odia | `i18n/or.json` | `od-IN` |
| English | `i18n/en.json` | `en-IN` |

- Language list, names and voice codes: `js/config.js` (`LANGS`, `LANG_NAMES`, `LANG_BCP`).
- The chosen code is sent to Saaras (speech to text) and Bulbul (text to speech) in `js/voice.js`.
- Every language file has the same 241 keys; `tests/i18n.test.js` fails if a language misses a key,
  a placeholder or a voice code.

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

AGPL-3.0 — see `LICENSE`.
