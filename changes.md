# changes.md — end-to-end change log

Every change is listed with: date/time (IST) · file · line numbers · the previous code (before) · the replacement code (after).

## 2026-12-26 21:10 IST — commit 07b639a — message: Updated

What: 10 Indian languages + English end to end (UI text, voice input, voice output); vendor search now sends the Supabase JWT to the Python function; architecture pack removed from the repo (kept in the Knowledge Base); README updated.

Why: hackathon points — Indian languages (2 per language, up to 10) and a proper frontend↔backend connection; architecture must not live in the repo.

### README.md — modified
- 2026-12-26 21:10 IST · `README.md` · line 10 (before) → line 9 (after)

  before:
  ```
  ![DailySarvam architecture](docs/assets/architecture.svg)
  
  ```
  after:
  ```
  ```

- 2026-12-26 21:10 IST · `README.md` · line 37 (before) → line 35 (after)

  before:
  ```
  - **UI + voice, end to end:** Gujarati (default), Hindi, English — `i18n/gu.json`, `i18n/hi.json`,
    `i18n/en.json`; the language code is mapped in `js/config.js:15` and sent to Saaras and Bulbul in
    `js/voice.js:61` and `js/voice.js:92`.
  - **Voice:** the proxy accepts any Indian language code (`api/sarvam-proxy.js:227`), so Saaras
    covers the 22 Indian languages it supports. Adding one UI language is one `i18n/<code>.json` file
    plus one line in `js/config.js`.
  - Today 2 Indian languages (Gujarati, Hindi) plus English work end to end in the UI.
  ```
  after:
  ```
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
  - Every language file has the same 228 keys; `tests/i18n.test.js` fails if a language misses a key,
    a placeholder or a voice code.
  ```

- 2026-12-26 21:10 IST · `README.md` · line 94 (before) → line 105 (after)

  before:
  ```
  AGPL-3.0 — see `LICENSE`. Architecture and full specs: `docs/architecture/`.
  ```
  after:
  ```
  AGPL-3.0 — see `LICENSE`.
  ```

### docs/architecture/AGENTS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/AGENTS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/FILE_INDEX.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/FILE_INDEX.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/MASTER_ARCHITECTURE.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/MASTER_ARCHITECTURE.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/PROJECT-BRIEF.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/PROJECT-BRIEF.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/README.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/README.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/THEME-SPEC.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/THEME-SPEC.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/config/.env.example — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/config/.env.example` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/db/001_initial_schema.sql — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/db/001_initial_schema.sql` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/db/002_daily_life_modules.sql — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/db/002_daily_life_modules.sql` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/00_SOURCE_INPUTS_AND_DECISIONS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/00_SOURCE_INPUTS_AND_DECISIONS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/01_OPEN_INITIATIVE_TRACK.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/01_OPEN_INITIATIVE_TRACK.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/02_PRODUCT_REQUIREMENTS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/02_PRODUCT_REQUIREMENTS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/03_END_TO_END_ARCHITECTURE.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/03_END_TO_END_ARCHITECTURE.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/04_SERVICE_EXECUTION_STATE_MACHINE.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/04_SERVICE_EXECUTION_STATE_MACHINE.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/05_VENDOR_DISCOVERY_AND_MATCHING.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/05_VENDOR_DISCOVERY_AND_MATCHING.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/06_SARVAM_INTEGRATION_MAP.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/06_SARVAM_INTEGRATION_MAP.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/07_AGENT_PROMPTS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/07_AGENT_PROMPTS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/08_API_CONTRACTS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/08_API_CONTRACTS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/09_SECURITY_PRIVACY_COMPLIANCE.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/09_SECURITY_PRIVACY_COMPLIANCE.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/10_DEPLOYMENT_OPERATIONS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/10_DEPLOYMENT_OPERATIONS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/11_TEST_PLAN.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/11_TEST_PLAN.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/12_48_HOUR_BUILD_ROADMAP.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/12_48_HOUR_BUILD_ROADMAP.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/13_ASSUMPTIONS_AND_OPEN_DECISIONS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/13_ASSUMPTIONS_AND_OPEN_DECISIONS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/14_DEMO_SCRIPT.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/14_DEMO_SCRIPT.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/15_ARCHITECTURE_REFERENCE_LINKS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/15_ARCHITECTURE_REFERENCE_LINKS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/16_SCREEN_MAP.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/16_SCREEN_MAP.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/17_EVENT_CATALOG_AND_DATA_FLOWS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/17_EVENT_CATALOG_AND_DATA_FLOWS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/18_FAILURE_MODES_AND_RECOVERY.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/18_FAILURE_MODES_AND_RECOVERY.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/19_COST_MODEL_AND_USAGE_GUARDS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/19_COST_MODEL_AND_USAGE_GUARDS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/20_VENDOR_QUESTION_LIBRARY.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/20_VENDOR_QUESTION_LIBRARY.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/21_IMPLEMENTATION_CHECKLIST.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/21_IMPLEMENTATION_CHECKLIST.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/22_TECHNICAL_DECISIONS.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/22_TECHNICAL_DECISIONS.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/docs/23_DATA_MODEL_AND_ERD.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/docs/23_DATA_MODEL_AND_ERD.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/source-originals/knowledge_PROJECT-BRIEF.md.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/source-originals/knowledge_PROJECT-BRIEF.md.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/source-originals/knowledge_THEME-SPEC.md.md — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/source-originals/knowledge_THEME-SPEC.md.md` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/architecture/ui/tokens.css — DELETED file
- 2026-12-26 21:10 IST · `docs/architecture/ui/tokens.css` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### docs/assets/architecture.svg — DELETED file
- 2026-12-26 21:10 IST · `docs/assets/architecture.svg` · deleted (architecture doc moved out of the repo — kept in the Knowledge Base pack)

### i18n/bn.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/bn.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/kn.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/kn.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/ml.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/ml.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/mr.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/mr.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/or.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/or.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/pa.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/pa.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/ta.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/ta.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### i18n/te.json — NEW file (230 lines)
- 2026-12-26 21:10 IST · `i18n/te.json` · new file added (lines 1–230)
- before: (file did not exist)
- after: new file, same 228 keys as `i18n/gu.json`, values translated into the language; placeholders {pct}, {amt}, {email} and ₹ amounts kept unchanged.

### js/config.js — modified
- 2026-12-26 21:10 IST · `js/config.js` · line 13 (before) → line 13 (after)

  before:
  ```
  export const LANGS = ['gu', 'hi', 'en'];
  export const LANG_NAMES = { gu: 'ગુજરાતી', hi: 'हिंदी', en: 'English' };
  export const LANG_BCP = { gu: 'gu-IN', hi: 'hi-IN', en: 'en-IN' };
  ```
  after:
  ```
  // 10 Indian languages + English. Order = order in the language picker.
  export const LANGS = ['gu', 'hi', 'bn', 'ta', 'te', 'mr', 'kn', 'ml', 'pa', 'or', 'en'];
  export const LANG_NAMES = {
    gu: 'ગુજરાતી', hi: 'हिंदी', bn: 'বাংলা', ta: 'தமிழ்', te: 'తెలుగు', mr: 'मराठी',
    kn: 'ಕನ್ನಡ', ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', or: 'ଓଡ଼ିଆ', en: 'English'
  };
  // BCP-47 codes used by Saaras (STT) and Bulbul (TTS). Odia is od-IN in the Sarvam API.
  export const LANG_BCP = {
    gu: 'gu-IN', hi: 'hi-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN',
    kn: 'kn-IN', ml: 'ml-IN', pa: 'pa-IN', or: 'od-IN', en: 'en-IN'
  };
  ```

### js/service-engine.js — modified
- 2026-12-26 21:10 IST · `js/service-engine.js` · line 250 (before) → line 250 (after)

  before:
  ```
  export async function remoteScreen(request, vendors) {
  ```
  after:
  ```
  export async function remoteScreen(request, vendors, token) {
  ```

- 2026-12-26 21:10 IST · `js/service-engine.js` · line 251 (before) → line 252 (after)

  before:
  ```
  ```
  after:
  ```
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`; // the Python function verifies the Supabase JWT
  ```

- 2026-12-26 21:10 IST · `js/service-engine.js` · line 254 (before) → line 256 (after)

  before:
  ```
        headers: { 'Content-Type': 'application/json' },
  ```
  after:
  ```
        headers,
  ```

### js/service.js — modified
- 2026-12-26 21:10 IST · `js/service.js` · line 6 (before) → line 6 (after)

  before:
  ```
  import { db } from './supabase.js';
  ```
  after:
  ```
  import { db, getAccessToken } from './supabase.js';
  ```

- 2026-12-26 21:10 IST · `js/service.js` · line 215 (before) → line 215 (after)

  before:
  ```
        const { candidates, via } = await remoteScreen(req, vendors);
  ```
  after:
  ```
        const { candidates, via } = await remoteScreen(req, vendors, await getAccessToken());
  ```

### service-worker.js — modified
- 2026-12-26 21:10 IST · `service-worker.js` · line 2 (before) → line 2 (after)

  before:
  ```
  const VERSION = 'ds-shell-v4';
  ```
  after:
  ```
  const VERSION = 'ds-shell-v5';
  ```

- 2026-12-26 21:10 IST · `service-worker.js` · line 10 (before) → line 10 (after)

  before:
  ```
    '/i18n/gu.json', '/i18n/hi.json', '/i18n/en.json',
  ```
  after:
  ```
    '/i18n/gu.json', '/i18n/hi.json', '/i18n/en.json', '/i18n/bn.json', '/i18n/ta.json',
    '/i18n/te.json', '/i18n/mr.json', '/i18n/kn.json', '/i18n/ml.json', '/i18n/pa.json', '/i18n/or.json',
  ```

### tests/i18n.test.js — modified
- 2026-12-26 21:10 IST · `tests/i18n.test.js` · line 9 (before) → line 9 (after)

  before:
  ```
  const langs = ['gu', 'hi', 'en'];
  ```
  after:
  ```
  const langs = fs.readdirSync(path.join(root, 'i18n')).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
  ```

- 2026-12-26 21:10 IST · `tests/i18n.test.js` · line 12 (before) → line 12 (after)

  before:
  ```
  test('i18n: gu/hi/en carry the same keys and every value is a non-empty string', () => {
  ```
  after:
  ```
  test('i18n: all languages carry the same keys and every value is a non-empty string', () => {
  ```

- 2026-12-26 21:10 IST · `tests/i18n.test.js` · line 14 (before) → line 14 (after)

  before:
  ```
    for (const l of ['hi', 'en']) assert.deepEqual(Object.keys(dicts[l]).sort(), guKeys, l);
  ```
  after:
  ```
    assert.ok(langs.length >= 11, `expected at least 11 languages, saw ${langs.length}`);
    for (const l of langs) assert.deepEqual(Object.keys(dicts[l]).sort(), guKeys, l);
  ```

- 2026-12-26 21:10 IST · `tests/i18n.test.js` · line 22 (before) → line 24 (after)

  before:
  ```
  ```
  after:
  ```
  test('i18n: every language in config.js LANGS has a file, a name and a BCP-47 voice code', async () => {
    const { LANGS, LANG_NAMES, LANG_BCP } = await import('../js/config.js');
    const indian = LANGS.filter((l) => l !== 'en');
    assert.ok(indian.length >= 10, `expected 10 Indian languages, saw ${indian.length}`);
    for (const l of LANGS) {
      assert.ok(fs.existsSync(path.join(root, `i18n/${l}.json`)), `i18n/${l}.json missing`);
      assert.ok(LANG_NAMES[l], `LANG_NAMES.${l} missing`);
      assert.match(LANG_BCP[l] || '', /^[a-z]{2}-IN$/, `LANG_BCP.${l}`);
    }
    assert.equal(LANG_BCP.or, 'od-IN'); // Sarvam uses od-IN for Odia
  });
  
  ```

- 2026-12-26 21:10 IST · `tests/i18n.test.js` · line 49 (before) → line 62 (after)

  before:
  ```
      for (const l of ['hi', 'en']) assert.equal(ph(dicts[l][k]), ph(dicts.gu[k]), `${l}:${k}`);
  ```
  after:
  ```
      for (const l of langs) assert.equal(ph(dicts[l][k]), ph(dicts.gu[k]), `${l}:${k}`);
  ```

