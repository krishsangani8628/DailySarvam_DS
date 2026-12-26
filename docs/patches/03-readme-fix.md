# README.md fixes — DailySarvam

Line numbers verified with `grep -n` in the cloned repo: `api/sarvam-proxy.js`, `js/sarvam.js`, `js/voice.js`.

## 1. Sarvam products used — README lines 23–28 (4 rows → 7 rows)

BEFORE
| Product | Model | Where in the code | What it does |
|---|---|---|---|
| Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:19`, `:226` · `js/voice.js:61` | voice → text, mic on every screen |
| Sarvam 105B — chat | `sarvam-105b` | `api/sarvam-proxy.js:20`, `:166` | one sentence → structured commitments (strict JSON), roleplay feedback, payment follow-up draft |
| Bulbul — text to speech | `bulbul:v3` | `api/sarvam-proxy.js:21`, `:248` · `js/voice.js:92` | the app speaks its answers |
| Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:23`, `:264` · `js/sarvam.js:44` | text translation between languages |
AFTER
| Product | Model | Where in the code | What it does |
|---|---|---|---|
| Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:19`, `:242` · `js/sarvam.js:33` · `js/voice.js:61` | voice → text, mic on every screen |
| Sarvam 105B — chat | `sarvam-105b` | `api/sarvam-proxy.js:20`, `:249`, `:310` · `js/sarvam.js:37`, `:58` | one sentence → structured commitments (strict JSON), payment follow-up draft |
| Sarvam 105B conversations | `sarvam-105b-conversations` | `api/sarvam-proxy.js:21`, `:287` · `js/sarvam.js:54` | Learn roleplay feedback and score |
| Bulbul — text to speech | `bulbul:v3` (speaker `shubh`, `:23`) | `api/sarvam-proxy.js:22`, `:254` · `js/sarvam.js:41` · `js/voice.js:92` | the app speaks its answers |
| Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:24`, `:277` · `js/sarvam.js:45` | text translation between languages |
| Sarvam Translate | `sarvam-translate:v1` | `api/sarvam-proxy.js:25`, `:277` · `js/sarvam.js:45` | same translate action when `formal: true` (22 Indian languages) |
| EmbeddingGemma 2 | `embeddinggemma-2` | `api/sarvam-proxy.js:26`, `:303` · `js/sarvam.js:50` | memory search vectors |

## 2. Proxy guard line — README line 30

BEFORE
All four calls go through `api/sarvam-proxy.js` (Supabase JWT check → 50 calls per user per day →
size limit → masked errors). The API key never reaches the browser.
AFTER
All 7 actions (`stt`, `extract`, `tts`, `translate`, `feedback`, `draft`, `embed`) go through
`api/sarvam-proxy.js` (Supabase JWT check → body size limit → 50 calls per user per day →
masked errors). The API key never reaches the browser.

## 3. Languages note — README line 53

BEFORE
- Every language file has the same 228 keys; `tests/i18n.test.js` fails if a language misses a key,
AFTER
- Every language file has the same 241 keys; `tests/i18n.test.js` fails if a language misses a key,

## 4. Setup step 1 — README line 91

BEFORE
1. Create a new **Supabase** project → run `supabase/migrations/0001_init.sql` in the SQL Editor.
AFTER
1. Create a new **Supabase** project → run all four migrations in the SQL Editor, in order:
   `0001_init.sql`, `0002_service_engine.sql`, `0003_memory.sql`, `0004_reminders.sql`.

## 5. End-to-end flow, step 3 — README line 60

BEFORE
3. Dashboard, Money, Workspace, Learn and Services read the same `commitments` table
AFTER
3. Dashboard, Money and Workspace read `commitments`; Learn reads `learning_sessions`; Services
   reads `service_requests`, `vendors`, `vendor_quotes`, `call_attempts` and `bookings`
Reviewer note: the proxy has **7** model-ID constants (lines 19–22 and 24–26), not 6 — `:23` is
`TTS_SPEAKER` (`shubh`), not a model.
