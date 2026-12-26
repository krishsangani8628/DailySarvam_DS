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


## 2026-12-26 21:16 IST — commit a40df32 — message: Updated

What: deep user memory (migration 0003 + js/memory.js) saved only after the user confirms the sheet; personalized questions for missing mandatory fields; research docs for the 8 studied repositories, licence audit, reuse matrix, tech-stack migration, ADRs; third-party notices and dependency licences.

Why: master prompt Phase 1 (repository intelligence) + Phase 5/6 (memory + personalized questions), all re-implemented in the locked stack; no third-party code copied.

### DEPENDENCY_LICENSES.md — NEW file (14 lines)
- 2026-12-26 21:16 IST · `DEPENDENCY_LICENSES.md` · new file added (lines 1–14)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### THIRD_PARTY_NOTICES.md — NEW file (22 lines)
- 2026-12-26 21:16 IST · `THIRD_PARTY_NOTICES.md` · new file added (lines 1–22)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### js/app.js — modified
- 2026-12-26 21:16 IST · `js/app.js` · line 7 (before) → line 8 (after)

  before:
  ```
  ```
  after:
  ```
  import { extractMemory } from './memory.js';
  ```

- 2026-12-26 21:16 IST · `js/app.js` · line 331 (before) → line 332 (after)

  before:
  ```
      openConfirmSheet(items, { source, onSaved: opts.onSaved });
  ```
  after:
  ```
      openConfirmSheet(items, { source, onSaved: opts.onSaved, text: clean });
  ```

- 2026-12-26 21:16 IST · `js/app.js` · line 453 (before) → line 455 (after)

  before:
  ```
  ```
  after:
  ```
        // memory is saved only after the user confirmed the sheet (never from raw voice)
        if (opts.text) {
          try {
            const mems = extractMemory(opts.text);
            if (mems.length) await db.memory.upsert(state.workspace.id, state.user.id, mems);
          } catch { /* memory is best-effort, it must never block the save */ }
        }
  ```

### js/memory.js — NEW file (106 lines)
- 2026-12-26 21:16 IST · `js/memory.js` · new file added (lines 1–106)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### js/supabase.js — modified
- 2026-12-26 21:16 IST · `js/supabase.js` · line 57 (before) → line 58 (after)

  before:
  ```
  ```
  after:
  ```
      memory_items: [],
  ```

- 2026-12-26 21:16 IST · `js/supabase.js` · line 244 (before) → line 246 (after)

  before:
  ```
  ```
  after:
  ```
    /* ---------------------------------------------------------------- deep user memory (0003) */
  
    memory: {
      async list(wsId) {
        const c = await getClient();
        if (!c) return localRead().memory_items.filter((m) => m.workspace_id === wsId);
        const { data, error } = await c.from('memory_items').select('*').eq('workspace_id', wsId).order('updated_at', { ascending: false });
        if (error) throw error;
        return data || [];
      },
      // One row per fact: update the existing (workspace, kind, key) row, else insert.
      async upsert(wsId, userId, items) {
        const c = await getClient();
        if (!c) {
          const d = localRead();
          for (const it of items) {
            const row = d.memory_items.find((m) => m.workspace_id === wsId && m.kind === it.kind && m.key === it.key && (m.user_id || null) === (userId || null));
            if (row) Object.assign(row, it, { updated_at: new Date().toISOString() });
            else d.memory_items.push({ id: localId(), workspace_id: wsId, user_id: userId || null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), value: {}, source: 'text', ...it });
          }
          localWrite(d);
          return items.length;
        }
        let saved = 0;
        for (const it of items) {
          const row = { workspace_id: wsId, user_id: userId || null, kind: it.kind, key: it.key, text_value: it.text_value, confidence: it.confidence || 0.8, source: it.source || 'text' };
          let q = c.from('memory_items').select('id').eq('workspace_id', wsId).eq('kind', it.kind).eq('key', it.key);
          q = userId ? q.eq('user_id', userId) : q.is('user_id', null);
          const { data: found } = await q.limit(1);
          if (found && found.length) {
            const { error } = await c.from('memory_items').update(row).eq('id', found[0].id);
            if (error) throw error;
          } else {
            const { error } = await c.from('memory_items').insert(row);
            if (error) throw error;
          }
          saved += 1;
        }
        return saved;
      }
    },
  
  ```

### research/ARCHITECTURE_DECISIONS.md — NEW file (16 lines)
- 2026-12-26 21:16 IST · `research/ARCHITECTURE_DECISIONS.md` · new file added (lines 1–16)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### research/FEATURE_REUSE_MATRIX.md — NEW file (14 lines)
- 2026-12-26 21:16 IST · `research/FEATURE_REUSE_MATRIX.md` · new file added (lines 1–14)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### research/LICENSE_AUDIT.md — NEW file (22 lines)
- 2026-12-26 21:16 IST · `research/LICENSE_AUDIT.md` · new file added (lines 1–22)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### research/REPOSITORY_ANALYSIS.md — NEW file (23 lines)
- 2026-12-26 21:16 IST · `research/REPOSITORY_ANALYSIS.md` · new file added (lines 1–23)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### research/TECH_STACK_MIGRATION.md — NEW file (30 lines)
- 2026-12-26 21:16 IST · `research/TECH_STACK_MIGRATION.md` · new file added (lines 1–30)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### service-worker.js — modified
- 2026-12-26 21:16 IST · `service-worker.js` · line 2 (before) → line 2 (after)

  before:
  ```
  const VERSION = 'ds-shell-v5';
  ```
  after:
  ```
  const VERSION = 'ds-shell-v6';
  ```

- 2026-12-26 21:16 IST · `service-worker.js` · line 9 (before) → line 9 (after)

  before:
  ```
    '/js/service.js', '/js/service-engine.js',
  ```
  after:
  ```
    '/js/service.js', '/js/service-engine.js', '/js/memory.js',
  ```

### supabase/migrations/0003_memory.sql — NEW file (55 lines)
- 2026-12-26 21:16 IST · `supabase/migrations/0003_memory.sql` · new file added (lines 1–55)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### tests/memory.test.js — NEW file (78 lines)
- 2026-12-26 21:16 IST · `tests/memory.test.js` · new file added (lines 1–78)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

