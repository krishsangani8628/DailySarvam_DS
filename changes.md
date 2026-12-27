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


## 2026-12-26 21:22 IST — commit 557d13b — message: Updated

What: in-app reminders (migration 0004 + js/reminders.js) created for every task with a due date, a due-reminder card on the dashboard with Done/Snooze(30 min), a memory screen on the More page with Forget, vendor source chip, personalized-questions card on the Services page, 13 new i18n keys in all 11 languages, service worker v7.

Why: master prompt Phase 4 (tasks + reminders) and Phase 6 (personalized questions); continue the build in the locked stack.

### i18n/bn.json — modified
- 2026-12-26 21:22 IST · `i18n/bn.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "আপনার দৈনন্দিন জীবনের স্মৃতি — বলুন, গুছিয়ে নিন, শেষ করুন।",
    "save": "সেভ করুন",
    "cancel": "বাতিল করুন",
    "close": "বন্ধ করুন",
    "delete": "মুছে ফেলুন",
    "edit": "সম্পাদনা করুন",
    "add": "যোগ করুন",
    "back": "পিছনে",
    "loading": "লোড হচ্ছে…",
    "retry": "আবার চেষ্টা করুন",
    "copy": "কপি করুন",
    "copied": "কপি হয়েছে",
    "logout": "লগ আউট",
    "login": "লগইন",
    "language": "ভাষা",
    "workspace": "ওয়ার্কস্পেস",
    "name": "নাম",
    "amount": "টাকা",
    "date": "তারিখ",
    "person": "ব্যক্তি",
    "status": "অবস্থা",
    "title": "শিরোনাম",
    "today": "আজ",
    "this_week": "এই সপ্তাহ",
    "demo_mode": "ডেমো মোড — Supabase সেট করা হয়নি, ডেটা শুধু এই ডিভাইসেই থাকে।",
    "offline": "ইন্টারনেট নেই — পড়া যাবে, নতুন কিছু সেভ হবে আবার অনলাইন হলে।",
    "online_again": "আবার অনলাইন — বাকিটা সেভ হয়ে গেছে।",
    "error_generic": "কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।",
    "processing": "প্রক্রিয়া চলছে…",
    "yes": "হ্যাঁ",
    "no": "না",
    "none": "কিছুই না",
    "landing_title": "DailySarvam",
    "landing_sub": "বলুন বা লিখুন — দায়িত্ব, খরচ, পেমেন্ট আর শেখা এক জায়গায়।",
    "cta_login": "শুরু করুন",
    "email_label": "ইমেল",
    "email_placeholder": "name@example.com",
    "send_link": "লগইন লিংক / কোড পাঠান",
    "link_sent": "ইমেলে কোড পাঠানো হয়েছে — নিচে লিখুন।",
    "otp_label": "ইমেলে আসা কোড",
    "verify_otp": "যাচাই করে এগিয়ে যান",
    "signed_in_as": "লগইন: {email}",
    "demo_note": "Supabase কনফিগার না করেও ডেমো মোডে অ্যাপ চলবে।",
    "f_do_t": "করণীয় (DO)",
    "f_do_d": "এক বাক্য থেকেই অনেক দায়িত্ব — তারিখ আর ব্যক্তি সহ।",
    "f_save_t": "খরচ (SAVE)",
    "f_save_d": "দৈনিক খরচ, বাজেট, নেওয়া-দেওয়ার পেমেন্ট।",
    "f_share_t": "ভাগ করুন (SHARE)",
    "f_share_d": "পরিবার, ব্যবসা বা প্রতিষ্ঠান — এক ওয়ার্কস্পেস, সাপ্তাহিক হিসাব।",
    "f_learn_t": "শিখুন (LEARN)",
    "f_learn_d": "প্রতিদিন 5 মিনিটের voice roleplay + ফিডব্যাক + স্কোর।",
    "nav_home": "হোম",
    "nav_money": "টাকা",
    "nav_workspace": "ওয়ার্কস্পেস",
    "nav_learn": "শিখুন",
    "nav_more": "আরও",
    "nav_main": "মূল নেভিগেশন",
    "nav_mic": "বলে যোগ করুন",
    "mic_title": "বলুন বা লিখুন",
    "mic_hint": "এক বাক্যেই সব বলুন — অ্যাপ নিজেই দায়িত্ব আর খরচ আলাদা করবে।",
    "mic_record_start": "রেকর্ড করুন",
    "mic_record_stop": "বন্ধ করুন",
    "mic_listening": "শুনছে…",
    "mic_processing": "প্রক্রিয়া চলছে…",
    "mic_done": "হয়ে গেছে",
    "mic_error": "আওয়াজ বোঝা যায়নি — নিচে লিখে দিন।",
    "mic_type_instead": "লিখে বলুন",
    "mic_process": "এগিয়ে যান",
    "mic_example": "উদাহরণ: কাল সকাল 10টায় মিটিং আছে, Plumber কে ফোন করতে হবে।",
    "confirm_title": "ঠিক আছে? তারপর সেভ করুন",
    "confirm_hint": "ভুল শুনে থাকলে এখানেই ঠিক করে নিন।",
    "confirm_save_all": "সব ঠিক আছে — সেভ করুন",
    "confirm_add_row": "একটা লাইন যোগ করুন",
    "confirm_empty": "কিছু পাওয়া যায়নি — আবার লিখুন।",
    "confirm_saved": "সেভ হয়ে গেছে",
    "confirm_queued": "অফলাইনে আছে — অনলাইন হলে সেভ হবে।",
    "home_title": "আজকের",
    "home_tasks": "আজকের দায়িত্ব",
    "home_spending": "আজকের খরচ",
    "home_budget_left": "বাজেট বাকি",
    "home_empty_title": "আজ কিছু নেই",
    "home_empty_example": "নিচের 🎤 চেপে বলুন — অ্যাপ নিজেই গুছিয়ে দেবে।",
    "home_overdue": "সময় পেরিয়েছে",
    "home_upcoming": "আসন্ন",
    "home_weekly": "এই সপ্তাহের সারাংশ",
    "home_add_text": "লিখে যোগ করুন",
    "money_title": "টাকা",
    "money_today_total": "আজকের মোট খরচ",
    "money_month_total": "এই মাসের খরচ",
    "money_budget": "মাসিক বাজেট",
    "money_set_budget": "বাজেট সেট করুন",
    "money_budget_used": "{pct}% ব্যবহৃত",
    "money_over_budget": "বাজেটের চেয়ে {amt} বেশি",
    "money_by_category": "ক্যাটাগরি অনুযায়ী",
    "money_add_expense": "খরচ যোগ করুন",
    "money_list": "আজকের খরচ",
    "money_empty": "আজ কোনো খরচ নেই",
    "money_receivable": "পাওনা (receivable)",
    "money_payable": "দেনা (payable)",
    "money_mark_done": "শেষ হয়েছে",
    "money_mark_verified": "পেমেন্ট হয়েছে — যাচাই করা হয়েছে",
    "money_followup": "মনে করানোর বার্তা বানান",
    "money_followup_copied": "বার্তা তৈরি — কপি হয়েছে।",
    "money_new_payment": "নতুন পেমেন্ট যোগ করুন",
    "money_counterparty": "কার সাথে",
    "money_invoice": "বিল / ইনভয়েস নম্বর",
    "money_due": "সময়সীমা",
    "money_payment_status": "অবস্থা",
    "money_payment_pending": "বাকি",
    "money_payment_paid": "পরিশোধিত",
    "money_whatsapp": "WhatsApp-এ পাঠান",
    "money_no_payments": "কোনো পেমেন্ট বাকি নেই",
    "family_title": "পরিবার",
    "business_title": "ব্যবসা",
    "org_title": "প্রতিষ্ঠান",
    "ws_members": "সদস্য",
    "ws_invite_code": "যোগ দেওয়ার কোড",
    "ws_invite_hint": "এই কোড অন্য সদস্যকে দিন — সে 'আরও' পেজ থেকে যোগ দিতে পারবে।",
    "ws_join_code": "কোড লিখুন",
    "ws_join": "যোগ দিন",
    "ws_joined": "যোগ দিয়েছেন",
    "ws_assign_to": "কাকে দেবেন",
    "ws_unassigned": "কাউকে না",
    "ws_weekly": "সাপ্তাহিক হিসাব",
    "ws_weekly_done": "সম্পন্ন",
    "ws_weekly_pending": "বাকি",
    "ws_tasks": "দায়িত্ব",
    "ws_empty": "এখনো কিছু নেই — 🎤 চেপে প্রথম দায়িত্ব যোগ করুন।",
    "ws_add_task": "নতুন কাজ যোগ করুন",
    "ws_create": "নতুন ওয়ার্কস্পেস বানান",
    "ws_name": "ওয়ার্কস্পেসের নাম",
    "ws_kind": "ধরন",
    "ws_kind_personal": "ব্যক্তিগত",
    "ws_kind_family": "পরিবার",
    "ws_kind_business": "ব্যবসা",
    "ws_kind_organisation": "প্রতিষ্ঠান",
    "org_week_title": "এই সপ্তাহের রিপোর্ট",
    "org_per_member": "সদস্য অনুযায়ী",
    "learn_title": "শিখুন — 5 মিনিটের roleplay",
    "learn_today": "আজকের অনুশীলন",
    "learn_start": "শুরু করুন",
    "learn_record": "আপনার উত্তর বলুন",
    "learn_answer": "আপনার উত্তর",
    "learn_get_feedback": "ফিডব্যাক নিন",
    "learn_feedback": "ফিডব্যাক",
    "learn_score": "স্কোর",
    "learn_progress": "আপনার অগ্রগতি",
    "learn_sessions": "সম্পন্ন অনুশীলন",
    "learn_avg": "গড় স্কোর",
    "learn_empty": "এখনো কোনো অনুশীলন নেই — উপরে থেকে শুরু করুন।",
    "learn_tips": "ভালো উত্তর দেওয়ার টিপস",
    "learn_speak_prompt": "প্রশ্ন শুনুন",
    "more_title": "আরও",
    "more_language": "ভাষা",
    "more_workspace": "ওয়ার্কস্পেস",
    "more_install_title": "অ্যাপ ইনস্টল করুন",
    "more_install_text": "ব্রাউজার মেনু থেকে 'Add to Home screen' বেছে নিন — তারপর অফলাইনেও চলবে।",
    "more_about": "অ্যাপ সম্পর্কে",
    "more_about_text": "DailySarvam একটি free, open-source (AGPL-3.0), voice-first অ্যাপ। ভাষা: গুজরাটি, হিন্দি, English। AI: Sarvam।",
    "more_account": "অ্যাকাউন্ট",
    "status_pending": "বাকি",
    "status_confirmed": "নিশ্চিত",
    "status_done": "সম্পন্ন",
    "status_verified": "যাচাই করা",
    "kind_task": "কাজ",
    "kind_expense": "খরচ",
    "kind_payment": "পেমেন্ট",
    "kind_practice": "অনুশীলন",
    "cat_food": "খাবার",
    "cat_groceries": "মুদিখানা",
    "cat_fuel": "জ্বালানি",
    "cat_transport": "যানবাহন",
    "cat_medicine": "ওষুধ",
    "cat_utilities": "বিদ্যুৎ-জল",
    "cat_bill": "বিল",
    "cat_other": "অন্য",
    "unit_days": "দিন",
    "kind": "ধরন",
    "category": "ক্যাটাগরি",
    "nav_service": "সেবা",
    "sv_title": "সেবা / ভেন্ডর কল",
    "sv_demo_note": "ডেমো: আসল ফোন যায় না — কল সিমুলেট হয়।",
    "sv_new_request": "নতুন অনুরোধ",
    "sv_service_type": "সেবার ধরন",
    "sv_service_plumbing": "প্লাম্বিং",
    "sv_service_electrical": "ইলেকট্রিক্যাল",
    "sv_service_ac": "এসি",
    "sv_service_tv": "টিভি / কেবল",
    "sv_service_supplier": "সাপ্লায়ার",
    "sv_service_other": "অন্য",
    "sv_budget_max": "বাজেট সীমা (₹)",
    "sv_budget_target": "লক্ষ্য টাকা (₹)",
    "sv_min_exp": "ন্যূনতম অভিজ্ঞতা (বছর)",
    "sv_radius": "ব্যাসার্ধ (কিমি)",
    "sv_max_attempts": "সর্বোচ্চ কল",
    "sv_locality": "এলাকা",
    "sv_description": "বিবরণ",
    "sv_requests": "আমার অনুরোধ",
    "sv_no_requests": "এখনো কোনো অনুরোধ নেই",
    "sv_find_candidates": "ভেন্ডর খুঁজুন",
    "sv_candidates": "ভেন্ডর তালিকা",
    "sv_score": "স্কোর",
    "sv_gate_pass": "পাস",
    "sv_gate_fail": "বাইরে",
    "sv_start_call": "পরের কল করুন",
    "sv_call_active": "একটা কল চলছে — শেষ হলে তবেই পরেরটা",
    "sv_quote": "দাম",
    "sv_visit_fee": "ভিজিট ফি",
    "sv_labour": "মজুরি",
    "sv_materials": "ম্যাটেরিয়াল",
    "sv_travel": "ট্রাভেল",
    "sv_tax": "ট্যাক্স",
    "sv_total": "মোট",
    "sv_availability": "প্রাপ্যতা",
    "sv_warranty": "ওয়ারেন্টি",
    "sv_book": "বুক করুন",
    "sv_release_address": "ঠিকানা প্রকাশ করুন",
    "sv_address": "ঠিকানা",
    "sv_address_note": "ঠিকানা সার্ভারে জমা থাকে না; প্রকাশ করলেই ভেন্ডর দেখতে পায়।",
    "sv_booked": "বুকিং হয়ে গেছে",
    "sv_timeline": "টাইমলাইন",
    "sv_attempts": "কল প্রচেষ্টা",
    "sv_exhausted": "সব ভেন্ডর শেষ — কোনো মিল নেই",
    "sv_via_python": "ম্যাচিং: Python",
    "sv_via_js": "ম্যাচিং: JS (fallback)",
    "sv_need_candidates": "আগে ভেন্ডর খুঁজুন",
    "sv_partial": "অসম্পূর্ণ মিল",
    "sv_wait": "একটু অপেক্ষা…"
  }
  ```
  after:
  ```
   "app_tagline": "আপনার দৈনন্দিন জীবনের স্মৃতি — বলুন, গুছিয়ে নিন, শেষ করুন।",
   "save": "সেভ করুন",
   "cancel": "বাতিল করুন",
   "close": "বন্ধ করুন",
   "delete": "মুছে ফেলুন",
   "edit": "সম্পাদনা করুন",
   "add": "যোগ করুন",
   "back": "পিছনে",
   "loading": "লোড হচ্ছে…",
   "retry": "আবার চেষ্টা করুন",
   "copy": "কপি করুন",
   "copied": "কপি হয়েছে",
   "logout": "লগ আউট",
   "login": "লগইন",
   "language": "ভাষা",
   "workspace": "ওয়ার্কস্পেস",
   "name": "নাম",
   "amount": "টাকা",
   "date": "তারিখ",
   "person": "ব্যক্তি",
   "status": "অবস্থা",
   "title": "শিরোনাম",
   "today": "আজ",
   "this_week": "এই সপ্তাহ",
   "demo_mode": "ডেমো মোড — Supabase সেট করা হয়নি, ডেটা শুধু এই ডিভাইসেই থাকে।",
   "offline": "ইন্টারনেট নেই — পড়া যাবে, নতুন কিছু সেভ হবে আবার অনলাইন হলে।",
   "online_again": "আবার অনলাইন — বাকিটা সেভ হয়ে গেছে।",
   "error_generic": "কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।",
   "processing": "প্রক্রিয়া চলছে…",
   "yes": "হ্যাঁ",
   "no": "না",
   "none": "কিছুই না",
   "landing_title": "DailySarvam",
   "landing_sub": "বলুন বা লিখুন — দায়িত্ব, খরচ, পেমেন্ট আর শেখা এক জায়গায়।",
   "cta_login": "শুরু করুন",
   "email_label": "ইমেল",
   "email_placeholder": "name@example.com",
   "send_link": "লগইন লিংক / কোড পাঠান",
   "link_sent": "ইমেলে কোড পাঠানো হয়েছে — নিচে লিখুন।",
   "otp_label": "ইমেলে আসা কোড",
   "verify_otp": "যাচাই করে এগিয়ে যান",
   "signed_in_as": "লগইন: {email}",
   "demo_note": "Supabase কনফিগার না করেও ডেমো মোডে অ্যাপ চলবে।",
   "f_do_t": "করণীয় (DO)",
   "f_do_d": "এক বাক্য থেকেই অনেক দায়িত্ব — তারিখ আর ব্যক্তি সহ।",
   "f_save_t": "খরচ (SAVE)",
   "f_save_d": "দৈনিক খরচ, বাজেট, নেওয়া-দেওয়ার পেমেন্ট।",
   "f_share_t": "ভাগ করুন (SHARE)",
   "f_share_d": "পরিবার, ব্যবসা বা প্রতিষ্ঠান — এক ওয়ার্কস্পেস, সাপ্তাহিক হিসাব।",
   "f_learn_t": "শিখুন (LEARN)",
   "f_learn_d": "প্রতিদিন 5 মিনিটের voice roleplay + ফিডব্যাক + স্কোর।",
   "nav_home": "হোম",
   "nav_money": "টাকা",
   "nav_workspace": "ওয়ার্কস্পেস",
   "nav_learn": "শিখুন",
   "nav_more": "আরও",
   "nav_main": "মূল নেভিগেশন",
   "nav_mic": "বলে যোগ করুন",
   "mic_title": "বলুন বা লিখুন",
   "mic_hint": "এক বাক্যেই সব বলুন — অ্যাপ নিজেই দায়িত্ব আর খরচ আলাদা করবে।",
   "mic_record_start": "রেকর্ড করুন",
   "mic_record_stop": "বন্ধ করুন",
   "mic_listening": "শুনছে…",
   "mic_processing": "প্রক্রিয়া চলছে…",
   "mic_done": "হয়ে গেছে",
   "mic_error": "আওয়াজ বোঝা যায়নি — নিচে লিখে দিন।",
   "mic_type_instead": "লিখে বলুন",
   "mic_process": "এগিয়ে যান",
   "mic_example": "উদাহরণ: কাল সকাল 10টায় মিটিং আছে, Plumber কে ফোন করতে হবে।",
   "confirm_title": "ঠিক আছে? তারপর সেভ করুন",
   "confirm_hint": "ভুল শুনে থাকলে এখানেই ঠিক করে নিন।",
   "confirm_save_all": "সব ঠিক আছে — সেভ করুন",
   "confirm_add_row": "একটা লাইন যোগ করুন",
   "confirm_empty": "কিছু পাওয়া যায়নি — আবার লিখুন।",
   "confirm_saved": "সেভ হয়ে গেছে",
   "confirm_queued": "অফলাইনে আছে — অনলাইন হলে সেভ হবে।",
   "home_title": "আজকের",
   "home_tasks": "আজকের দায়িত্ব",
   "home_spending": "আজকের খরচ",
   "home_budget_left": "বাজেট বাকি",
   "home_empty_title": "আজ কিছু নেই",
   "home_empty_example": "নিচের 🎤 চেপে বলুন — অ্যাপ নিজেই গুছিয়ে দেবে।",
   "home_overdue": "সময় পেরিয়েছে",
   "home_upcoming": "আসন্ন",
   "home_weekly": "এই সপ্তাহের সারাংশ",
   "home_add_text": "লিখে যোগ করুন",
   "money_title": "টাকা",
   "money_today_total": "আজকের মোট খরচ",
   "money_month_total": "এই মাসের খরচ",
   "money_budget": "মাসিক বাজেট",
   "money_set_budget": "বাজেট সেট করুন",
   "money_budget_used": "{pct}% ব্যবহৃত",
   "money_over_budget": "বাজেটের চেয়ে {amt} বেশি",
   "money_by_category": "ক্যাটাগরি অনুযায়ী",
   "money_add_expense": "খরচ যোগ করুন",
   "money_list": "আজকের খরচ",
   "money_empty": "আজ কোনো খরচ নেই",
   "money_receivable": "পাওনা (receivable)",
   "money_payable": "দেনা (payable)",
   "money_mark_done": "শেষ হয়েছে",
   "money_mark_verified": "পেমেন্ট হয়েছে — যাচাই করা হয়েছে",
   "money_followup": "মনে করানোর বার্তা বানান",
   "money_followup_copied": "বার্তা তৈরি — কপি হয়েছে।",
   "money_new_payment": "নতুন পেমেন্ট যোগ করুন",
   "money_counterparty": "কার সাথে",
   "money_invoice": "বিল / ইনভয়েস নম্বর",
   "money_due": "সময়সীমা",
   "money_payment_status": "অবস্থা",
   "money_payment_pending": "বাকি",
   "money_payment_paid": "পরিশোধিত",
   "money_whatsapp": "WhatsApp-এ পাঠান",
   "money_no_payments": "কোনো পেমেন্ট বাকি নেই",
   "family_title": "পরিবার",
   "business_title": "ব্যবসা",
   "org_title": "প্রতিষ্ঠান",
   "ws_members": "সদস্য",
   "ws_invite_code": "যোগ দেওয়ার কোড",
   "ws_invite_hint": "এই কোড অন্য সদস্যকে দিন — সে 'আরও' পেজ থেকে যোগ দিতে পারবে।",
   "ws_join_code": "কোড লিখুন",
   "ws_join": "যোগ দিন",
   "ws_joined": "যোগ দিয়েছেন",
   "ws_assign_to": "কাকে দেবেন",
   "ws_unassigned": "কাউকে না",
   "ws_weekly": "সাপ্তাহিক হিসাব",
   "ws_weekly_done": "সম্পন্ন",
   "ws_weekly_pending": "বাকি",
   "ws_tasks": "দায়িত্ব",
   "ws_empty": "এখনো কিছু নেই — 🎤 চেপে প্রথম দায়িত্ব যোগ করুন।",
   "ws_add_task": "নতুন কাজ যোগ করুন",
   "ws_create": "নতুন ওয়ার্কস্পেস বানান",
   "ws_name": "ওয়ার্কস্পেসের নাম",
   "ws_kind": "ধরন",
   "ws_kind_personal": "ব্যক্তিগত",
   "ws_kind_family": "পরিবার",
   "ws_kind_business": "ব্যবসা",
   "ws_kind_organisation": "প্রতিষ্ঠান",
   "org_week_title": "এই সপ্তাহের রিপোর্ট",
   "org_per_member": "সদস্য অনুযায়ী",
   "learn_title": "শিখুন — 5 মিনিটের roleplay",
   "learn_today": "আজকের অনুশীলন",
   "learn_start": "শুরু করুন",
   "learn_record": "আপনার উত্তর বলুন",
   "learn_answer": "আপনার উত্তর",
   "learn_get_feedback": "ফিডব্যাক নিন",
   "learn_feedback": "ফিডব্যাক",
   "learn_score": "স্কোর",
   "learn_progress": "আপনার অগ্রগতি",
   "learn_sessions": "সম্পন্ন অনুশীলন",
   "learn_avg": "গড় স্কোর",
   "learn_empty": "এখনো কোনো অনুশীলন নেই — উপরে থেকে শুরু করুন।",
   "learn_tips": "ভালো উত্তর দেওয়ার টিপস",
   "learn_speak_prompt": "প্রশ্ন শুনুন",
   "more_title": "আরও",
   "more_language": "ভাষা",
   "more_workspace": "ওয়ার্কস্পেস",
   "more_install_title": "অ্যাপ ইনস্টল করুন",
   "more_install_text": "ব্রাউজার মেনু থেকে 'Add to Home screen' বেছে নিন — তারপর অফলাইনেও চলবে।",
   "more_about": "অ্যাপ সম্পর্কে",
   "more_about_text": "DailySarvam একটি free, open-source (AGPL-3.0), voice-first অ্যাপ। ভাষা: গুজরাটি, হিন্দি, English। AI: Sarvam।",
   "more_account": "অ্যাকাউন্ট",
   "status_pending": "বাকি",
   "status_confirmed": "নিশ্চিত",
   "status_done": "সম্পন্ন",
   "status_verified": "যাচাই করা",
   "kind_task": "কাজ",
   "kind_expense": "খরচ",
   "kind_payment": "পেমেন্ট",
   "kind_practice": "অনুশীলন",
   "cat_food": "খাবার",
   "cat_groceries": "মুদিখানা",
   "cat_fuel": "জ্বালানি",
   "cat_transport": "যানবাহন",
   "cat_medicine": "ওষুধ",
   "cat_utilities": "বিদ্যুৎ-জল",
   "cat_bill": "বিল",
   "cat_other": "অন্য",
   "unit_days": "দিন",
   "kind": "ধরন",
   "category": "ক্যাটাগরি",
   "nav_service": "সেবা",
   "sv_title": "সেবা / ভেন্ডর কল",
   "sv_demo_note": "ডেমো: আসল ফোন যায় না — কল সিমুলেট হয়।",
   "sv_new_request": "নতুন অনুরোধ",
   "sv_service_type": "সেবার ধরন",
   "sv_service_plumbing": "প্লাম্বিং",
   "sv_service_electrical": "ইলেকট্রিক্যাল",
   "sv_service_ac": "এসি",
   "sv_service_tv": "টিভি / কেবল",
   "sv_service_supplier": "সাপ্লায়ার",
   "sv_service_other": "অন্য",
   "sv_budget_max": "বাজেট সীমা (₹)",
   "sv_budget_target": "লক্ষ্য টাকা (₹)",
   "sv_min_exp": "ন্যূনতম অভিজ্ঞতা (বছর)",
   "sv_radius": "ব্যাসার্ধ (কিমি)",
   "sv_max_attempts": "সর্বোচ্চ কল",
   "sv_locality": "এলাকা",
   "sv_description": "বিবরণ",
   "sv_requests": "আমার অনুরোধ",
   "sv_no_requests": "এখনো কোনো অনুরোধ নেই",
   "sv_find_candidates": "ভেন্ডর খুঁজুন",
   "sv_candidates": "ভেন্ডর তালিকা",
   "sv_score": "স্কোর",
   "sv_gate_pass": "পাস",
   "sv_gate_fail": "বাইরে",
   "sv_start_call": "পরের কল করুন",
   "sv_call_active": "একটা কল চলছে — শেষ হলে তবেই পরেরটা",
   "sv_quote": "দাম",
   "sv_visit_fee": "ভিজিট ফি",
   "sv_labour": "মজুরি",
   "sv_materials": "ম্যাটেরিয়াল",
   "sv_travel": "ট্রাভেল",
   "sv_tax": "ট্যাক্স",
   "sv_total": "মোট",
   "sv_availability": "প্রাপ্যতা",
   "sv_warranty": "ওয়ারেন্টি",
   "sv_book": "বুক করুন",
   "sv_release_address": "ঠিকানা প্রকাশ করুন",
   "sv_address": "ঠিকানা",
   "sv_address_note": "ঠিকানা সার্ভারে জমা থাকে না; প্রকাশ করলেই ভেন্ডর দেখতে পায়।",
   "sv_booked": "বুকিং হয়ে গেছে",
   "sv_timeline": "টাইমলাইন",
   "sv_attempts": "কল প্রচেষ্টা",
   "sv_exhausted": "সব ভেন্ডর শেষ — কোনো মিল নেই",
   "sv_via_python": "ম্যাচিং: Python",
   "sv_via_js": "ম্যাচিং: JS (fallback)",
   "sv_need_candidates": "আগে ভেন্ডর খুঁজুন",
   "sv_partial": "অসম্পূর্ণ মিল",
   "sv_wait": "একটু অপেক্ষা…",
   "rem_due": "স্মৃতি",
   "rem_done": "সম্পন্ন",
   "rem_snooze": "পরে (৩০ মিনিট)",
   "rem_snoozed": "৩০ মিনিট পর মনে করিয়ে দেবে",
   "memory_title": "স্মৃতি (মেমরি)",
   "memory_empty": "এখনও কোনো স্মৃতি নেই — বলুন বা লিখুন এবং মনে থাকবে।",
   "memory_forget": "ভুলে যান",
   "sv_source": "উৎস",
   "sv_questions": "আপনার জন্য প্রশ্নসমূহ",
   "q_budget_max": "আপনার সর্বোচ্চ বাজেট সীমা কত?",
   "q_min_experience": "ভেন্ডরের ন্যূনতম কত বছরের অভিজ্ঞতা থাকা উচিত?",
   "q_time_window": "কোন সময়ে ফোন করা আপনার জন্য সুবিধাজনক?",
   "q_locality": "আপনার এলাকা কোনটি?"
  }
  ```

### i18n/en.json — modified
- 2026-12-26 21:22 IST · `i18n/en.json` · line 229 (before) → line 229 (after)

  before:
  ```
   "sv_wait": "Just a moment…"
  ```
  after:
  ```
   "sv_wait": "Just a moment…",
   "rem_due": "Memory",
   "rem_done": "Done",
   "rem_snooze": "Later (30 minutes)",
   "rem_snoozed": "Will remind after 30 minutes",
   "memory_title": "Memory",
   "memory_empty": "No memories yet — just say or write it and it will be remembered.",
   "memory_forget": "Forget",
   "sv_source": "Source",
   "sv_questions": "Questions for you",
   "q_budget_max": "What is your maximum budget limit?",
   "q_min_experience": "What should be the minimum experience of the vendor in years?",
   "q_time_window": "What time is convenient for you to receive a call?",
   "q_locality": "Which is your area?"
  ```

### i18n/gu.json — modified
- 2026-12-26 21:22 IST · `i18n/gu.json` · line 229 (before) → line 229 (after)

  before:
  ```
   "sv_wait": "થોડી વાર…"
  ```
  after:
  ```
   "sv_wait": "થોડી વાર…",
   "rem_due": "યાદ",
   "rem_done": "થઈ ગયું",
   "rem_snooze": "પછી (30 મિનિટ)",
   "rem_snoozed": "30 મિનિટ પછી યાદ કરાવશે",
   "memory_title": "યાદશક્તિ (મેમરી)",
   "memory_empty": "હજુ કોઈ મેમરી નથી — બોલો કે લખો એટલે યાદ રહી જશે.",
   "memory_forget": "ભૂલી જાઓ",
   "sv_source": "સ્રોત",
   "sv_questions": "તમારા માટે પ્રશ્નો",
   "q_budget_max": "તમારી મહત્તમ બજેટ મર્યાદા કેટલી છે?",
   "q_min_experience": "વેન્ડરનો લઘુત્તમ અનુભવ કેટલા વર્ષ હોવો જોઈએ?",
   "q_time_window": "કયા સમયે ફોન થાય તે તમને અનુકૂળ છે?",
   "q_locality": "તમારો વિસ્તાર કયો છે?"
  ```

### i18n/hi.json — modified
- 2026-12-26 21:22 IST · `i18n/hi.json` · line 229 (before) → line 229 (after)

  before:
  ```
   "sv_wait": "थोड़ी देर…"
  ```
  after:
  ```
   "sv_wait": "थोड़ी देर…",
   "rem_due": "याद",
   "rem_done": "हो गया",
   "rem_snooze": "बाद में (30 मिनट)",
   "rem_snoozed": "30 मिनट बाद याद दिलाएगा",
   "memory_title": "याददाश्त (मेमोरी)",
   "memory_empty": "अभी तक कोई याद नहीं है — बोलें या लिखें और यह याद रहेगा।",
   "memory_forget": "भूल जाएँ",
   "sv_source": "स्रोत",
   "sv_questions": "आपके लिए प्रश्न",
   "q_budget_max": "आपका अधिकतम बजट क्या है?",
   "q_min_experience": "वेंडर का न्यूनतम अनुभव कितने साल का होना चाहिए?",
   "q_time_window": "किस समय फोन करना आपके अनुकूल है?",
   "q_locality": "आपका इलाका कौन सा है?"
  ```

### i18n/kn.json — modified
- 2026-12-26 21:22 IST · `i18n/kn.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "ನಿಮ್ಮ ದಿನನಿತ್ಯದ ಜೀವನದ ನೆನಪು — ಮಾತಾಡಿ, ಜೋಡಿಸಿ, ಪೂರ್ಣಗೊಳಿಸಿ.",
    "save": "ಸೇವ್ ಮಾಡಿ",
    "cancel": "ರದ್ದುಮಾಡಿ",
    "close": "ಮುಚ್ಚಿ",
    "delete": "ಅಳಿಸಿ",
    "edit": "ಸಂಪಾದಿಸಿ",
    "add": "ಸೇರಿಸಿ",
    "back": "ಹಿಂದೆ",
    "loading": "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    "retry": "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "copy": "ನಕಲಿಸಿ",
    "copied": "ನಕಲಾಗಿದೆ",
    "logout": "ಲಾಗ್ ಔಟ್",
    "login": "ಲಾಗಿನ್",
    "language": "ಭಾಷೆ",
    "workspace": "ಕಾರ್ಯಕ್ಷೇತ್ರ",
    "name": "ಹೆಸರು",
    "amount": "ಮೊತ್ತ",
    "date": "ದಿನಾಂಕ",
    "person": "ವ್ಯಕ್ತಿ",
    "status": "ಸ್ಥಿತಿ",
    "title": "ಶೀರ್ಷಿಕೆ",
    "today": "ಇಂದು",
    "this_week": "ಈ ವಾರ",
    "demo_mode": "ಡೆಮೊ ಮೋಡ್ — Supabase ಸೆಟ್ ಮಾಡಿಲ್ಲ, ಡೇಟಾ ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.",
    "offline": "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ — ಓದಬಹುದು, ಮತ್ತೆ ಆನ್ಲೈನ್ ಆದಾಗ ಹೊಸದು ಸೇವ್ ಆಗುತ್ತದೆ.",
    "online_again": "ಮತ್ತೆ ಆನ್ಲೈನ್ — ಉಳಿದದ್ದು ಸೇವ್ ಆಗಿದೆ.",
    "error_generic": "ಏನೋ ತಪ್ಪಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "processing": "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ…",
    "yes": "ಹೌದು",
    "no": "ಇಲ್ಲ",
    "none": "ಏನೂ ಇಲ್ಲ",
    "landing_title": "DailySarvam",
    "landing_sub": "ಮಾತಾಡಿ ಅಥವಾ ಬರೆಯಿರಿ — ಜವಾಬ್ದಾರಿ, ಖರ್ಚು, ಪಾವತಿ ಮತ್ತು ಕಲಿಕೆ ಒಂದೇ ಜಾಗದಲ್ಲಿ.",
    "cta_login": "ಪ್ರಾರಂಭಿಸಿ",
    "email_label": "ಇಮೇಲ್",
    "email_placeholder": "name@example.com",
    "send_link": "ಲಾಗಿನ್ ಲಿಂಕ್ / ಕೋಡ್ ಕಳುಹಿಸಿ",
    "link_sent": "ಇಮೇಲ್‌ಗೆ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ — ಕೆಳಗೆ ಬರೆಯಿರಿ.",
    "otp_label": "ಇಮೇಲ್‌ಗೆ ಬಂದ ಕೋಡ್",
    "verify_otp": "ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಸಿ",
    "signed_in_as": "ಲಾಗಿನ್: {email}",
    "demo_note": "Supabase ಸಂರಚಿಸದೆಯೂ ಡೆಮೊ ಮೋಡ್‌ನಲ್ಲಿ ಆ್ಯಪ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
    "f_do_t": "ಮಾಡಬೇಕಾದದ್ದು (DO)",
    "f_do_d": "ಒಂದೇ ವಾಕ್ಯದಿಂದ ಹಲವು ಜವಾಬ್ದಾರಿಗಳು — ದಿನಾಂಕ ಮತ್ತು ವ್ಯಕ್ತಿಯೊಂದಿಗೆ.",
    "f_save_t": "ಖರ್ಚು (SAVE)",
    "f_save_d": "ದಿನನಿತ್ಯದ ಖರ್ಚು, ಬಜೆಟ್, ಸ್ವೀಕಾರ-ಪಾವತಿ ಹಣ.",
    "f_share_t": "ಹಂಚಿಕೊಳ್ಳಿ (SHARE)",
    "f_share_d": "ಕುಟುಂಬ, ವ್ಯಾಪಾರ ಅಥವಾ ಸಂಸ್ಥೆ — ಒಂದೇ ಕಾರ್ಯಕ್ಷೇತ್ರ, ವಾರದ ಲೆಕ್ಕ.",
    "f_learn_t": "ಕಲಿಯಿರಿ (LEARN)",
    "f_learn_d": "ದಿನಕ್ಕೆ 5 ನಿಮಿಷದ voice roleplay + ಪ್ರತಿಕ್ರಿಯೆ + ಸ್ಕೋರ್.",
    "nav_home": "ಮುಖಪುಟ",
    "nav_money": "ಹಣ",
    "nav_workspace": "ಕಾರ್ಯಕ್ಷೇತ್ರ",
    "nav_learn": "ಕಲಿಯಿರಿ",
    "nav_more": "ಇನ್ನಷ್ಟು",
    "nav_main": "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಷನ್",
    "nav_mic": "ಮಾತಾಡಿ ಸೇರಿಸಿ",
    "mic_title": "ಮಾತಾಡಿ ಅಥವಾ ಬರೆಯಿರಿ",
    "mic_hint": "ಒಂದೇ ವಾಕ್ಯದಲ್ಲಿ ಎಲ್ಲ ಹೇಳಿ — ಆ್ಯಪ್ ತಾನೇ ಜವಾಬ್ದಾರಿ ಮತ್ತು ಖರ್ಚು ಬೇರೆ ಮಾಡುತ್ತದೆ.",
    "mic_record_start": "ರೆಕಾರ್ಡ್ ಮಾಡಿ",
    "mic_record_stop": "ನಿಲ್ಲಿಸಿ",
    "mic_listening": "ಕೇಳುತ್ತಿದೆ…",
    "mic_processing": "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ…",
    "mic_done": "ಆಗಿದೆ",
    "mic_error": "ಧ್ವನಿ ಅರ್ಥವಾಗಲಿಲ್ಲ — ಕೆಳಗೆ ಬರೆಯಿರಿ.",
    "mic_type_instead": "ಬರೆದು ಹೇಳಿ",
    "mic_process": "ಮುಂದುವರಿಸಿ",
    "mic_example": "ಉದಾಹರಣೆ: ನಾಳೆ ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆಗೆ ಮೀಟಿಂಗ್ ಇದೆ, Plumber ಗೆ ಕರೆ ಮಾಡಬೇಕು.",
    "confirm_title": "ಸರಿಯೇ? ಆಮೇಲೆ ಸೇವ್ ಮಾಡಿ",
    "confirm_hint": "ತಪ್ಪಾಗಿ ಕೇಳಿಸಿದ್ದರೆ ಇಲ್ಲೇ ಸರಿಪಡಿಸಿ.",
    "confirm_save_all": "ಎಲ್ಲ ಸರಿ — ಸೇವ್ ಮಾಡಿ",
    "confirm_add_row": "ಒಂದು ಸಾಲು ಸೇರಿಸಿ",
    "confirm_empty": "ಏನೂ ಸಿಗಲಿಲ್ಲ — ಮತ್ತೆ ಬರೆಯಿರಿ.",
    "confirm_saved": "ಸೇವ್ ಆಗಿದೆ",
    "confirm_queued": "ಆಫ್‌ಲೈನ್ — ಆನ್‌ಲೈನ್ ಆದಾಗ ಸೇವ್ ಆಗುತ್ತದೆ.",
    "home_title": "ಇಂದಿನದು",
    "home_tasks": "ಇಂದಿನ ಜವಾಬ್ದಾರಿಗಳು",
    "home_spending": "ಇಂದಿನ ಖರ್ಚು",
    "home_budget_left": "ಉಳಿದ ಬಜೆಟ್",
    "home_empty_title": "ಇಂದು ಏನೂ ಇಲ್ಲ",
    "home_empty_example": "ಕೆಳಗಿನ 🎤 ಒತ್ತಿ ಮಾತಾಡಿ — ಆ್ಯಪ್ ತಾನೇ ಜೋಡಿಸುತ್ತದೆ.",
    "home_overdue": "ಗಡುವು ಮೀರಿದೆ",
    "home_upcoming": "ಮುಂಬರುವ",
    "home_weekly": "ಈ ವಾರದ ಸಾರಾಂಶ",
    "home_add_text": "ಬರೆದು ಸೇರಿಸಿ",
    "money_title": "ಹಣ",
    "money_today_total": "ಇಂದಿನ ಒಟ್ಟು ಖರ್ಚು",
    "money_month_total": "ಈ ತಿಂಗಳ ಖರ್ಚು",
    "money_budget": "ಮಾಸಿಕ ಬಜೆಟ್",
    "money_set_budget": "ಬಜೆಟ್ ಸೆಟ್ ಮಾಡಿ",
    "money_budget_used": "{pct}% ಬಳಸಲಾಗಿದೆ",
    "money_over_budget": "ಬಜೆಟ್‌ಗಿಂತ {amt} ಹೆಚ್ಚು",
    "money_by_category": "ವರ್ಗದ ಪ್ರಕಾರ",
    "money_add_expense": "ಖರ್ಚು ಸೇರಿಸಿ",
    "money_list": "ಇಂದಿನ ಖರ್ಚು",
    "money_empty": "ಇಂದು ಯಾವುದೇ ಖರ್ಚು ಇಲ್ಲ",
    "money_receivable": "ಸ್ವೀಕಾರ (receivable)",
    "money_payable": "ಪಾವತಿ (payable)",
    "money_mark_done": "ಪೂರ್ಣಗೊಳಿಸಿ",
    "money_mark_verified": "ಪಾವತಿಯಾಗಿದೆ — ಪರಿಶೀಲಿಸಿ",
    "money_followup": "ಜ್ಞಾಪನೆ ಸಂದೇಶ ರಚಿಸಿ",
    "money_followup_copied": "ಸಂದೇಶ ಸಿದ್ಧ — ನಕಲಾಗಿದೆ.",
    "money_new_payment": "ಹೊಸ ಪಾವತಿ ಸೇರಿಸಿ",
    "money_counterparty": "ಯಾರ ಜೊತೆ",
    "money_invoice": "ಬಿಲ್ / ಇನ್‌ವಾಯ್ಸ್ ಸಂಖ್ಯೆ",
    "money_due": "ಗಡುವು",
    "money_payment_status": "ಸ್ಥಿತಿ",
    "money_payment_pending": "ಬಾಕಿ",
    "money_payment_paid": "ಪಾವತಿಯಾಗಿದೆ",
    "money_whatsapp": "WhatsApp ಗೆ ಕಳುಹಿಸಿ",
    "money_no_payments": "ಬಾಕಿ ಪಾವತಿ ಇಲ್ಲ",
    "family_title": "ಕುಟುಂಬ",
    "business_title": "ವ್ಯಾಪಾರ",
    "org_title": "ಸಂಸ್ಥೆ",
    "ws_members": "ಸದಸ್ಯರು",
    "ws_invite_code": "ಸೇರುವ ಕೋಡ್",
    "ws_invite_hint": "ಈ ಕೋಡ್ ಇನ್ನೊಬ್ಬ ಸದಸ್ಯರಿಗೆ ಕೊಡಿ — ಅವರು 'ಇನ್ನಷ್ಟು' ಪುಟದಿಂದ ಸೇರಬಹುದು.",
    "ws_join_code": "ಕೋಡ್ ಬರೆಯಿರಿ",
    "ws_join": "ಸೇರಿ",
    "ws_joined": "ಸೇರಿದ್ದೀರಿ",
    "ws_assign_to": "ಯಾರಿಗೆ ನಿಯೋಜಿಸಬೇಕು",
    "ws_unassigned": "ಯಾರಿಗೂ ಇಲ್ಲ",
    "ws_weekly": "ವಾರದ ಲೆಕ್ಕ",
    "ws_weekly_done": "ಪೂರ್ಣವಾದವು",
    "ws_weekly_pending": "ಬಾಕಿ",
    "ws_tasks": "ಜವಾಬ್ದಾರಿಗಳು",
    "ws_empty": "ಇನ್ನೂ ಏನೂ ಇಲ್ಲ — 🎤 ಒತ್ತಿ ಮೊದಲ ಜವಾಬ್ದಾರಿ ಸೇರಿಸಿ.",
    "ws_add_task": "ಹೊಸ ಕೆಲಸ ಸೇರಿಸಿ",
    "ws_create": "ಹೊಸ ಕಾರ್ಯಕ್ಷೇತ್ರ ರಚಿಸಿ",
    "ws_name": "ಕಾರ್ಯಕ್ಷೇತ್ರದ ಹೆಸರು",
    "ws_kind": "ಪ್ರಕಾರ",
    "ws_kind_personal": "ವೈಯಕ್ತಿಕ",
    "ws_kind_family": "ಕುಟುಂಬ",
    "ws_kind_business": "ವ್ಯಾಪಾರ",
    "ws_kind_organisation": "ಸಂಸ್ಥೆ",
    "org_week_title": "ಈ ವಾರದ ವರದಿ",
    "org_per_member": "ಸದಸ್ಯರ ಪ್ರಕಾರ",
    "learn_title": "ಕಲಿಯಿರಿ — 5 ನಿಮಿಷದ roleplay",
    "learn_today": "ಇಂದಿನ ಅಭ್ಯಾಸ",
    "learn_start": "ಪ್ರಾರಂಭಿಸಿ",
    "learn_record": "ನಿಮ್ಮ ಉತ್ತರ ಹೇಳಿ",
    "learn_answer": "ನಿಮ್ಮ ಉತ್ತರ",
    "learn_get_feedback": "ಪ್ರತಿಕ್ರಿಯೆ ಪಡೆಯಿರಿ",
    "learn_feedback": "ಪ್ರತಿಕ್ರಿಯೆ",
    "learn_score": "ಸ್ಕೋರ್",
    "learn_progress": "ನಿಮ್ಮ ಪ್ರಗತಿ",
    "learn_sessions": "ಪೂರ್ಣಗೊಂಡ ಅಭ್ಯಾಸಗಳು",
    "learn_avg": "ಸರಾಸರಿ ಸ್ಕೋರ್",
    "learn_empty": "ಇನ್ನೂ ಅಭ್ಯಾಸ ಇಲ್ಲ — ಮೇಲಿನಿಂದ ಪ್ರಾರಂಭಿಸಿ.",
    "learn_tips": "ಉತ್ತಮ ಉತ್ತರಕ್ಕೆ ಮುಖ್ಯಾಂಶಗಳು",
    "learn_speak_prompt": "ಪ್ರಶ್ನೆ ಕೇಳಿ",
    "more_title": "ಇನ್ನಷ್ಟು",
    "more_language": "ಭಾಷೆ",
    "more_workspace": "ಕಾರ್ಯಕ್ಷೇತ್ರ",
    "more_install_title": "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ",
    "more_install_text": "ಬ್ರೌಸರ್ ಮೆನುವಿನಿಂದ 'Add to Home screen' ಆಯ್ಕೆಮಾಡಿ — ಆಮೇಲೆ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
    "more_about": "ಆ್ಯಪ್ ಬಗ್ಗೆ",
    "more_about_text": "DailySarvam ಒಂದು free, open-source (AGPL-3.0), voice-first ಆ್ಯಪ್. ಭಾಷೆಗಳು: ಗುಜರಾತಿ, ಹಿಂದಿ, English. AI: Sarvam.",
    "more_account": "ಖಾತೆ",
    "status_pending": "ಬಾಕಿ",
    "status_confirmed": "ದೃಢಪಟ್ಟಿದೆ",
    "status_done": "ಪೂರ್ಣ",
    "status_verified": "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    "kind_task": "ಕೆಲಸ",
    "kind_expense": "ಖರ್ಚು",
    "kind_payment": "ಪಾವತಿ",
    "kind_practice": "ಅಭ್ಯಾಸ",
    "cat_food": "ಆಹಾರ",
    "cat_groceries": "ದಿನಸಿ",
    "cat_fuel": "ಇಂಧನ",
    "cat_transport": "ವಾಹನ",
    "cat_medicine": "ಔಷಧ",
    "cat_utilities": "ವಿದ್ಯುತ್-ನೀರು",
    "cat_bill": "ಬಿಲ್",
    "cat_other": "ಇತರೆ",
    "unit_days": "ದಿನ",
    "kind": "ಪ್ರಕಾರ",
    "category": "ವರ್ಗ",
    "nav_service": "ಸೇವೆ",
    "sv_title": "ಸೇವೆ / ವೆಂಡರ್ ಕರೆ",
    "sv_demo_note": "ಡೆಮೊ: ನಿಜವಾದ ಕರೆ ಆಗುವುದಿಲ್ಲ — ಕರೆ ಸಿಮ್ಯುಲೇಟ್ ಆಗುತ್ತದೆ.",
    "sv_new_request": "ಹೊಸ ವಿನಂತಿ",
    "sv_service_type": "ಸೇವೆಯ ಪ್ರಕಾರ",
    "sv_service_plumbing": "ಪ್ಲಂಬಿಂಗ್",
    "sv_service_electrical": "ಎಲೆಕ್ಟ್ರಿಕಲ್",
    "sv_service_ac": "ಎಸಿ",
    "sv_service_tv": "ಟಿವಿ / ಕೇಬಲ್",
    "sv_service_supplier": "ಪೂರೈಕೆದಾರ",
    "sv_service_other": "ಇತರೆ",
    "sv_budget_max": "ಬಜೆಟ್ ಮಿತಿ (₹)",
    "sv_budget_target": "ಗುರಿ ಮೊತ್ತ (₹)",
    "sv_min_exp": "ಕನಿಷ್ಠ ಅನುಭವ (ವರ್ಷ)",
    "sv_radius": "ತ್ರಿಜ್ಯ (ಕಿ.ಮೀ)",
    "sv_max_attempts": "ಗರಿಷ್ಠ ಕರೆ",
    "sv_locality": "ಪ್ರದೇಶ",
    "sv_description": "ವಿವರ",
    "sv_requests": "ನನ್ನ ವಿನಂತಿಗಳು",
    "sv_no_requests": "ಇನ್ನೂ ವಿನಂತಿ ಇಲ್ಲ",
    "sv_find_candidates": "ವೆಂಡರ್ ಹುಡುಕಿ",
    "sv_candidates": "ವೆಂಡರ್ ಪಟ್ಟಿ",
    "sv_score": "ಸ್ಕೋರ್",
    "sv_gate_pass": "ಪಾಸ್",
    "sv_gate_fail": "ಹೊರಗೆ",
    "sv_start_call": "ಮುಂದಿನ ಕರೆ ಮಾಡಿ",
    "sv_call_active": "ಒಂದು ಕರೆ ನಡೆಯುತ್ತಿದೆ — ಮುಗಿದ ಮೇಲೆಯೇ ಮುಂದಿನದು",
    "sv_quote": "ದರ",
    "sv_visit_fee": "ವಿಜಿಟ್ ಶುಲ್ಕ",
    "sv_labour": "ಕೂಲಿ",
    "sv_materials": "ಸಾಮಗ್ರಿ",
    "sv_travel": "ಪ್ರಯಾಣ",
    "sv_tax": "ತೆರಿಗೆ",
    "sv_total": "ಒಟ್ಟು",
    "sv_availability": "ಲಭ್ಯತೆ",
    "sv_warranty": "ವಾರಂಟಿ",
    "sv_book": "ಬುಕ್ ಮಾಡಿ",
    "sv_release_address": "ವಿಳಾಸ ಹಂಚಿಕೊಳ್ಳಿ",
    "sv_address": "ವಿಳಾಸ",
    "sv_address_note": "ವಿಳಾಸ ಸರ್ವರ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ; ಹಂಚಿಕೊಂಡಾಗ ಮಾತ್ರ ವೆಂಡರ್‌ಗೆ ಕಾಣುತ್ತದೆ.",
    "sv_booked": "ಬುಕಿಂಗ್ ಆಗಿದೆ",
    "sv_timeline": "ಟೈಮ್‌ಲೈನ್",
    "sv_attempts": "ಕರೆ ಪ್ರಯತ್ನಗಳು",
    "sv_exhausted": "ಎಲ್ಲ ವೆಂಡರ್ ಮುಗಿದರು — ಯಾವುದೇ ಹೊಂದಾಣಿಕೆ ಇಲ್ಲ",
    "sv_via_python": "ಮ್ಯಾಚಿಂಗ್: Python",
    "sv_via_js": "ಮ್ಯಾಚಿಂಗ್: JS (fallback)",
    "sv_need_candidates": "ಮೊದಲು ವೆಂಡರ್ ಹುಡುಕಿ",
    "sv_partial": "ಅಪೂರ್ಣ ಹೊಂದಾಣಿಕೆ",
    "sv_wait": "ಸ್ವಲ್ಪ ಕಾಯಿರಿ…"
  }
  ```
  after:
  ```
   "app_tagline": "ನಿಮ್ಮ ದಿನನಿತ್ಯದ ಜೀವನದ ನೆನಪು — ಮಾತಾಡಿ, ಜೋಡಿಸಿ, ಪೂರ್ಣಗೊಳಿಸಿ.",
   "save": "ಸೇವ್ ಮಾಡಿ",
   "cancel": "ರದ್ದುಮಾಡಿ",
   "close": "ಮುಚ್ಚಿ",
   "delete": "ಅಳಿಸಿ",
   "edit": "ಸಂಪಾದಿಸಿ",
   "add": "ಸೇರಿಸಿ",
   "back": "ಹಿಂದೆ",
   "loading": "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
   "retry": "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
   "copy": "ನಕಲಿಸಿ",
   "copied": "ನಕಲಾಗಿದೆ",
   "logout": "ಲಾಗ್ ಔಟ್",
   "login": "ಲಾಗಿನ್",
   "language": "ಭಾಷೆ",
   "workspace": "ಕಾರ್ಯಕ್ಷೇತ್ರ",
   "name": "ಹೆಸರು",
   "amount": "ಮೊತ್ತ",
   "date": "ದಿನಾಂಕ",
   "person": "ವ್ಯಕ್ತಿ",
   "status": "ಸ್ಥಿತಿ",
   "title": "ಶೀರ್ಷಿಕೆ",
   "today": "ಇಂದು",
   "this_week": "ಈ ವಾರ",
   "demo_mode": "ಡೆಮೊ ಮೋಡ್ — Supabase ಸೆಟ್ ಮಾಡಿಲ್ಲ, ಡೇಟಾ ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.",
   "offline": "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ — ಓದಬಹುದು, ಮತ್ತೆ ಆನ್ಲೈನ್ ಆದಾಗ ಹೊಸದು ಸೇವ್ ಆಗುತ್ತದೆ.",
   "online_again": "ಮತ್ತೆ ಆನ್ಲೈನ್ — ಉಳಿದದ್ದು ಸೇವ್ ಆಗಿದೆ.",
   "error_generic": "ಏನೋ ತಪ್ಪಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
   "processing": "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ…",
   "yes": "ಹೌದು",
   "no": "ಇಲ್ಲ",
   "none": "ಏನೂ ಇಲ್ಲ",
   "landing_title": "DailySarvam",
   "landing_sub": "ಮಾತಾಡಿ ಅಥವಾ ಬರೆಯಿರಿ — ಜವಾಬ್ದಾರಿ, ಖರ್ಚು, ಪಾವತಿ ಮತ್ತು ಕಲಿಕೆ ಒಂದೇ ಜಾಗದಲ್ಲಿ.",
   "cta_login": "ಪ್ರಾರಂಭಿಸಿ",
   "email_label": "ಇಮೇಲ್",
   "email_placeholder": "name@example.com",
   "send_link": "ಲಾಗಿನ್ ಲಿಂಕ್ / ಕೋಡ್ ಕಳುಹಿಸಿ",
   "link_sent": "ಇಮೇಲ್‌ಗೆ ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ — ಕೆಳಗೆ ಬರೆಯಿರಿ.",
   "otp_label": "ಇಮೇಲ್‌ಗೆ ಬಂದ ಕೋಡ್",
   "verify_otp": "ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಸಿ",
   "signed_in_as": "ಲಾಗಿನ್: {email}",
   "demo_note": "Supabase ಸಂರಚಿಸದೆಯೂ ಡೆಮೊ ಮೋಡ್‌ನಲ್ಲಿ ಆ್ಯಪ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
   "f_do_t": "ಮಾಡಬೇಕಾದದ್ದು (DO)",
   "f_do_d": "ಒಂದೇ ವಾಕ್ಯದಿಂದ ಹಲವು ಜವಾಬ್ದಾರಿಗಳು — ದಿನಾಂಕ ಮತ್ತು ವ್ಯಕ್ತಿಯೊಂದಿಗೆ.",
   "f_save_t": "ಖರ್ಚು (SAVE)",
   "f_save_d": "ದಿನನಿತ್ಯದ ಖರ್ಚು, ಬಜೆಟ್, ಸ್ವೀಕಾರ-ಪಾವತಿ ಹಣ.",
   "f_share_t": "ಹಂಚಿಕೊಳ್ಳಿ (SHARE)",
   "f_share_d": "ಕುಟುಂಬ, ವ್ಯಾಪಾರ ಅಥವಾ ಸಂಸ್ಥೆ — ಒಂದೇ ಕಾರ್ಯಕ್ಷೇತ್ರ, ವಾರದ ಲೆಕ್ಕ.",
   "f_learn_t": "ಕಲಿಯಿರಿ (LEARN)",
   "f_learn_d": "ದಿನಕ್ಕೆ 5 ನಿಮಿಷದ voice roleplay + ಪ್ರತಿಕ್ರಿಯೆ + ಸ್ಕೋರ್.",
   "nav_home": "ಮುಖಪುಟ",
   "nav_money": "ಹಣ",
   "nav_workspace": "ಕಾರ್ಯಕ್ಷೇತ್ರ",
   "nav_learn": "ಕಲಿಯಿರಿ",
   "nav_more": "ಇನ್ನಷ್ಟು",
   "nav_main": "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಷನ್",
   "nav_mic": "ಮಾತಾಡಿ ಸೇರಿಸಿ",
   "mic_title": "ಮಾತಾಡಿ ಅಥವಾ ಬರೆಯಿರಿ",
   "mic_hint": "ಒಂದೇ ವಾಕ್ಯದಲ್ಲಿ ಎಲ್ಲ ಹೇಳಿ — ಆ್ಯಪ್ ತಾನೇ ಜವಾಬ್ದಾರಿ ಮತ್ತು ಖರ್ಚು ಬೇರೆ ಮಾಡುತ್ತದೆ.",
   "mic_record_start": "ರೆಕಾರ್ಡ್ ಮಾಡಿ",
   "mic_record_stop": "ನಿಲ್ಲಿಸಿ",
   "mic_listening": "ಕೇಳುತ್ತಿದೆ…",
   "mic_processing": "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ…",
   "mic_done": "ಆಗಿದೆ",
   "mic_error": "ಧ್ವನಿ ಅರ್ಥವಾಗಲಿಲ್ಲ — ಕೆಳಗೆ ಬರೆಯಿರಿ.",
   "mic_type_instead": "ಬರೆದು ಹೇಳಿ",
   "mic_process": "ಮುಂದುವರಿಸಿ",
   "mic_example": "ಉದಾಹರಣೆ: ನಾಳೆ ಬೆಳಿಗ್ಗೆ 10 ಗಂಟೆಗೆ ಮೀಟಿಂಗ್ ಇದೆ, Plumber ಗೆ ಕರೆ ಮಾಡಬೇಕು.",
   "confirm_title": "ಸರಿಯೇ? ಆಮೇಲೆ ಸೇವ್ ಮಾಡಿ",
   "confirm_hint": "ತಪ್ಪಾಗಿ ಕೇಳಿಸಿದ್ದರೆ ಇಲ್ಲೇ ಸರಿಪಡಿಸಿ.",
   "confirm_save_all": "ಎಲ್ಲ ಸರಿ — ಸೇವ್ ಮಾಡಿ",
   "confirm_add_row": "ಒಂದು ಸಾಲು ಸೇರಿಸಿ",
   "confirm_empty": "ಏನೂ ಸಿಗಲಿಲ್ಲ — ಮತ್ತೆ ಬರೆಯಿರಿ.",
   "confirm_saved": "ಸೇವ್ ಆಗಿದೆ",
   "confirm_queued": "ಆಫ್‌ಲೈನ್ — ಆನ್‌ಲೈನ್ ಆದಾಗ ಸೇವ್ ಆಗುತ್ತದೆ.",
   "home_title": "ಇಂದಿನದು",
   "home_tasks": "ಇಂದಿನ ಜವಾಬ್ದಾರಿಗಳು",
   "home_spending": "ಇಂದಿನ ಖರ್ಚು",
   "home_budget_left": "ಉಳಿದ ಬಜೆಟ್",
   "home_empty_title": "ಇಂದು ಏನೂ ಇಲ್ಲ",
   "home_empty_example": "ಕೆಳಗಿನ 🎤 ಒತ್ತಿ ಮಾತಾಡಿ — ಆ್ಯಪ್ ತಾನೇ ಜೋಡಿಸುತ್ತದೆ.",
   "home_overdue": "ಗಡುವು ಮೀರಿದೆ",
   "home_upcoming": "ಮುಂಬರುವ",
   "home_weekly": "ಈ ವಾರದ ಸಾರಾಂಶ",
   "home_add_text": "ಬರೆದು ಸೇರಿಸಿ",
   "money_title": "ಹಣ",
   "money_today_total": "ಇಂದಿನ ಒಟ್ಟು ಖರ್ಚು",
   "money_month_total": "ಈ ತಿಂಗಳ ಖರ್ಚು",
   "money_budget": "ಮಾಸಿಕ ಬಜೆಟ್",
   "money_set_budget": "ಬಜೆಟ್ ಸೆಟ್ ಮಾಡಿ",
   "money_budget_used": "{pct}% ಬಳಸಲಾಗಿದೆ",
   "money_over_budget": "ಬಜೆಟ್‌ಗಿಂತ {amt} ಹೆಚ್ಚು",
   "money_by_category": "ವರ್ಗದ ಪ್ರಕಾರ",
   "money_add_expense": "ಖರ್ಚು ಸೇರಿಸಿ",
   "money_list": "ಇಂದಿನ ಖರ್ಚು",
   "money_empty": "ಇಂದು ಯಾವುದೇ ಖರ್ಚು ಇಲ್ಲ",
   "money_receivable": "ಸ್ವೀಕಾರ (receivable)",
   "money_payable": "ಪಾವತಿ (payable)",
   "money_mark_done": "ಪೂರ್ಣಗೊಳಿಸಿ",
   "money_mark_verified": "ಪಾವತಿಯಾಗಿದೆ — ಪರಿಶೀಲಿಸಿ",
   "money_followup": "ಜ್ಞಾಪನೆ ಸಂದೇಶ ರಚಿಸಿ",
   "money_followup_copied": "ಸಂದೇಶ ಸಿದ್ಧ — ನಕಲಾಗಿದೆ.",
   "money_new_payment": "ಹೊಸ ಪಾವತಿ ಸೇರಿಸಿ",
   "money_counterparty": "ಯಾರ ಜೊತೆ",
   "money_invoice": "ಬಿಲ್ / ಇನ್‌ವಾಯ್ಸ್ ಸಂಖ್ಯೆ",
   "money_due": "ಗಡುವು",
   "money_payment_status": "ಸ್ಥಿತಿ",
   "money_payment_pending": "ಬಾಕಿ",
   "money_payment_paid": "ಪಾವತಿಯಾಗಿದೆ",
   "money_whatsapp": "WhatsApp ಗೆ ಕಳುಹಿಸಿ",
   "money_no_payments": "ಬಾಕಿ ಪಾವತಿ ಇಲ್ಲ",
   "family_title": "ಕುಟುಂಬ",
   "business_title": "ವ್ಯಾಪಾರ",
   "org_title": "ಸಂಸ್ಥೆ",
   "ws_members": "ಸದಸ್ಯರು",
   "ws_invite_code": "ಸೇರುವ ಕೋಡ್",
   "ws_invite_hint": "ಈ ಕೋಡ್ ಇನ್ನೊಬ್ಬ ಸದಸ್ಯರಿಗೆ ಕೊಡಿ — ಅವರು 'ಇನ್ನಷ್ಟು' ಪುಟದಿಂದ ಸೇರಬಹುದು.",
   "ws_join_code": "ಕೋಡ್ ಬರೆಯಿರಿ",
   "ws_join": "ಸೇರಿ",
   "ws_joined": "ಸೇರಿದ್ದೀರಿ",
   "ws_assign_to": "ಯಾರಿಗೆ ನಿಯೋಜಿಸಬೇಕು",
   "ws_unassigned": "ಯಾರಿಗೂ ಇಲ್ಲ",
   "ws_weekly": "ವಾರದ ಲೆಕ್ಕ",
   "ws_weekly_done": "ಪೂರ್ಣವಾದವು",
   "ws_weekly_pending": "ಬಾಕಿ",
   "ws_tasks": "ಜವಾಬ್ದಾರಿಗಳು",
   "ws_empty": "ಇನ್ನೂ ಏನೂ ಇಲ್ಲ — 🎤 ಒತ್ತಿ ಮೊದಲ ಜವಾಬ್ದಾರಿ ಸೇರಿಸಿ.",
   "ws_add_task": "ಹೊಸ ಕೆಲಸ ಸೇರಿಸಿ",
   "ws_create": "ಹೊಸ ಕಾರ್ಯಕ್ಷೇತ್ರ ರಚಿಸಿ",
   "ws_name": "ಕಾರ್ಯಕ್ಷೇತ್ರದ ಹೆಸರು",
   "ws_kind": "ಪ್ರಕಾರ",
   "ws_kind_personal": "ವೈಯಕ್ತಿಕ",
   "ws_kind_family": "ಕುಟುಂಬ",
   "ws_kind_business": "ವ್ಯಾಪಾರ",
   "ws_kind_organisation": "ಸಂಸ್ಥೆ",
   "org_week_title": "ಈ ವಾರದ ವರದಿ",
   "org_per_member": "ಸದಸ್ಯರ ಪ್ರಕಾರ",
   "learn_title": "ಕಲಿಯಿರಿ — 5 ನಿಮಿಷದ roleplay",
   "learn_today": "ಇಂದಿನ ಅಭ್ಯಾಸ",
   "learn_start": "ಪ್ರಾರಂಭಿಸಿ",
   "learn_record": "ನಿಮ್ಮ ಉತ್ತರ ಹೇಳಿ",
   "learn_answer": "ನಿಮ್ಮ ಉತ್ತರ",
   "learn_get_feedback": "ಪ್ರತಿಕ್ರಿಯೆ ಪಡೆಯಿರಿ",
   "learn_feedback": "ಪ್ರತಿಕ್ರಿಯೆ",
   "learn_score": "ಸ್ಕೋರ್",
   "learn_progress": "ನಿಮ್ಮ ಪ್ರಗತಿ",
   "learn_sessions": "ಪೂರ್ಣಗೊಂಡ ಅಭ್ಯಾಸಗಳು",
   "learn_avg": "ಸರಾಸರಿ ಸ್ಕೋರ್",
   "learn_empty": "ಇನ್ನೂ ಅಭ್ಯಾಸ ಇಲ್ಲ — ಮೇಲಿನಿಂದ ಪ್ರಾರಂಭಿಸಿ.",
   "learn_tips": "ಉತ್ತಮ ಉತ್ತರಕ್ಕೆ ಮುಖ್ಯಾಂಶಗಳು",
   "learn_speak_prompt": "ಪ್ರಶ್ನೆ ಕೇಳಿ",
   "more_title": "ಇನ್ನಷ್ಟು",
   "more_language": "ಭಾಷೆ",
   "more_workspace": "ಕಾರ್ಯಕ್ಷೇತ್ರ",
   "more_install_title": "ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ",
   "more_install_text": "ಬ್ರೌಸರ್ ಮೆನುವಿನಿಂದ 'Add to Home screen' ಆಯ್ಕೆಮಾಡಿ — ಆಮೇಲೆ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ.",
   "more_about": "ಆ್ಯಪ್ ಬಗ್ಗೆ",
   "more_about_text": "DailySarvam ಒಂದು free, open-source (AGPL-3.0), voice-first ಆ್ಯಪ್. ಭಾಷೆಗಳು: ಗುಜರಾತಿ, ಹಿಂದಿ, English. AI: Sarvam.",
   "more_account": "ಖಾತೆ",
   "status_pending": "ಬಾಕಿ",
   "status_confirmed": "ದೃಢಪಟ್ಟಿದೆ",
   "status_done": "ಪೂರ್ಣ",
   "status_verified": "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
   "kind_task": "ಕೆಲಸ",
   "kind_expense": "ಖರ್ಚು",
   "kind_payment": "ಪಾವತಿ",
   "kind_practice": "ಅಭ್ಯಾಸ",
   "cat_food": "ಆಹಾರ",
   "cat_groceries": "ದಿನಸಿ",
   "cat_fuel": "ಇಂಧನ",
   "cat_transport": "ವಾಹನ",
   "cat_medicine": "ಔಷಧ",
   "cat_utilities": "ವಿದ್ಯುತ್-ನೀರು",
   "cat_bill": "ಬಿಲ್",
   "cat_other": "ಇತರೆ",
   "unit_days": "ದಿನ",
   "kind": "ಪ್ರಕಾರ",
   "category": "ವರ್ಗ",
   "nav_service": "ಸೇವೆ",
   "sv_title": "ಸೇವೆ / ವೆಂಡರ್ ಕರೆ",
   "sv_demo_note": "ಡೆಮೊ: ನಿಜವಾದ ಕರೆ ಆಗುವುದಿಲ್ಲ — ಕರೆ ಸಿಮ್ಯುಲೇಟ್ ಆಗುತ್ತದೆ.",
   "sv_new_request": "ಹೊಸ ವಿನಂತಿ",
   "sv_service_type": "ಸೇವೆಯ ಪ್ರಕಾರ",
   "sv_service_plumbing": "ಪ್ಲಂಬಿಂಗ್",
   "sv_service_electrical": "ಎಲೆಕ್ಟ್ರಿಕಲ್",
   "sv_service_ac": "ಎಸಿ",
   "sv_service_tv": "ಟಿವಿ / ಕೇಬಲ್",
   "sv_service_supplier": "ಪೂರೈಕೆದಾರ",
   "sv_service_other": "ಇತರೆ",
   "sv_budget_max": "ಬಜೆಟ್ ಮಿತಿ (₹)",
   "sv_budget_target": "ಗುರಿ ಮೊತ್ತ (₹)",
   "sv_min_exp": "ಕನಿಷ್ಠ ಅನುಭವ (ವರ್ಷ)",
   "sv_radius": "ತ್ರಿಜ್ಯ (ಕಿ.ಮೀ)",
   "sv_max_attempts": "ಗರಿಷ್ಠ ಕರೆ",
   "sv_locality": "ಪ್ರದೇಶ",
   "sv_description": "ವಿವರ",
   "sv_requests": "ನನ್ನ ವಿನಂತಿಗಳು",
   "sv_no_requests": "ಇನ್ನೂ ವಿನಂತಿ ಇಲ್ಲ",
   "sv_find_candidates": "ವೆಂಡರ್ ಹುಡುಕಿ",
   "sv_candidates": "ವೆಂಡರ್ ಪಟ್ಟಿ",
   "sv_score": "ಸ್ಕೋರ್",
   "sv_gate_pass": "ಪಾಸ್",
   "sv_gate_fail": "ಹೊರಗೆ",
   "sv_start_call": "ಮುಂದಿನ ಕರೆ ಮಾಡಿ",
   "sv_call_active": "ಒಂದು ಕರೆ ನಡೆಯುತ್ತಿದೆ — ಮುಗಿದ ಮೇಲೆಯೇ ಮುಂದಿನದು",
   "sv_quote": "ದರ",
   "sv_visit_fee": "ವಿಜಿಟ್ ಶುಲ್ಕ",
   "sv_labour": "ಕೂಲಿ",
   "sv_materials": "ಸಾಮಗ್ರಿ",
   "sv_travel": "ಪ್ರಯಾಣ",
   "sv_tax": "ತೆರಿಗೆ",
   "sv_total": "ಒಟ್ಟು",
   "sv_availability": "ಲಭ್ಯತೆ",
   "sv_warranty": "ವಾರಂಟಿ",
   "sv_book": "ಬುಕ್ ಮಾಡಿ",
   "sv_release_address": "ವಿಳಾಸ ಹಂಚಿಕೊಳ್ಳಿ",
   "sv_address": "ವಿಳಾಸ",
   "sv_address_note": "ವಿಳಾಸ ಸರ್ವರ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ; ಹಂಚಿಕೊಂಡಾಗ ಮಾತ್ರ ವೆಂಡರ್‌ಗೆ ಕಾಣುತ್ತದೆ.",
   "sv_booked": "ಬುಕಿಂಗ್ ಆಗಿದೆ",
   "sv_timeline": "ಟೈಮ್‌ಲೈನ್",
   "sv_attempts": "ಕರೆ ಪ್ರಯತ್ನಗಳು",
   "sv_exhausted": "ಎಲ್ಲ ವೆಂಡರ್ ಮುಗಿದರು — ಯಾವುದೇ ಹೊಂದಾಣಿಕೆ ಇಲ್ಲ",
   "sv_via_python": "ಮ್ಯಾಚಿಂಗ್: Python",
   "sv_via_js": "ಮ್ಯಾಚಿಂಗ್: JS (fallback)",
   "sv_need_candidates": "ಮೊದಲು ವೆಂಡರ್ ಹುಡುಕಿ",
   "sv_partial": "ಅಪೂರ್ಣ ಹೊಂದಾಣಿಕೆ",
   "sv_wait": "ಸ್ವಲ್ಪ ಕಾಯಿರಿ…",
   "rem_due": "ನೆನಪಿದೆ",
   "rem_done": "ಮುಗಿದಿದೆ",
   "rem_snooze": "ನಂತರ (30 ನಿಮಿಷ)",
   "rem_snoozed": "30 ನಿಮಿಷಗಳ ನಂತರ ನೆನಪಿಸುತ್ತದೆ",
   "memory_title": "ಮೆಮೊರಿ (ಮೆಮೊರಿ)",
   "memory_empty": "ಇನ್ನೂ ಯಾವುದೇ ಮೆಮೊರಿ ಇಲ್ಲ — ಹೇಳಿ ಅಥವಾ ಬರೆಯಿರಿ, ಅದು ನೆನಪಿನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.",
   "memory_forget": "ಮರೆತುಬಿಡಿ",
   "sv_source": "ಮೂಲ",
   "sv_questions": "ನಿಮಗಾಗಿ ಪ್ರಶ್ನೆಗಳು",
   "q_budget_max": "ನಿಮ್ಮ ಗರಿಷ್ಠ ಬಜೆಟ್ ಮಿತಿ ಎಷ್ಟು?",
   "q_min_experience": "ಮಾರಾಟಗಾರರ ಕನಿಷ್ಠ ಅನುಭವ ಎಷ್ಟು ವರ್ಷ ಇರಬೇಕು?",
   "q_time_window": "ಫೋನ್ ಮಾಡಲು ನಿಮಗೆ ಯಾವ ಸಮಯ ಅನುಕೂಲಕರವಾಗಿದೆ?",
   "q_locality": "ನಿಮ್ಮ ಪ್ರದೇಶ ಯಾವುದು?"
  }
  ```

### i18n/ml.json — modified
- 2026-12-26 21:22 IST · `i18n/ml.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "നിങ്ങളുടെ ദൈനംദിന ജീവിതത്തിന്റെ ഓർമ്മശക്തി — പറയൂ, ക്രമീകരിക്കൂ, പൂർത്തിയാക്കൂ.",
    "save": "സേവ് ചെയ്യുക",
    "cancel": "റദ്ദാക്കുക",
    "close": "അടയ്ക്കുക",
    "delete": "ഇല്ലാതാക്കുക",
    "edit": "തിരുത്തുക",
    "add": "ചേർക്കുക",
    "back": "തിരികെ",
    "loading": "ലോഡ് ചെയ്യുന്നു…",
    "retry": "വീണ്ടും ശ്രമിക്കുക",
    "copy": "കോപ്പി ചെയ്യുക",
    "copied": "കോപ്പി ആയി",
    "logout": "ലോഗ് ഔട്ട്",
    "login": "ലോഗിൻ",
    "language": "ഭാഷ",
    "workspace": "വർക്ക്‌സ്പേസ്",
    "name": "പേര്",
    "amount": "തുക",
    "date": "തീയതി",
    "person": "വ്യക്തി",
    "status": "നില",
    "title": "ശീർഷകം",
    "today": "ഇന്ന്",
    "this_week": "ഈ ആഴ്ച",
    "demo_mode": "ഡെമോ മോഡ് — Supabase സജ്ജീകരിച്ചിട്ടില്ല, ഡാറ്റ ഈ ഉപകരണത്തിൽ മാത്രം സൂക്ഷിക്കുന്നു.",
    "offline": "ഇന്റർനെറ്റ് ഇല്ല — വായിക്കാം, ഓൺലൈനായാൽ വീണ്ടും സേവ് ചെയ്യും.",
    "online_again": "വീണ്ടും ഓൺലൈൻ — ബാക്കിയുള്ളത് സേവ് ആയി.",
    "error_generic": "എന്തോ കുഴപ്പം സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.",
    "processing": "പ്രോസസ്സ് ചെയ്യുന്നു…",
    "yes": "അതെ",
    "no": "ഇല്ല",
    "none": "ഒന്നുമില്ല",
    "landing_title": "DailySarvam",
    "landing_sub": "പറയൂ അല്ലെങ്കിൽ എഴുതൂ — ഉത്തരവാദിത്വം, ചെലവ്, പേയ്മെന്റ്, പഠനം എന്നിവയെല്ലാം ഒരിടത്ത്.",
    "cta_login": "ആരംഭിക്കുക",
    "email_label": "ഇമെയിൽ",
    "email_placeholder": "name@example.com",
    "send_link": "ലോഗിൻ ലിങ്ക് / കോഡ് അയയ്ക്കുക",
    "link_sent": "ഇമെയിലിൽ കോഡ് അയച്ചിട്ടുണ്ട് — താഴെ എഴുതുക.",
    "otp_label": "ഇമെയിലിൽ വന്ന കോഡ്",
    "verify_otp": "പരിശോധിച്ച് മുന്നോട്ട് പോകുക",
    "signed_in_as": "ലോഗിൻ: {email}",
    "demo_note": "Supabase കോൺഫിഗർ ചെയ്യാതെയും ഡെമോ മോഡിൽ ആപ്പ് പ്രവർത്തിക്കും.",
    "f_do_t": "ചെയ്യേണ്ടത് (DO)",
    "f_do_d": "ഒരു വാക്യത്തിൽ നിന്ന് പല ഉത്തരവാദിത്വങ്ങളും — തീയതിയും വ്യക്തിയും സഹിതം.",
    "f_save_t": "ചെലവ് (SAVE)",
    "f_save_d": "ദൈനംദിന ചെലവ്, ബജറ്റ്, ലഭിക്കാനും നൽകാനുമുള്ള പേയ്മെന്റുകൾ.",
    "f_share_t": "പങ്കിടുക (SHARE)",
    "f_share_d": "കുടുംബം, ബിസിനസ് അല്ലെങ്കിൽ സംഘടന — ഒരേ വർക്ക്‌സ്പേസ്, ആഴ്ചതോറുമുള്ള കണക്ക്.",
    "f_learn_t": "പഠിക്കുക (LEARN)",
    "f_learn_d": "ദിവസവും 5 മിനിറ്റ് വോയ്സ് റോൾപ്ലേ + ഫീഡ്ബാക്ക് + സ്കോർ.",
    "nav_home": "ഹോം",
    "nav_money": "പണം",
    "nav_workspace": "വർക്ക്‌സ്പേസ്",
    "nav_learn": "പഠിക്കുക",
    "nav_more": "കൂടുതൽ",
    "nav_main": "പ്രധാന നാവിഗേഷൻ",
    "nav_mic": "പറഞ്ഞ് ചേർക്കുക",
    "mic_title": "പറയൂ അല്ലെങ്കിൽ എഴുതൂ",
    "mic_hint": "ഒരു വാക്യത്തിൽ എല്ലാം പറയൂ — ആപ്പ് തന്നെ ഉത്തരവാദിത്വവും ചെലവും വേർതിരിക്കും.",
    "mic_record_start": "റെക്കോർഡ് ചെയ്യുക",
    "mic_record_stop": "നിർത്തുക",
    "mic_listening": "കേൾക്കുന്നു…",
    "mic_processing": "പ്രോസസ്സ് ചെയ്യുന്നു…",
    "mic_done": "കഴിഞ്ഞു",
    "mic_error": "ശബ്ദം മനസ്സിലായില്ല — താഴെ എഴുതുക.",
    "mic_type_instead": "എഴുതി പറയുക",
    "mic_process": "മുന്നോട്ട് പോകുക",
    "mic_example": "ഉദാഹരണം: നാളെ രാവിലെ 10-ന് മീറ്റിംഗ് ഉണ്ട്, Plumber-നെ ഫോൺ ചെയ്യണം.",
    "confirm_title": "ശരിയാണോ? എന്നിട്ട് സേവ് ചെയ്യുക",
    "confirm_hint": "തെറ്റായി കേട്ടെങ്കിൽ ഇവിടെ തന്നെ തിരുത്തുക.",
    "confirm_save_all": "എല്ലാം ശരിയാണ് — സേവ് ചെയ്യുക",
    "confirm_add_row": "ഒരു വരി ചേർക്കുക",
    "confirm_empty": "ഒന്നും കണ്ടെത്തിയില്ല — വീണ്ടും എഴുതുക.",
    "confirm_saved": "സേവ് ആയി",
    "confirm_queued": "ഓഫ്ലൈൻ — ഓൺലൈനായാൽ സേവ് ചെയ്യും.",
    "home_title": "ഇന്നത്തേത്",
    "home_tasks": "ഇന്നത്തെ ഉത്തരവാദിത്വങ്ങൾ",
    "home_spending": "ഇന്നത്തെ ചെലവ്",
    "home_budget_left": "ബജറ്റ് ബാക്കി",
    "home_empty_title": "ഇന്ന് ഒന്നുമില്ല",
    "home_empty_example": "താഴെയുള്ള 🎤 അമർത്തി പറയൂ — ആപ്പ് തന്നെ ക്രമീകരിക്കും.",
    "home_overdue": "കാലഹരണപ്പെട്ടു",
    "home_upcoming": "വരാനിരിക്കുന്നത്",
    "home_weekly": "ഈ ആഴ്ചയുടെ സാരാംശം",
    "home_add_text": "എഴുതി ചേർക്കുക",
    "money_title": "പണം",
    "money_today_total": "ഇന്നത്തെ ആകെ ചെലവ്",
    "money_month_total": "ഈ മാസത്തെ ചെലവ്",
    "money_budget": "മാസ ബജറ്റ്",
    "money_set_budget": "ബജറ്റ് സജ്ജീകരിക്കുക",
    "money_budget_used": "{pct}% ഉപയോഗിച്ചു",
    "money_over_budget": "ബജറ്റിൽ {amt} കൂടുതൽ",
    "money_by_category": "വിഭാഗം അനുസരിച്ച്",
    "money_add_expense": "ചെലവ് ചേർക്കുക",
    "money_list": "ഇന്നത്തെ ചെലവ്",
    "money_empty": "ഇന്ന് ചെലവൊന്നുമില്ല",
    "money_receivable": "ലഭിക്കാനുള്ളത് (receivable)",
    "money_payable": "നൽകാനുള്ളത് (payable)",
    "money_mark_done": "പൂർത്തിയായി",
    "money_mark_verified": "പേയ്മെന്റ് ആയി — പരിശോധിച്ചു",
    "money_followup": "ഓർമ്മപ്പെടുത്തൽ സന്ദേശം ഉണ്ടാക്കുക",
    "money_followup_copied": "സന്ദേശം തയ്യാർ — കോപ്പി ആയി.",
    "money_new_payment": "പുതിയ പേയ്മെന്റ് ചേർക്കുക",
    "money_counterparty": "ആരുമായി",
    "money_invoice": "ബിൽ / ഇൻവോയ്സ് നമ്പർ",
    "money_due": "അവസാന തീയതി",
    "money_payment_status": "നില",
    "money_payment_pending": "ബാക്കി",
    "money_payment_paid": "അടച്ചു",
    "money_whatsapp": "WhatsApp-ൽ അയയ്ക്കുക",
    "money_no_payments": "ബാക്കി പേയ്മെന്റുകളൊന്നുമില്ല",
    "family_title": "കുടുംബം",
    "business_title": "ബിസിനസ്",
    "org_title": "സംഘടന",
    "ws_members": "അംഗങ്ങൾ",
    "ws_invite_code": "ചേരാനുള്ള കോഡ്",
    "ws_invite_hint": "ഈ കോഡ് മറ്റൊരു അംഗത്തിന് നൽകൂ — അവർ 'കൂടുതൽ' പേജിൽ നിന്ന് ചേരാം.",
    "ws_join_code": "കോഡ് എഴുതുക",
    "ws_join": "ചേരുക",
    "ws_joined": "ചേർന്നു",
    "ws_assign_to": "ആർക്ക് നൽകണം",
    "ws_unassigned": "ആർക്കും അല്ല",
    "ws_weekly": "ആഴ്ചതോറുമുള്ള കണക്ക്",
    "ws_weekly_done": "പൂർത്തിയായത്",
    "ws_weekly_pending": "ബാക്കി",
    "ws_tasks": "ഉത്തരവാദിത്വങ്ങൾ",
    "ws_empty": "ഇതുവരെ ഒന്നുമില്ല — 🎤 അമർത്തി ആദ്യ ഉത്തരവാദിത്വം ചേർക്കുക.",
    "ws_add_task": "പുതിയ ജോലി ചേർക്കുക",
    "ws_create": "പുതിയ വർക്ക്‌സ്പേസ് ഉണ്ടാക്കുക",
    "ws_name": "വർക്ക്‌സ്പേസിന്റെ പേര്",
    "ws_kind": "തരം",
    "ws_kind_personal": "വ്യക്തിഗതം",
    "ws_kind_family": "കുടുംബം",
    "ws_kind_business": "ബിസിനസ്",
    "ws_kind_organisation": "സംഘടന",
    "org_week_title": "ഈ ആഴ്ചയുടെ റിപ്പോർട്ട്",
    "org_per_member": "അംഗം അനുസരിച്ച്",
    "learn_title": "പഠിക്കുക — 5 മിനിറ്റ് റോൾപ്ലേ",
    "learn_today": "ഇന്നത്തെ പഠനം",
    "learn_start": "ആരംഭിക്കുക",
    "learn_record": "നിങ്ങളുടെ മറുപടി പറയുക",
    "learn_answer": "നിങ്ങളുടെ മറുപടി",
    "learn_get_feedback": "ഫീഡ്ബാക്ക് വാങ്ങുക",
    "learn_feedback": "ഫീഡ്ബാക്ക്",
    "learn_score": "സ്കോർ",
    "learn_progress": "നിങ്ങളുടെ പുരോഗതി",
    "learn_sessions": "പൂർത്തിയാക്കിയ പഠനങ്ങൾ",
    "learn_avg": "ശരാശരി സ്കോർ",
    "learn_empty": "ഇതുവരെ പഠനമൊന്നുമില്ല — മുകളിൽ നിന്ന് ആരംഭിക്കുക.",
    "learn_tips": "നല്ല മറുപടി നൽകാനുള്ള കാര്യങ്ങൾ",
    "learn_speak_prompt": "ചോദ്യം കേൾക്കുക",
    "more_title": "കൂടുതൽ",
    "more_language": "ഭാഷ",
    "more_workspace": "വർക്ക്‌സ്പേസ്",
    "more_install_title": "ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക",
    "more_install_text": "ബ്രൗസർ മെനുവിൽ നിന്ന് 'Add to Home screen' തിരഞ്ഞെടുക്കുക — എന്നിട്ട് ഓഫ്ലൈനായും പ്രവർത്തിക്കും.",
    "more_about": "ആപ്പിനെക്കുറിച്ച്",
    "more_about_text": "DailySarvam ഒരു free, open-source (AGPL-3.0), voice-first ആപ്പാണ്. ഭാഷ: ഗുജറാത്തി, ഹിന്ദി, English. AI: Sarvam.",
    "more_account": "അക്കൗണ്ട്",
    "status_pending": "ബാക്കി",
    "status_confirmed": "ഉറപ്പായി",
    "status_done": "പൂർത്തി",
    "status_verified": "പരിശോധിച്ചു",
    "kind_task": "ജോലി",
    "kind_expense": "ചെലവ്",
    "kind_payment": "പേയ്മെന്റ്",
    "kind_practice": "പരിശീലനം",
    "cat_food": "ഭക്ഷണം",
    "cat_groceries": "പലചരക്ക്",
    "cat_fuel": "ഇന്ധനം",
    "cat_transport": "വാഹനം",
    "cat_medicine": "മരുന്ന്",
    "cat_utilities": "വൈദ്യുതി-വെള്ളം",
    "cat_bill": "ബിൽ",
    "cat_other": "മറ്റുള്ളവ",
    "unit_days": "ദിവസം",
    "kind": "തരം",
    "category": "വിഭാഗം",
    "nav_service": "സേവനം",
    "sv_title": "സേവനം / വെണ്ടർ കോൾ",
    "sv_demo_note": "ഡെമോ: യഥാർത്ഥ ഫോൺ പോകുന്നില്ല — കോൾ സിമുലേറ്റ് ചെയ്യുന്നു.",
    "sv_new_request": "പുതിയ അഭ്യർത്ഥന",
    "sv_service_type": "സേവനത്തിന്റെ തരം",
    "sv_service_plumbing": "പ്ലംബിംഗ്",
    "sv_service_electrical": "ഇലക്ട്രിക്കൽ",
    "sv_service_ac": "എസി",
    "sv_service_tv": "ടിവി / കേബിൾ",
    "sv_service_supplier": "സപ്ലയർ",
    "sv_service_other": "മറ്റുള്ളവ",
    "sv_budget_max": "ബജറ്റ് പരിധി (₹)",
    "sv_budget_target": "ലക്ഷ്യ തുക (₹)",
    "sv_min_exp": "കുറഞ്ഞ അനുഭവം (വർഷം)",
    "sv_radius": "ആരം (കിമീ)",
    "sv_max_attempts": "പരമാവധി കോളുകൾ",
    "sv_locality": "പ്രദേശം",
    "sv_description": "വിവരണം",
    "sv_requests": "എന്റെ അഭ്യർത്ഥനകൾ",
    "sv_no_requests": "ഇതുവരെ അഭ്യർത്ഥനകളില്ല",
    "sv_find_candidates": "വെണ്ടർ കണ്ടെത്തുക",
    "sv_candidates": "വെണ്ടർ പട്ടിക",
    "sv_score": "സ്കോർ",
    "sv_gate_pass": "പാസ്",
    "sv_gate_fail": "പുറത്ത്",
    "sv_start_call": "അടുത്ത കോൾ ചെയ്യുക",
    "sv_call_active": "ഒരു കോൾ നടക്കുന്നു — അത് കഴിഞ്ഞിട്ടേ അടുത്തത്",
    "sv_quote": "വില",
    "sv_visit_fee": "വിസിറ്റ് ഫീ",
    "sv_labour": "കൂലി",
    "sv_materials": "മെറ്റീരിയൽ",
    "sv_travel": "യാത്രച്ചെലവ്",
    "sv_tax": "നികുതി",
    "sv_total": "ആകെ",
    "sv_availability": "ലഭ്യത",
    "sv_warranty": "വാറന്റി",
    "sv_book": "ബുക്ക് ചെയ്യുക",
    "sv_release_address": "വിലാസം പങ്കിടുക",
    "sv_address": "വിലാസം",
    "sv_address_note": "വിലാസം സെർവറിൽ സൂക്ഷിക്കുന്നില്ല; പങ്കിടുമ്പോൾ മാത്രമേ വെണ്ടറിന് കാണാം.",
    "sv_booked": "ബുക്കിംഗ് ആയി",
    "sv_timeline": "ടൈംലൈൻ",
    "sv_attempts": "കോൾ ശ്രമങ്ങൾ",
    "sv_exhausted": "എല്ലാ വെണ്ടർമാരും കഴിഞ്ഞു — പൊരുത്തമില്ല",
    "sv_via_python": "മാച്ചിംഗ്: Python",
    "sv_via_js": "മാച്ചിംഗ്: JS (fallback)",
    "sv_need_candidates": "ആദ്യം വെണ്ടർ കണ്ടെത്തുക",
    "sv_partial": "അപൂർണ്ണ മാച്ച്",
    "sv_wait": "കുറച്ച് നേരം…"
  }
  ```
  after:
  ```
   "app_tagline": "നിങ്ങളുടെ ദൈനംദിന ജീവിതത്തിന്റെ ഓർമ്മശക്തി — പറയൂ, ക്രമീകരിക്കൂ, പൂർത്തിയാക്കൂ.",
   "save": "സേവ് ചെയ്യുക",
   "cancel": "റദ്ദാക്കുക",
   "close": "അടയ്ക്കുക",
   "delete": "ഇല്ലാതാക്കുക",
   "edit": "തിരുത്തുക",
   "add": "ചേർക്കുക",
   "back": "തിരികെ",
   "loading": "ലോഡ് ചെയ്യുന്നു…",
   "retry": "വീണ്ടും ശ്രമിക്കുക",
   "copy": "കോപ്പി ചെയ്യുക",
   "copied": "കോപ്പി ആയി",
   "logout": "ലോഗ് ഔട്ട്",
   "login": "ലോഗിൻ",
   "language": "ഭാഷ",
   "workspace": "വർക്ക്‌സ്പേസ്",
   "name": "പേര്",
   "amount": "തുക",
   "date": "തീയതി",
   "person": "വ്യക്തി",
   "status": "നില",
   "title": "ശീർഷകം",
   "today": "ഇന്ന്",
   "this_week": "ഈ ആഴ്ച",
   "demo_mode": "ഡെമോ മോഡ് — Supabase സജ്ജീകരിച്ചിട്ടില്ല, ഡാറ്റ ഈ ഉപകരണത്തിൽ മാത്രം സൂക്ഷിക്കുന്നു.",
   "offline": "ഇന്റർനെറ്റ് ഇല്ല — വായിക്കാം, ഓൺലൈനായാൽ വീണ്ടും സേവ് ചെയ്യും.",
   "online_again": "വീണ്ടും ഓൺലൈൻ — ബാക്കിയുള്ളത് സേവ് ആയി.",
   "error_generic": "എന്തോ കുഴപ്പം സംഭവിച്ചു. വീണ്ടും ശ്രമിക്കുക.",
   "processing": "പ്രോസസ്സ് ചെയ്യുന്നു…",
   "yes": "അതെ",
   "no": "ഇല്ല",
   "none": "ഒന്നുമില്ല",
   "landing_title": "DailySarvam",
   "landing_sub": "പറയൂ അല്ലെങ്കിൽ എഴുതൂ — ഉത്തരവാദിത്വം, ചെലവ്, പേയ്മെന്റ്, പഠനം എന്നിവയെല്ലാം ഒരിടത്ത്.",
   "cta_login": "ആരംഭിക്കുക",
   "email_label": "ഇമെയിൽ",
   "email_placeholder": "name@example.com",
   "send_link": "ലോഗിൻ ലിങ്ക് / കോഡ് അയയ്ക്കുക",
   "link_sent": "ഇമെയിലിൽ കോഡ് അയച്ചിട്ടുണ്ട് — താഴെ എഴുതുക.",
   "otp_label": "ഇമെയിലിൽ വന്ന കോഡ്",
   "verify_otp": "പരിശോധിച്ച് മുന്നോട്ട് പോകുക",
   "signed_in_as": "ലോഗിൻ: {email}",
   "demo_note": "Supabase കോൺഫിഗർ ചെയ്യാതെയും ഡെമോ മോഡിൽ ആപ്പ് പ്രവർത്തിക്കും.",
   "f_do_t": "ചെയ്യേണ്ടത് (DO)",
   "f_do_d": "ഒരു വാക്യത്തിൽ നിന്ന് പല ഉത്തരവാദിത്വങ്ങളും — തീയതിയും വ്യക്തിയും സഹിതം.",
   "f_save_t": "ചെലവ് (SAVE)",
   "f_save_d": "ദൈനംദിന ചെലവ്, ബജറ്റ്, ലഭിക്കാനും നൽകാനുമുള്ള പേയ്മെന്റുകൾ.",
   "f_share_t": "പങ്കിടുക (SHARE)",
   "f_share_d": "കുടുംബം, ബിസിനസ് അല്ലെങ്കിൽ സംഘടന — ഒരേ വർക്ക്‌സ്പേസ്, ആഴ്ചതോറുമുള്ള കണക്ക്.",
   "f_learn_t": "പഠിക്കുക (LEARN)",
   "f_learn_d": "ദിവസവും 5 മിനിറ്റ് വോയ്സ് റോൾപ്ലേ + ഫീഡ്ബാക്ക് + സ്കോർ.",
   "nav_home": "ഹോം",
   "nav_money": "പണം",
   "nav_workspace": "വർക്ക്‌സ്പേസ്",
   "nav_learn": "പഠിക്കുക",
   "nav_more": "കൂടുതൽ",
   "nav_main": "പ്രധാന നാവിഗേഷൻ",
   "nav_mic": "പറഞ്ഞ് ചേർക്കുക",
   "mic_title": "പറയൂ അല്ലെങ്കിൽ എഴുതൂ",
   "mic_hint": "ഒരു വാക്യത്തിൽ എല്ലാം പറയൂ — ആപ്പ് തന്നെ ഉത്തരവാദിത്വവും ചെലവും വേർതിരിക്കും.",
   "mic_record_start": "റെക്കോർഡ് ചെയ്യുക",
   "mic_record_stop": "നിർത്തുക",
   "mic_listening": "കേൾക്കുന്നു…",
   "mic_processing": "പ്രോസസ്സ് ചെയ്യുന്നു…",
   "mic_done": "കഴിഞ്ഞു",
   "mic_error": "ശബ്ദം മനസ്സിലായില്ല — താഴെ എഴുതുക.",
   "mic_type_instead": "എഴുതി പറയുക",
   "mic_process": "മുന്നോട്ട് പോകുക",
   "mic_example": "ഉദാഹരണം: നാളെ രാവിലെ 10-ന് മീറ്റിംഗ് ഉണ്ട്, Plumber-നെ ഫോൺ ചെയ്യണം.",
   "confirm_title": "ശരിയാണോ? എന്നിട്ട് സേവ് ചെയ്യുക",
   "confirm_hint": "തെറ്റായി കേട്ടെങ്കിൽ ഇവിടെ തന്നെ തിരുത്തുക.",
   "confirm_save_all": "എല്ലാം ശരിയാണ് — സേവ് ചെയ്യുക",
   "confirm_add_row": "ഒരു വരി ചേർക്കുക",
   "confirm_empty": "ഒന്നും കണ്ടെത്തിയില്ല — വീണ്ടും എഴുതുക.",
   "confirm_saved": "സേവ് ആയി",
   "confirm_queued": "ഓഫ്ലൈൻ — ഓൺലൈനായാൽ സേവ് ചെയ്യും.",
   "home_title": "ഇന്നത്തേത്",
   "home_tasks": "ഇന്നത്തെ ഉത്തരവാദിത്വങ്ങൾ",
   "home_spending": "ഇന്നത്തെ ചെലവ്",
   "home_budget_left": "ബജറ്റ് ബാക്കി",
   "home_empty_title": "ഇന്ന് ഒന്നുമില്ല",
   "home_empty_example": "താഴെയുള്ള 🎤 അമർത്തി പറയൂ — ആപ്പ് തന്നെ ക്രമീകരിക്കും.",
   "home_overdue": "കാലഹരണപ്പെട്ടു",
   "home_upcoming": "വരാനിരിക്കുന്നത്",
   "home_weekly": "ഈ ആഴ്ചയുടെ സാരാംശം",
   "home_add_text": "എഴുതി ചേർക്കുക",
   "money_title": "പണം",
   "money_today_total": "ഇന്നത്തെ ആകെ ചെലവ്",
   "money_month_total": "ഈ മാസത്തെ ചെലവ്",
   "money_budget": "മാസ ബജറ്റ്",
   "money_set_budget": "ബജറ്റ് സജ്ജീകരിക്കുക",
   "money_budget_used": "{pct}% ഉപയോഗിച്ചു",
   "money_over_budget": "ബജറ്റിൽ {amt} കൂടുതൽ",
   "money_by_category": "വിഭാഗം അനുസരിച്ച്",
   "money_add_expense": "ചെലവ് ചേർക്കുക",
   "money_list": "ഇന്നത്തെ ചെലവ്",
   "money_empty": "ഇന്ന് ചെലവൊന്നുമില്ല",
   "money_receivable": "ലഭിക്കാനുള്ളത് (receivable)",
   "money_payable": "നൽകാനുള്ളത് (payable)",
   "money_mark_done": "പൂർത്തിയായി",
   "money_mark_verified": "പേയ്മെന്റ് ആയി — പരിശോധിച്ചു",
   "money_followup": "ഓർമ്മപ്പെടുത്തൽ സന്ദേശം ഉണ്ടാക്കുക",
   "money_followup_copied": "സന്ദേശം തയ്യാർ — കോപ്പി ആയി.",
   "money_new_payment": "പുതിയ പേയ്മെന്റ് ചേർക്കുക",
   "money_counterparty": "ആരുമായി",
   "money_invoice": "ബിൽ / ഇൻവോയ്സ് നമ്പർ",
   "money_due": "അവസാന തീയതി",
   "money_payment_status": "നില",
   "money_payment_pending": "ബാക്കി",
   "money_payment_paid": "അടച്ചു",
   "money_whatsapp": "WhatsApp-ൽ അയയ്ക്കുക",
   "money_no_payments": "ബാക്കി പേയ്മെന്റുകളൊന്നുമില്ല",
   "family_title": "കുടുംബം",
   "business_title": "ബിസിനസ്",
   "org_title": "സംഘടന",
   "ws_members": "അംഗങ്ങൾ",
   "ws_invite_code": "ചേരാനുള്ള കോഡ്",
   "ws_invite_hint": "ഈ കോഡ് മറ്റൊരു അംഗത്തിന് നൽകൂ — അവർ 'കൂടുതൽ' പേജിൽ നിന്ന് ചേരാം.",
   "ws_join_code": "കോഡ് എഴുതുക",
   "ws_join": "ചേരുക",
   "ws_joined": "ചേർന്നു",
   "ws_assign_to": "ആർക്ക് നൽകണം",
   "ws_unassigned": "ആർക്കും അല്ല",
   "ws_weekly": "ആഴ്ചതോറുമുള്ള കണക്ക്",
   "ws_weekly_done": "പൂർത്തിയായത്",
   "ws_weekly_pending": "ബാക്കി",
   "ws_tasks": "ഉത്തരവാദിത്വങ്ങൾ",
   "ws_empty": "ഇതുവരെ ഒന്നുമില്ല — 🎤 അമർത്തി ആദ്യ ഉത്തരവാദിത്വം ചേർക്കുക.",
   "ws_add_task": "പുതിയ ജോലി ചേർക്കുക",
   "ws_create": "പുതിയ വർക്ക്‌സ്പേസ് ഉണ്ടാക്കുക",
   "ws_name": "വർക്ക്‌സ്പേസിന്റെ പേര്",
   "ws_kind": "തരം",
   "ws_kind_personal": "വ്യക്തിഗതം",
   "ws_kind_family": "കുടുംബം",
   "ws_kind_business": "ബിസിനസ്",
   "ws_kind_organisation": "സംഘടന",
   "org_week_title": "ഈ ആഴ്ചയുടെ റിപ്പോർട്ട്",
   "org_per_member": "അംഗം അനുസരിച്ച്",
   "learn_title": "പഠിക്കുക — 5 മിനിറ്റ് റോൾപ്ലേ",
   "learn_today": "ഇന്നത്തെ പഠനം",
   "learn_start": "ആരംഭിക്കുക",
   "learn_record": "നിങ്ങളുടെ മറുപടി പറയുക",
   "learn_answer": "നിങ്ങളുടെ മറുപടി",
   "learn_get_feedback": "ഫീഡ്ബാക്ക് വാങ്ങുക",
   "learn_feedback": "ഫീഡ്ബാക്ക്",
   "learn_score": "സ്കോർ",
   "learn_progress": "നിങ്ങളുടെ പുരോഗതി",
   "learn_sessions": "പൂർത്തിയാക്കിയ പഠനങ്ങൾ",
   "learn_avg": "ശരാശരി സ്കോർ",
   "learn_empty": "ഇതുവരെ പഠനമൊന്നുമില്ല — മുകളിൽ നിന്ന് ആരംഭിക്കുക.",
   "learn_tips": "നല്ല മറുപടി നൽകാനുള്ള കാര്യങ്ങൾ",
   "learn_speak_prompt": "ചോദ്യം കേൾക്കുക",
   "more_title": "കൂടുതൽ",
   "more_language": "ഭാഷ",
   "more_workspace": "വർക്ക്‌സ്പേസ്",
   "more_install_title": "ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക",
   "more_install_text": "ബ്രൗസർ മെനുവിൽ നിന്ന് 'Add to Home screen' തിരഞ്ഞെടുക്കുക — എന്നിട്ട് ഓഫ്ലൈനായും പ്രവർത്തിക്കും.",
   "more_about": "ആപ്പിനെക്കുറിച്ച്",
   "more_about_text": "DailySarvam ഒരു free, open-source (AGPL-3.0), voice-first ആപ്പാണ്. ഭാഷ: ഗുജറാത്തി, ഹിന്ദി, English. AI: Sarvam.",
   "more_account": "അക്കൗണ്ട്",
   "status_pending": "ബാക്കി",
   "status_confirmed": "ഉറപ്പായി",
   "status_done": "പൂർത്തി",
   "status_verified": "പരിശോധിച്ചു",
   "kind_task": "ജോലി",
   "kind_expense": "ചെലവ്",
   "kind_payment": "പേയ്മെന്റ്",
   "kind_practice": "പരിശീലനം",
   "cat_food": "ഭക്ഷണം",
   "cat_groceries": "പലചരക്ക്",
   "cat_fuel": "ഇന്ധനം",
   "cat_transport": "വാഹനം",
   "cat_medicine": "മരുന്ന്",
   "cat_utilities": "വൈദ്യുതി-വെള്ളം",
   "cat_bill": "ബിൽ",
   "cat_other": "മറ്റുള്ളവ",
   "unit_days": "ദിവസം",
   "kind": "തരം",
   "category": "വിഭാഗം",
   "nav_service": "സേവനം",
   "sv_title": "സേവനം / വെണ്ടർ കോൾ",
   "sv_demo_note": "ഡെമോ: യഥാർത്ഥ ഫോൺ പോകുന്നില്ല — കോൾ സിമുലേറ്റ് ചെയ്യുന്നു.",
   "sv_new_request": "പുതിയ അഭ്യർത്ഥന",
   "sv_service_type": "സേവനത്തിന്റെ തരം",
   "sv_service_plumbing": "പ്ലംബിംഗ്",
   "sv_service_electrical": "ഇലക്ട്രിക്കൽ",
   "sv_service_ac": "എസി",
   "sv_service_tv": "ടിവി / കേബിൾ",
   "sv_service_supplier": "സപ്ലയർ",
   "sv_service_other": "മറ്റുള്ളവ",
   "sv_budget_max": "ബജറ്റ് പരിധി (₹)",
   "sv_budget_target": "ലക്ഷ്യ തുക (₹)",
   "sv_min_exp": "കുറഞ്ഞ അനുഭവം (വർഷം)",
   "sv_radius": "ആരം (കിമീ)",
   "sv_max_attempts": "പരമാവധി കോളുകൾ",
   "sv_locality": "പ്രദേശം",
   "sv_description": "വിവരണം",
   "sv_requests": "എന്റെ അഭ്യർത്ഥനകൾ",
   "sv_no_requests": "ഇതുവരെ അഭ്യർത്ഥനകളില്ല",
   "sv_find_candidates": "വെണ്ടർ കണ്ടെത്തുക",
   "sv_candidates": "വെണ്ടർ പട്ടിക",
   "sv_score": "സ്കോർ",
   "sv_gate_pass": "പാസ്",
   "sv_gate_fail": "പുറത്ത്",
   "sv_start_call": "അടുത്ത കോൾ ചെയ്യുക",
   "sv_call_active": "ഒരു കോൾ നടക്കുന്നു — അത് കഴിഞ്ഞിട്ടേ അടുത്തത്",
   "sv_quote": "വില",
   "sv_visit_fee": "വിസിറ്റ് ഫീ",
   "sv_labour": "കൂലി",
   "sv_materials": "മെറ്റീരിയൽ",
   "sv_travel": "യാത്രച്ചെലവ്",
   "sv_tax": "നികുതി",
   "sv_total": "ആകെ",
   "sv_availability": "ലഭ്യത",
   "sv_warranty": "വാറന്റി",
   "sv_book": "ബുക്ക് ചെയ്യുക",
   "sv_release_address": "വിലാസം പങ്കിടുക",
   "sv_address": "വിലാസം",
   "sv_address_note": "വിലാസം സെർവറിൽ സൂക്ഷിക്കുന്നില്ല; പങ്കിടുമ്പോൾ മാത്രമേ വെണ്ടറിന് കാണാം.",
   "sv_booked": "ബുക്കിംഗ് ആയി",
   "sv_timeline": "ടൈംലൈൻ",
   "sv_attempts": "കോൾ ശ്രമങ്ങൾ",
   "sv_exhausted": "എല്ലാ വെണ്ടർമാരും കഴിഞ്ഞു — പൊരുത്തമില്ല",
   "sv_via_python": "മാച്ചിംഗ്: Python",
   "sv_via_js": "മാച്ചിംഗ്: JS (fallback)",
   "sv_need_candidates": "ആദ്യം വെണ്ടർ കണ്ടെത്തുക",
   "sv_partial": "അപൂർണ്ണ മാച്ച്",
   "sv_wait": "കുറച്ച് നേരം…",
   "rem_due": "ഓർമ്മ",
   "rem_done": "ചെയ്തു കഴിഞ്ഞു",
   "rem_snooze": "പിന്നീട് (30 മിനിറ്റ്)",
   "rem_snoozed": "30 മിനിറ്റിനു ശേഷം ഓർമ്മിപ്പിക്കും",
   "memory_title": "ഓർമ്മശക്തി (മെമ്മറി)",
   "memory_empty": "ഇതുവരെ മെമ്മറികളൊന്നുമില്ല — സംസാരിക്കുകയോ എഴുതുകയോ ചെയ്താൽ അത് ഓർമ്മയായി സൂക്ഷിക്കപ്പെടും.",
   "memory_forget": "മറക്കുക",
   "sv_source": "ഉറവിടം",
   "sv_questions": "നിങ്ങൾക്കുള്ള ചോദ്യങ്ങൾ",
   "q_budget_max": "നിങ്ങളുടെ പരമാവധി ബജറ്റ് പരിധി എത്രയാണ്?",
   "q_min_experience": "വെണ്ടർക്ക് കുറഞ്ഞത് എത്ര വർഷത്തെ പരിചയം ഉണ്ടായിരിക്കണം?",
   "q_time_window": "ഏത് സമയത്താണ് വിളിക്കാൻ നിങ്ങൾക്ക് സൗകര്യം?",
   "q_locality": "നിങ്ങളുടെ പ്രദേശം ഏതാണ്?"
  }
  ```

### i18n/mr.json — modified
- 2026-12-26 21:22 IST · `i18n/mr.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "तुमच्या दैनंदिन आयुष्याची स्मरणशक्ती — बोला, आवरा, पूर्ण करा.",
    "save": "जतन करा",
    "cancel": "रद्द करा",
    "close": "बंद करा",
    "delete": "हटवा",
    "edit": "संपादित करा",
    "add": "जोडा",
    "back": "मागे",
    "loading": "लोड होत आहे…",
    "retry": "पुन्हा प्रयत्न करा",
    "copy": "कॉपी करा",
    "copied": "कॉपी झाले",
    "logout": "लॉग आउट",
    "login": "लॉगिन",
    "language": "भाषा",
    "workspace": "वर्कस्पेस",
    "name": "नाव",
    "amount": "रक्कम",
    "date": "तारीख",
    "person": "व्यक्ती",
    "status": "स्थिती",
    "title": "शीर्षक",
    "today": "आज",
    "this_week": "हा आठवडा",
    "demo_mode": "डेमो मोड — Supabase सेट केलेले नाही, डेटा फक्त या डिव्हाइसवर साठवला जातो.",
    "offline": "इंटरनेट नाही — वाचता येते, नवीन जतन पुन्हा ऑनलाइन झाल्यावर होईल.",
    "online_again": "पुन्हा ऑनलाइन — उर्वरित जतन झाले.",
    "error_generic": "काहीतरी चूक झाली. पुन्हा प्रयत्न करा.",
    "processing": "प्रक्रिया सुरू आहे…",
    "yes": "होय",
    "no": "नाही",
    "none": "काही नाही",
    "landing_title": "DailySarvam",
    "landing_sub": "बोला किंवा लिहा — जबाबदाऱ्या, खर्च, पेमेंट आणि शिकणे एकाच ठिकाणी.",
    "cta_login": "सुरू करा",
    "email_label": "ईमेल",
    "email_placeholder": "name@example.com",
    "send_link": "लॉगिन लिंक / कोड पाठवा",
    "link_sent": "ईमेलवर कोड पाठवला आहे — खाली लिहा.",
    "otp_label": "ईमेलवर आलेला कोड",
    "verify_otp": "तपासा आणि पुढे जा",
    "signed_in_as": "लॉगिन: {email}",
    "demo_note": "Supabase कॉन्फिगर केल्याशिवायही डेमो मोडमध्ये अॅप चालेल.",
    "f_do_t": "करायचे (DO)",
    "f_do_d": "एका वाक्यातून अनेक जबाबदाऱ्या — तारीख आणि व्यक्तीसह.",
    "f_save_t": "खर्च (SAVE)",
    "f_save_d": "दैनंदिन खर्च, बजेट, घ्यायची-द्यायची पेमेंट्स.",
    "f_share_t": "वाटा (SHARE)",
    "f_share_d": "कुटुंब, बिझनेस किंवा संस्था — एकच वर्कस्पेस, साप्ताहिक हिशोब.",
    "f_learn_t": "शिका (LEARN)",
    "f_learn_d": "रोज 5 मिनिटांचे voice roleplay + फीडबॅक + स्कोअर.",
    "nav_home": "होम",
    "nav_money": "पैसे",
    "nav_workspace": "वर्कस्पेस",
    "nav_learn": "शिका",
    "nav_more": "अधिक",
    "nav_main": "मुख्य नेव्हिगेशन",
    "nav_mic": "बोलून जोडा",
    "mic_title": "बोला किंवा लिहा",
    "mic_hint": "एका वाक्यात सर्व सांगा — अॅप स्वतः जबाबदाऱ्या आणि खर्च वेगळे करेल.",
    "mic_record_start": "रेकॉर्ड करा",
    "mic_record_stop": "बंद करा",
    "mic_listening": "ऐकत आहे…",
    "mic_processing": "प्रक्रिया सुरू आहे…",
    "mic_done": "झाले",
    "mic_error": "आवाज समजला नाही — खाली लिहा.",
    "mic_type_instead": "लिहून सांगा",
    "mic_process": "पुढे जा",
    "mic_example": "उदाहरण: उद्या सकाळी 10 वाजता मीटिंग आहे, Plumber ला फोन करायचा आहे.",
    "confirm_title": "बरोबर आहे? मग जतन करा",
    "confirm_hint": "चूक ऐकले असेल तर इथेच दुरुस्त करा.",
    "confirm_save_all": "सर्व बरोबर आहे — जतन करा",
    "confirm_add_row": "एक ओळ जोडा",
    "confirm_empty": "काहीही सापडले नाही — पुन्हा लिहा.",
    "confirm_saved": "जतन झाले",
    "confirm_queued": "ऑफलाइन आहे — ऑनलाइन झाल्यावर जतन होईल.",
    "home_title": "आजचे",
    "home_tasks": "आजच्या जबाबदाऱ्या",
    "home_spending": "आजचा खर्च",
    "home_budget_left": "बजेट शिल्लक",
    "home_empty_title": "आज काही नाही",
    "home_empty_example": "खालील 🎤 दाबून बोला — अॅप स्वतः आवरून घेईल.",
    "home_overdue": "मुदत उलटली",
    "home_upcoming": "येणारे",
    "home_weekly": "या आठवड्याचा सारांश",
    "home_add_text": "लिहून जोडा",
    "money_title": "पैसे",
    "money_today_total": "आजचा एकूण खर्च",
    "money_month_total": "या महिन्याचा खर्च",
    "money_budget": "मासिक बजेट",
    "money_set_budget": "बजेट सेट करा",
    "money_budget_used": "{pct}% वापरले",
    "money_over_budget": "बजेटपेक्षा {amt} जास्त",
    "money_by_category": "प्रकारानुसार",
    "money_add_expense": "खर्च जोडा",
    "money_list": "आजचा खर्च",
    "money_empty": "आज कोणताही खर्च नाही",
    "money_receivable": "घ्यायचे (receivable)",
    "money_payable": "द्यायचे (payable)",
    "money_mark_done": "पूर्ण झाले",
    "money_mark_verified": "पेमेंट झाले — तपासले",
    "money_followup": "आठवण संदेश तयार करा",
    "money_followup_copied": "संदेश तयार — कॉपी झाला.",
    "money_new_payment": "नवीन पेमेंट जोडा",
    "money_counterparty": "कोणासोबत",
    "money_invoice": "बिल / इनव्हॉइस नंबर",
    "money_due": "मुदत",
    "money_payment_status": "स्थिती",
    "money_payment_pending": "बाकी",
    "money_payment_paid": "दिले",
    "money_whatsapp": "WhatsApp वर पाठवा",
    "money_no_payments": "कोणतेही पेमेंट बाकी नाही",
    "family_title": "कुटुंब",
    "business_title": "बिझनेस",
    "org_title": "संस्था",
    "ws_members": "सदस्य",
    "ws_invite_code": "सामील होण्याचा कोड",
    "ws_invite_hint": "हा कोड दुसऱ्या सदस्याला द्या — तो 'अधिक' पेजवरून सामील होऊ शकेल.",
    "ws_join_code": "कोड लिहा",
    "ws_join": "सामील व्हा",
    "ws_joined": "सामील झाले",
    "ws_assign_to": "कोणाला द्यायचे",
    "ws_unassigned": "कोणालाही नाही",
    "ws_weekly": "साप्ताहिक हिशोब",
    "ws_weekly_done": "पूर्ण झाले",
    "ws_weekly_pending": "बाकी",
    "ws_tasks": "जबाबदाऱ्या",
    "ws_empty": "अजून काही नाही — 🎤 दाबून पहिली जबाबदारी जोडा.",
    "ws_add_task": "नवीन काम जोडा",
    "ws_create": "नवीन वर्कस्पेस तयार करा",
    "ws_name": "वर्कस्पेसचे नाव",
    "ws_kind": "प्रकार",
    "ws_kind_personal": "वैयक्तिक",
    "ws_kind_family": "कुटुंब",
    "ws_kind_business": "बिझनेस",
    "ws_kind_organisation": "संस्था",
    "org_week_title": "या आठवड्याचा रिपोर्ट",
    "org_per_member": "सदस्यानुसार",
    "learn_title": "शिका — 5 मिनिटांचे roleplay",
    "learn_today": "आजचा अभ्यास",
    "learn_start": "सुरू करा",
    "learn_record": "तुमचे उत्तर बोला",
    "learn_answer": "तुमचे उत्तर",
    "learn_get_feedback": "फीडबॅक घ्या",
    "learn_feedback": "फीडबॅक",
    "learn_score": "स्कोअर",
    "learn_progress": "तुमची प्रगती",
    "learn_sessions": "पूर्ण केलेले अभ्यास",
    "learn_avg": "सरासरी स्कोअर",
    "learn_empty": "अजून कोणताही अभ्यास नाही — वरून सुरू करा.",
    "learn_tips": "चांगले उत्तर देण्याचे मुद्दे",
    "learn_speak_prompt": "प्रश्न ऐका",
    "more_title": "अधिक",
    "more_language": "भाषा",
    "more_workspace": "वर्कस्पेस",
    "more_install_title": "अॅप इन्स्टॉल करा",
    "more_install_text": "ब्राउझर मेनूमधून 'Add to Home screen' निवडा — मग ऑफलाइनही चालेल.",
    "more_about": "अॅपबद्दल",
    "more_about_text": "DailySarvam हे free, open-source (AGPL-3.0), voice-first अॅप आहे. भाषा: गुजराती, हिंदी, English. AI: Sarvam.",
    "more_account": "खाते",
    "status_pending": "बाकी",
    "status_confirmed": "निश्चित",
    "status_done": "पूर्ण",
    "status_verified": "तपासले",
    "kind_task": "काम",
    "kind_expense": "खर्च",
    "kind_payment": "पेमेंट",
    "kind_practice": "अभ्यास",
    "cat_food": "खाणे",
    "cat_groceries": "किराणा",
    "cat_fuel": "इंधन",
    "cat_transport": "वाहन",
    "cat_medicine": "औषध",
    "cat_utilities": "वीज-पाणी",
    "cat_bill": "बिल",
    "cat_other": "इतर",
    "unit_days": "दिवस",
    "kind": "प्रकार",
    "category": "श्रेणी",
    "nav_service": "सेवा",
    "sv_title": "सेवा / वेंडर कॉल",
    "sv_demo_note": "डेमो: खरा फोन होत नाही — कॉल सिम्युलेट होतो.",
    "sv_new_request": "नवीन विनंती",
    "sv_service_type": "सेवेचा प्रकार",
    "sv_service_plumbing": "प्लंबिंग",
    "sv_service_electrical": "इलेक्ट्रिकल",
    "sv_service_ac": "एसी",
    "sv_service_tv": "टीव्ही / केबल",
    "sv_service_supplier": "सप्लायर",
    "sv_service_other": "इतर",
    "sv_budget_max": "बजेट मर्यादा (₹)",
    "sv_budget_target": "लक्ष्य रक्कम (₹)",
    "sv_min_exp": "किमान अनुभव (वर्षे)",
    "sv_radius": "त्रिज्या (किमी)",
    "sv_max_attempts": "कमाल कॉल",
    "sv_locality": "परिसर",
    "sv_description": "तपशील",
    "sv_requests": "माझ्या विनंत्या",
    "sv_no_requests": "अजून कोणतीही विनंती नाही",
    "sv_find_candidates": "वेंडर शोधा",
    "sv_candidates": "वेंडर यादी",
    "sv_score": "स्कोअर",
    "sv_gate_pass": "पास",
    "sv_gate_fail": "बाहेर",
    "sv_start_call": "पुढचा कॉल करा",
    "sv_call_active": "एक कॉल सुरू आहे — पूर्ण झाल्यावरच पुढचा",
    "sv_quote": "भाव",
    "sv_visit_fee": "व्हिजिट फी",
    "sv_labour": "मजुरी",
    "sv_materials": "मटेरियल",
    "sv_travel": "ट्रॅव्हल",
    "sv_tax": "टॅक्स",
    "sv_total": "एकूण",
    "sv_availability": "उपलब्धता",
    "sv_warranty": "वॉरंटी",
    "sv_book": "बुक करा",
    "sv_release_address": "पत्ता जाहीर करा",
    "sv_address": "पत्ता",
    "sv_address_note": "पत्ता सर्व्हरवर साठवला जात नाही; जाहीर केल्यावरच वेंडरला दिसतो.",
    "sv_booked": "बुकिंग झाले",
    "sv_timeline": "टाइमलाइन",
    "sv_attempts": "कॉल प्रयत्न",
    "sv_exhausted": "सर्व वेंडर संपले — कोणताही मॅच नाही",
    "sv_via_python": "मॅचिंग: Python",
    "sv_via_js": "मॅचिंग: JS (fallback)",
    "sv_need_candidates": "आधी वेंडर शोधा",
    "sv_partial": "अपूर्ण मॅच",
    "sv_wait": "थोडी वाट…"
  }
  ```
  after:
  ```
   "app_tagline": "तुमच्या दैनंदिन आयुष्याची स्मरणशक्ती — बोला, आवरा, पूर्ण करा.",
   "save": "जतन करा",
   "cancel": "रद्द करा",
   "close": "बंद करा",
   "delete": "हटवा",
   "edit": "संपादित करा",
   "add": "जोडा",
   "back": "मागे",
   "loading": "लोड होत आहे…",
   "retry": "पुन्हा प्रयत्न करा",
   "copy": "कॉपी करा",
   "copied": "कॉपी झाले",
   "logout": "लॉग आउट",
   "login": "लॉगिन",
   "language": "भाषा",
   "workspace": "वर्कस्पेस",
   "name": "नाव",
   "amount": "रक्कम",
   "date": "तारीख",
   "person": "व्यक्ती",
   "status": "स्थिती",
   "title": "शीर्षक",
   "today": "आज",
   "this_week": "हा आठवडा",
   "demo_mode": "डेमो मोड — Supabase सेट केलेले नाही, डेटा फक्त या डिव्हाइसवर साठवला जातो.",
   "offline": "इंटरनेट नाही — वाचता येते, नवीन जतन पुन्हा ऑनलाइन झाल्यावर होईल.",
   "online_again": "पुन्हा ऑनलाइन — उर्वरित जतन झाले.",
   "error_generic": "काहीतरी चूक झाली. पुन्हा प्रयत्न करा.",
   "processing": "प्रक्रिया सुरू आहे…",
   "yes": "होय",
   "no": "नाही",
   "none": "काही नाही",
   "landing_title": "DailySarvam",
   "landing_sub": "बोला किंवा लिहा — जबाबदाऱ्या, खर्च, पेमेंट आणि शिकणे एकाच ठिकाणी.",
   "cta_login": "सुरू करा",
   "email_label": "ईमेल",
   "email_placeholder": "name@example.com",
   "send_link": "लॉगिन लिंक / कोड पाठवा",
   "link_sent": "ईमेलवर कोड पाठवला आहे — खाली लिहा.",
   "otp_label": "ईमेलवर आलेला कोड",
   "verify_otp": "तपासा आणि पुढे जा",
   "signed_in_as": "लॉगिन: {email}",
   "demo_note": "Supabase कॉन्फिगर केल्याशिवायही डेमो मोडमध्ये अॅप चालेल.",
   "f_do_t": "करायचे (DO)",
   "f_do_d": "एका वाक्यातून अनेक जबाबदाऱ्या — तारीख आणि व्यक्तीसह.",
   "f_save_t": "खर्च (SAVE)",
   "f_save_d": "दैनंदिन खर्च, बजेट, घ्यायची-द्यायची पेमेंट्स.",
   "f_share_t": "वाटा (SHARE)",
   "f_share_d": "कुटुंब, बिझनेस किंवा संस्था — एकच वर्कस्पेस, साप्ताहिक हिशोब.",
   "f_learn_t": "शिका (LEARN)",
   "f_learn_d": "रोज 5 मिनिटांचे voice roleplay + फीडबॅक + स्कोअर.",
   "nav_home": "होम",
   "nav_money": "पैसे",
   "nav_workspace": "वर्कस्पेस",
   "nav_learn": "शिका",
   "nav_more": "अधिक",
   "nav_main": "मुख्य नेव्हिगेशन",
   "nav_mic": "बोलून जोडा",
   "mic_title": "बोला किंवा लिहा",
   "mic_hint": "एका वाक्यात सर्व सांगा — अॅप स्वतः जबाबदाऱ्या आणि खर्च वेगळे करेल.",
   "mic_record_start": "रेकॉर्ड करा",
   "mic_record_stop": "बंद करा",
   "mic_listening": "ऐकत आहे…",
   "mic_processing": "प्रक्रिया सुरू आहे…",
   "mic_done": "झाले",
   "mic_error": "आवाज समजला नाही — खाली लिहा.",
   "mic_type_instead": "लिहून सांगा",
   "mic_process": "पुढे जा",
   "mic_example": "उदाहरण: उद्या सकाळी 10 वाजता मीटिंग आहे, Plumber ला फोन करायचा आहे.",
   "confirm_title": "बरोबर आहे? मग जतन करा",
   "confirm_hint": "चूक ऐकले असेल तर इथेच दुरुस्त करा.",
   "confirm_save_all": "सर्व बरोबर आहे — जतन करा",
   "confirm_add_row": "एक ओळ जोडा",
   "confirm_empty": "काहीही सापडले नाही — पुन्हा लिहा.",
   "confirm_saved": "जतन झाले",
   "confirm_queued": "ऑफलाइन आहे — ऑनलाइन झाल्यावर जतन होईल.",
   "home_title": "आजचे",
   "home_tasks": "आजच्या जबाबदाऱ्या",
   "home_spending": "आजचा खर्च",
   "home_budget_left": "बजेट शिल्लक",
   "home_empty_title": "आज काही नाही",
   "home_empty_example": "खालील 🎤 दाबून बोला — अॅप स्वतः आवरून घेईल.",
   "home_overdue": "मुदत उलटली",
   "home_upcoming": "येणारे",
   "home_weekly": "या आठवड्याचा सारांश",
   "home_add_text": "लिहून जोडा",
   "money_title": "पैसे",
   "money_today_total": "आजचा एकूण खर्च",
   "money_month_total": "या महिन्याचा खर्च",
   "money_budget": "मासिक बजेट",
   "money_set_budget": "बजेट सेट करा",
   "money_budget_used": "{pct}% वापरले",
   "money_over_budget": "बजेटपेक्षा {amt} जास्त",
   "money_by_category": "प्रकारानुसार",
   "money_add_expense": "खर्च जोडा",
   "money_list": "आजचा खर्च",
   "money_empty": "आज कोणताही खर्च नाही",
   "money_receivable": "घ्यायचे (receivable)",
   "money_payable": "द्यायचे (payable)",
   "money_mark_done": "पूर्ण झाले",
   "money_mark_verified": "पेमेंट झाले — तपासले",
   "money_followup": "आठवण संदेश तयार करा",
   "money_followup_copied": "संदेश तयार — कॉपी झाला.",
   "money_new_payment": "नवीन पेमेंट जोडा",
   "money_counterparty": "कोणासोबत",
   "money_invoice": "बिल / इनव्हॉइस नंबर",
   "money_due": "मुदत",
   "money_payment_status": "स्थिती",
   "money_payment_pending": "बाकी",
   "money_payment_paid": "दिले",
   "money_whatsapp": "WhatsApp वर पाठवा",
   "money_no_payments": "कोणतेही पेमेंट बाकी नाही",
   "family_title": "कुटुंब",
   "business_title": "बिझनेस",
   "org_title": "संस्था",
   "ws_members": "सदस्य",
   "ws_invite_code": "सामील होण्याचा कोड",
   "ws_invite_hint": "हा कोड दुसऱ्या सदस्याला द्या — तो 'अधिक' पेजवरून सामील होऊ शकेल.",
   "ws_join_code": "कोड लिहा",
   "ws_join": "सामील व्हा",
   "ws_joined": "सामील झाले",
   "ws_assign_to": "कोणाला द्यायचे",
   "ws_unassigned": "कोणालाही नाही",
   "ws_weekly": "साप्ताहिक हिशोब",
   "ws_weekly_done": "पूर्ण झाले",
   "ws_weekly_pending": "बाकी",
   "ws_tasks": "जबाबदाऱ्या",
   "ws_empty": "अजून काही नाही — 🎤 दाबून पहिली जबाबदारी जोडा.",
   "ws_add_task": "नवीन काम जोडा",
   "ws_create": "नवीन वर्कस्पेस तयार करा",
   "ws_name": "वर्कस्पेसचे नाव",
   "ws_kind": "प्रकार",
   "ws_kind_personal": "वैयक्तिक",
   "ws_kind_family": "कुटुंब",
   "ws_kind_business": "बिझनेस",
   "ws_kind_organisation": "संस्था",
   "org_week_title": "या आठवड्याचा रिपोर्ट",
   "org_per_member": "सदस्यानुसार",
   "learn_title": "शिका — 5 मिनिटांचे roleplay",
   "learn_today": "आजचा अभ्यास",
   "learn_start": "सुरू करा",
   "learn_record": "तुमचे उत्तर बोला",
   "learn_answer": "तुमचे उत्तर",
   "learn_get_feedback": "फीडबॅक घ्या",
   "learn_feedback": "फीडबॅक",
   "learn_score": "स्कोअर",
   "learn_progress": "तुमची प्रगती",
   "learn_sessions": "पूर्ण केलेले अभ्यास",
   "learn_avg": "सरासरी स्कोअर",
   "learn_empty": "अजून कोणताही अभ्यास नाही — वरून सुरू करा.",
   "learn_tips": "चांगले उत्तर देण्याचे मुद्दे",
   "learn_speak_prompt": "प्रश्न ऐका",
   "more_title": "अधिक",
   "more_language": "भाषा",
   "more_workspace": "वर्कस्पेस",
   "more_install_title": "अॅप इन्स्टॉल करा",
   "more_install_text": "ब्राउझर मेनूमधून 'Add to Home screen' निवडा — मग ऑफलाइनही चालेल.",
   "more_about": "अॅपबद्दल",
   "more_about_text": "DailySarvam हे free, open-source (AGPL-3.0), voice-first अॅप आहे. भाषा: गुजराती, हिंदी, English. AI: Sarvam.",
   "more_account": "खाते",
   "status_pending": "बाकी",
   "status_confirmed": "निश्चित",
   "status_done": "पूर्ण",
   "status_verified": "तपासले",
   "kind_task": "काम",
   "kind_expense": "खर्च",
   "kind_payment": "पेमेंट",
   "kind_practice": "अभ्यास",
   "cat_food": "खाणे",
   "cat_groceries": "किराणा",
   "cat_fuel": "इंधन",
   "cat_transport": "वाहन",
   "cat_medicine": "औषध",
   "cat_utilities": "वीज-पाणी",
   "cat_bill": "बिल",
   "cat_other": "इतर",
   "unit_days": "दिवस",
   "kind": "प्रकार",
   "category": "श्रेणी",
   "nav_service": "सेवा",
   "sv_title": "सेवा / वेंडर कॉल",
   "sv_demo_note": "डेमो: खरा फोन होत नाही — कॉल सिम्युलेट होतो.",
   "sv_new_request": "नवीन विनंती",
   "sv_service_type": "सेवेचा प्रकार",
   "sv_service_plumbing": "प्लंबिंग",
   "sv_service_electrical": "इलेक्ट्रिकल",
   "sv_service_ac": "एसी",
   "sv_service_tv": "टीव्ही / केबल",
   "sv_service_supplier": "सप्लायर",
   "sv_service_other": "इतर",
   "sv_budget_max": "बजेट मर्यादा (₹)",
   "sv_budget_target": "लक्ष्य रक्कम (₹)",
   "sv_min_exp": "किमान अनुभव (वर्षे)",
   "sv_radius": "त्रिज्या (किमी)",
   "sv_max_attempts": "कमाल कॉल",
   "sv_locality": "परिसर",
   "sv_description": "तपशील",
   "sv_requests": "माझ्या विनंत्या",
   "sv_no_requests": "अजून कोणतीही विनंती नाही",
   "sv_find_candidates": "वेंडर शोधा",
   "sv_candidates": "वेंडर यादी",
   "sv_score": "स्कोअर",
   "sv_gate_pass": "पास",
   "sv_gate_fail": "बाहेर",
   "sv_start_call": "पुढचा कॉल करा",
   "sv_call_active": "एक कॉल सुरू आहे — पूर्ण झाल्यावरच पुढचा",
   "sv_quote": "भाव",
   "sv_visit_fee": "व्हिजिट फी",
   "sv_labour": "मजुरी",
   "sv_materials": "मटेरियल",
   "sv_travel": "ट्रॅव्हल",
   "sv_tax": "टॅक्स",
   "sv_total": "एकूण",
   "sv_availability": "उपलब्धता",
   "sv_warranty": "वॉरंटी",
   "sv_book": "बुक करा",
   "sv_release_address": "पत्ता जाहीर करा",
   "sv_address": "पत्ता",
   "sv_address_note": "पत्ता सर्व्हरवर साठवला जात नाही; जाहीर केल्यावरच वेंडरला दिसतो.",
   "sv_booked": "बुकिंग झाले",
   "sv_timeline": "टाइमलाइन",
   "sv_attempts": "कॉल प्रयत्न",
   "sv_exhausted": "सर्व वेंडर संपले — कोणताही मॅच नाही",
   "sv_via_python": "मॅचिंग: Python",
   "sv_via_js": "मॅचिंग: JS (fallback)",
   "sv_need_candidates": "आधी वेंडर शोधा",
   "sv_partial": "अपूर्ण मॅच",
   "sv_wait": "थोडी वाट…",
   "rem_due": "आठवण",
   "rem_done": "पूर्ण झाले",
   "rem_snooze": "नंतर (30 मिनिटे)",
   "rem_snoozed": "30 मिनिटांनंतर आठवण करून देईल",
   "memory_title": "स्मरणशक्ती (मेमरी)",
   "memory_empty": "अद्याप कोणतीही मेमरी नाही — बोला किंवा लिहा म्हणजे ती लक्षात राहील.",
   "memory_forget": "विसरून जा",
   "sv_source": "स्रोत",
   "sv_questions": "तुमच्यासाठी प्रश्न",
   "q_budget_max": "तुमची कमाल बजेट मर्यादा किती आहे?",
   "q_min_experience": "व्हेंडरचा किमान अनुभव किती वर्षे असावा?",
   "q_time_window": "फोन करण्यासाठी तुम्हाला कोणता वेळ सोयीचा आहे?",
   "q_locality": "तुमचा भाग कोणता आहे?"
  }
  ```

### i18n/or.json — modified
- 2026-12-26 21:22 IST · `i18n/or.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "ଆପଣଙ୍କ ଦୈନନ୍ଦିନ ଜୀବନର ସ୍ମୃତି — କୁହନ୍ତୁ, ସଜାଡ଼ନ୍ତୁ, ସାରିଦିଅନ୍ତୁ।",
    "save": "ସେଭ୍ କରନ୍ତୁ",
    "cancel": "ବାତିଲ୍ କରନ୍ତୁ",
    "close": "ବନ୍ଦ କରନ୍ତୁ",
    "delete": "ଡିଲିଟ୍ କରନ୍ତୁ",
    "edit": "ସମ୍ପାଦନ କରନ୍ତୁ",
    "add": "ଯୋଡ଼ନ୍ତୁ",
    "back": "ପଛକୁ",
    "loading": "ଲୋଡ୍ ହେଉଛି…",
    "retry": "ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ",
    "copy": "କପି କରନ୍ତୁ",
    "copied": "କପି ହେଲା",
    "logout": "ଲଗ୍ ଆଉଟ୍",
    "login": "ଲଗିନ୍",
    "language": "ଭାଷା",
    "workspace": "ୱାର୍କସ୍ପେସ୍",
    "name": "ନାମ",
    "amount": "ରାଶି",
    "date": "ତାରିଖ",
    "person": "ବ୍ୟକ୍ତି",
    "status": "ସ୍ଥିତି",
    "title": "ଶୀର୍ଷକ",
    "today": "ଆଜି",
    "this_week": "ଏହି ସପ୍ତାହ",
    "demo_mode": "ଡେମୋ ମୋଡ୍ — Supabase ସେଟ୍ ହୋଇନାହିଁ, ଡାଟା କେବଳ ଏହି ଡିଭାଇସରେ ସେଭ୍ ହୁଏ।",
    "offline": "ଇଣ୍ଟରନେଟ୍ ନାହିଁ — ପଢ଼ିହେବ, ପୁଣି ଅନଲାଇନ୍ ହେଲେ ନୂଆ ଡାଟା ସେଭ୍ ହେବ।",
    "online_again": "ପୁଣି ଅନଲାଇନ୍ — ବାକି ଥିବା ଡାଟା ସେଭ୍ ହୋଇଗଲା।",
    "error_generic": "କିଛି ଭୁଲ୍ ହେଲା। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
    "processing": "ପ୍ରକ୍ରିୟା ଚାଲିଛି…",
    "yes": "ହଁ",
    "no": "ନା",
    "none": "କିଛି ନାହିଁ",
    "landing_title": "DailySarvam",
    "landing_sub": "କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ — ଦାୟିତ୍ୱ, ଖର୍ଚ୍ଚ, ପେମେଣ୍ଟ ଓ ଶିକ୍ଷା ଏକ ଜାଗାରେ।",
    "cta_login": "ଆରମ୍ଭ କରନ୍ତୁ",
    "email_label": "ଇମେଲ୍",
    "email_placeholder": "name@example.com",
    "send_link": "ଲଗିନ୍ ଲିଙ୍କ୍ / କୋଡ୍ ପଠାନ୍ତୁ",
    "link_sent": "ଇମେଲ୍ କୁ କୋଡ୍ ପଠାଯାଇଛି — ତଳେ ଲେଖନ୍ତୁ।",
    "otp_label": "ଇମେଲ୍ ରେ ଆସିଥିବା କୋଡ୍",
    "verify_otp": "ଯାଞ୍ଚ କରି ଆଗେଇ ଯାଆନ୍ତୁ",
    "signed_in_as": "ଲଗିନ୍: {email}",
    "demo_note": "Supabase ବିନା ମଧ୍ୟ ଡେମୋ ମୋଡ୍ ରେ ଆପ୍ ଚାଲିବ।",
    "f_do_t": "କରିବାକୁ (DO)",
    "f_do_d": "ଏକ ବାକ୍ୟରୁ ଅନେକ ଦାୟିତ୍ୱ — ତାରିଖ ଓ ବ୍ୟକ୍ତି ସହ।",
    "f_save_t": "ଖର୍ଚ୍ଚ (SAVE)",
    "f_save_d": "ଦୈନିକ ଖର୍ଚ୍ଚ, ବଜେଟ୍, ନେବା-ଦେବା ପେମେଣ୍ଟ।",
    "f_share_t": "ବାଣ୍ଟନ୍ତୁ (SHARE)",
    "f_share_d": "ପରିବାର, ବ୍ୟବସାୟ କିମ୍ବା ସଂସ୍ଥା — ଏକ ୱାର୍କସ୍ପେସ୍, ସାପ୍ତାହିକ ହିସାବ।",
    "f_learn_t": "ଶିଖନ୍ତୁ (LEARN)",
    "f_learn_d": "ଦିନକୁ 5 ମିନିଟ୍ voice roleplay + ଫିଡବ୍ୟାକ୍ + ସ୍କୋର।",
    "nav_home": "ହୋମ୍",
    "nav_money": "ଟଙ୍କା",
    "nav_workspace": "ୱାର୍କସ୍ପେସ୍",
    "nav_learn": "ଶିଖନ୍ତୁ",
    "nav_more": "ଅଧିକ",
    "nav_main": "ମୁଖ୍ୟ ନାଭିଗେସନ୍",
    "nav_mic": "କହି ଯୋଡ଼ନ୍ତୁ",
    "mic_title": "କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ",
    "mic_hint": "ଏକ ବାକ୍ୟରେ ସବୁ କୁହନ୍ତୁ — ଆପ୍ ନିଜେ ଦାୟିତ୍ୱ ଓ ଖର୍ଚ୍ଚ ଅଲଗା କରିବ।",
    "mic_record_start": "ରେକର୍ଡ କରନ୍ତୁ",
    "mic_record_stop": "ବନ୍ଦ କରନ୍ତୁ",
    "mic_listening": "ଶୁଣୁଛି…",
    "mic_processing": "ପ୍ରକ୍ରିୟା ଚାଲିଛି…",
    "mic_done": "ହୋଇଗଲା",
    "mic_error": "ସ୍ୱର ବୁଝିପାରିଲା ନାହିଁ — ତଳେ ଲେଖନ୍ତୁ।",
    "mic_type_instead": "ଲେଖି କୁହନ୍ତୁ",
    "mic_process": "ଆଗେଇ ଯାଆନ୍ତୁ",
    "mic_example": "ଉଦାହରଣ: କାଲି ସକାଳେ 10ଟାରେ ମିଟିଂ ଅଛି, Plumber କୁ ଫୋନ୍ କରିବାକୁ ଅଛି।",
    "confirm_title": "ଠିକ୍ ଅଛି? ତାପରେ ସେଭ୍ କରନ୍ତୁ",
    "confirm_hint": "ଭୁଲ୍ ଶୁଣିଥିଲେ ଏଠାରେ ଠିକ୍ କରନ୍ତୁ।",
    "confirm_save_all": "ସବୁ ଠିକ୍ ଅଛି — ସେଭ୍ କରନ୍ତୁ",
    "confirm_add_row": "ଏକ ଲାଇନ୍ ଯୋଡ଼ନ୍ତୁ",
    "confirm_empty": "କିଛି ମିଳିଲା ନାହିଁ — ପୁଣି ଲେଖନ୍ତୁ।",
    "confirm_saved": "ସେଭ୍ ହୋଇଗଲା",
    "confirm_queued": "ଅଫଲାଇନ୍ ଅଛି — ଅନଲାଇନ୍ ହେଲେ ସେଭ୍ ହେବ।",
    "home_title": "ଆଜିର",
    "home_tasks": "ଆଜିର ଦାୟିତ୍ୱ",
    "home_spending": "ଆଜିର ଖର୍ଚ୍ଚ",
    "home_budget_left": "ବଜେଟ୍ ବାକି",
    "home_empty_title": "ଆଜି କିଛି ନାହିଁ",
    "home_empty_example": "ତଳର 🎤 ଦବାଇ କୁହନ୍ତୁ — ଆପ୍ ନିଜେ ସଜାଡ଼ିଦେବ।",
    "home_overdue": "ସମୟ ପାର ହୋଇଛି",
    "home_upcoming": "ଆସୁଥିବା",
    "home_weekly": "ଏହି ସପ୍ତାହର ସାରାଂଶ",
    "home_add_text": "ଲେଖି ଯୋଡ଼ନ୍ତୁ",
    "money_title": "ଟଙ୍କା",
    "money_today_total": "ଆଜିର ମୋଟ ଖର୍ଚ୍ଚ",
    "money_month_total": "ଏହି ମାସର ଖର୍ଚ୍ଚ",
    "money_budget": "ମାସିକ ବଜେଟ୍",
    "money_set_budget": "ବଜେଟ୍ ସେଟ୍ କରନ୍ତୁ",
    "money_budget_used": "{pct}% ବ୍ୟବହୃତ",
    "money_over_budget": "ବଜେଟ୍ ଠାରୁ {amt} ଅଧିକ",
    "money_by_category": "ବର୍ଗ ଅନୁସାରେ",
    "money_add_expense": "ଖର୍ଚ୍ଚ ଯୋଡ଼ନ୍ତୁ",
    "money_list": "ଆଜିର ଖର୍ଚ୍ଚ",
    "money_empty": "ଆଜି କୋଣସି ଖର୍ଚ୍ଚ ନାହିଁ",
    "money_receivable": "ନେବାକୁ ଥିବା (receivable)",
    "money_payable": "ଦେବାକୁ ଥିବା (payable)",
    "money_mark_done": "ସାରିଗଲା",
    "money_mark_verified": "ଦେୟ ହୋଇଛି — ଯାଞ୍ଚ ହେଲା",
    "money_followup": "ମନେପକାଇବା ସନ୍ଦେଶ ତିଆରି କରନ୍ତୁ",
    "money_followup_copied": "ସନ୍ଦେଶ ପ୍ରସ୍ତୁତ — କପି ହେଲା।",
    "money_new_payment": "ନୂଆ ପେମେଣ୍ଟ ଯୋଡ଼ନ୍ତୁ",
    "money_counterparty": "କାହା ସହ",
    "money_invoice": "ବିଲ୍ / ଇନଭଏସ୍ ନମ୍ବର",
    "money_due": "ମିଆଦ",
    "money_payment_status": "ସ୍ଥିତି",
    "money_payment_pending": "ବାକି",
    "money_payment_paid": "ଦିଆଗଲା",
    "money_whatsapp": "WhatsApp ରେ ପଠାନ୍ତୁ",
    "money_no_payments": "କୋଣସି ପେମେଣ୍ଟ ବାକି ନାହିଁ",
    "family_title": "ପରିବାର",
    "business_title": "ବ୍ୟବସାୟ",
    "org_title": "ସଂସ୍ଥା",
    "ws_members": "ସଦସ୍ୟ",
    "ws_invite_code": "ଯୋଗଦେବା କୋଡ୍",
    "ws_invite_hint": "ଏହି କୋଡ୍ ଅନ୍ୟ ସଦସ୍ୟଙ୍କୁ ଦିଅନ୍ତୁ — ସେ 'ଅଧିକ' ପୃଷ୍ଠାରୁ ଯୋଗଦେଇପାରିବେ।",
    "ws_join_code": "କୋଡ୍ ଲେଖନ୍ତୁ",
    "ws_join": "ଯୋଗଦିଅନ୍ତୁ",
    "ws_joined": "ଯୋଗଦେଇଗଲେ",
    "ws_assign_to": "କାହାକୁ ଦେବେ",
    "ws_unassigned": "କାହାକୁ ନୁହେଁ",
    "ws_weekly": "ସାପ୍ତାହିକ ହିସାବ",
    "ws_weekly_done": "ସମ୍ପୂର୍ଣ୍ଣ",
    "ws_weekly_pending": "ବାକି",
    "ws_tasks": "ଦାୟିତ୍ୱ",
    "ws_empty": "ଏପର୍ଯ୍ୟନ୍ତ କିଛି ନାହିଁ — 🎤 ଦବାଇ ପ୍ରଥମ ଦାୟିତ୍ୱ ଯୋଡ଼ନ୍ତୁ।",
    "ws_add_task": "ନୂଆ କାମ ଯୋଡ଼ନ୍ତୁ",
    "ws_create": "ନୂଆ ୱାର୍କସ୍ପେସ୍ ତିଆରି କରନ୍ତୁ",
    "ws_name": "ୱାର୍କସ୍ପେସ୍ ର ନାମ",
    "ws_kind": "ପ୍ରକାର",
    "ws_kind_personal": "ବ୍ୟକ୍ତିଗତ",
    "ws_kind_family": "ପରିବାର",
    "ws_kind_business": "ବ୍ୟବସାୟ",
    "ws_kind_organisation": "ସଂସ୍ଥା",
    "org_week_title": "ଏହି ସପ୍ତାହର ରିପୋର୍ଟ",
    "org_per_member": "ସଦସ୍ୟ ଅନୁସାରେ",
    "learn_title": "ଶିଖନ୍ତୁ — 5 ମିନିଟ୍ roleplay",
    "learn_today": "ଆଜିର ଅଭ୍ୟାସ",
    "learn_start": "ଆରମ୍ଭ କରନ୍ତୁ",
    "learn_record": "ଆପଣଙ୍କ ଉତ୍ତର କୁହନ୍ତୁ",
    "learn_answer": "ଆପଣଙ୍କ ଉତ୍ତର",
    "learn_get_feedback": "ଫିଡବ୍ୟାକ୍ ନିଅନ୍ତୁ",
    "learn_feedback": "ଫିଡବ୍ୟାକ୍",
    "learn_score": "ସ୍କୋର",
    "learn_progress": "ଆପଣଙ୍କ ଅଗ୍ରଗତି",
    "learn_sessions": "ସମ୍ପୂର୍ଣ୍ଣ ଅଭ୍ୟାସ",
    "learn_avg": "ହାରାହାରି ସ୍କୋର",
    "learn_empty": "ଏପର୍ଯ୍ୟନ୍ତ କୋଣସି ଅଭ୍ୟାସ ନାହିଁ — ଉପରୁ ଆରମ୍ଭ କରନ୍ତୁ।",
    "learn_tips": "ଭଲ ଉତ୍ତର ଦେବାର ପଏଣ୍ଟ",
    "learn_speak_prompt": "ପ୍ରଶ୍ନ ଶୁଣନ୍ତୁ",
    "more_title": "ଅଧିକ",
    "more_language": "ଭାଷା",
    "more_workspace": "ୱାର୍କସ୍ପେସ୍",
    "more_install_title": "ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ",
    "more_install_text": "ବ୍ରାଉଜର୍ ମେନୁରୁ 'Add to Home screen' ବାଛନ୍ତୁ — ତାପରେ ଅଫଲାଇନ୍ ମଧ୍ୟ ଚାଲିବ।",
    "more_about": "ଆପ୍ ବିଷୟରେ",
    "more_about_text": "DailySarvam ଏକ free, open-source (AGPL-3.0), voice-first ଆପ୍। ଭାଷା: ଗୁଜରାଟି, ହିନ୍ଦୀ, English। AI: Sarvam।",
    "more_account": "ଖାତା",
    "status_pending": "ବାକି",
    "status_confirmed": "ନିଶ୍ଚିତ",
    "status_done": "ସମ୍ପୂର୍ଣ୍ଣ",
    "status_verified": "ଯାଞ୍ଚିତ",
    "kind_task": "କାମ",
    "kind_expense": "ଖର୍ଚ୍ଚ",
    "kind_payment": "ପେମେଣ୍ଟ",
    "kind_practice": "ଅଭ୍ୟାସ",
    "cat_food": "ଖାଇବା",
    "cat_groceries": "କିରାଣା ସାମଗ୍ରୀ",
    "cat_fuel": "ଇନ୍ଧନ",
    "cat_transport": "ପରିବହନ",
    "cat_medicine": "ଔଷଧ",
    "cat_utilities": "ବିଦ୍ୟୁତ୍-ପାଣି",
    "cat_bill": "ବିଲ୍",
    "cat_other": "ଅନ୍ୟ",
    "unit_days": "ଦିନ",
    "kind": "ପ୍ରକାର",
    "category": "ବର୍ଗ",
    "nav_service": "ସେବା",
    "sv_title": "ସେବା / ଭେଣ୍ଡର କଲ୍",
    "sv_demo_note": "ଡେମୋ: ପ୍ରକୃତ ଫୋନ୍ ଯାଏ ନାହିଁ — କଲ୍ ସିମୁଲେଟ୍ ହୁଏ।",
    "sv_new_request": "ନୂଆ ଅନୁରୋଧ",
    "sv_service_type": "ସେବାର ପ୍ରକାର",
    "sv_service_plumbing": "ପ୍ଲମ୍ବିଂ",
    "sv_service_electrical": "ଇଲେକ୍ଟ୍ରିକାଲ୍",
    "sv_service_ac": "AC",
    "sv_service_tv": "TV / କେବୁଲ୍",
    "sv_service_supplier": "ଯୋଗାଣକାରୀ",
    "sv_service_other": "ଅନ୍ୟ",
    "sv_budget_max": "ବଜେଟ୍ ସୀମା (₹)",
    "sv_budget_target": "ଲକ୍ଷ୍ୟ ରାଶି (₹)",
    "sv_min_exp": "ସର୍ବନିମ୍ନ ଅଭିଜ୍ଞତା (ବର୍ଷ)",
    "sv_radius": "ବ୍ୟାସାର୍ଦ୍ଧ (କିମି)",
    "sv_max_attempts": "ସର୍ବାଧିକ କଲ୍",
    "sv_locality": "ଅଞ୍ଚଳ",
    "sv_description": "ବିବରଣୀ",
    "sv_requests": "ମୋର ଅନୁରୋଧ",
    "sv_no_requests": "ଏପର୍ଯ୍ୟନ୍ତ କୋଣସି ଅନୁରୋଧ ନାହିଁ",
    "sv_find_candidates": "ଭେଣ୍ଡର ଖୋଜନ୍ତୁ",
    "sv_candidates": "ଭେଣ୍ଡର ତାଲିକା",
    "sv_score": "ସ୍କୋର",
    "sv_gate_pass": "ପାସ୍",
    "sv_gate_fail": "ବାହାରେ",
    "sv_start_call": "ପରବର୍ତ୍ତୀ କଲ୍ କରନ୍ତୁ",
    "sv_call_active": "ଏକ କଲ୍ ଚାଲିଛି — ସାରିବା ପରେ ପରବର୍ତ୍ତୀ",
    "sv_quote": "ମୂଲ୍ୟ",
    "sv_visit_fee": "ଭିଜିଟ୍ ଫି",
    "sv_labour": "ମଜୁରୀ",
    "sv_materials": "ସାମଗ୍ରୀ",
    "sv_travel": "ଟ୍ରାଭେଲ୍",
    "sv_tax": "ଟ୍ୟାକ୍ସ",
    "sv_total": "ମୋଟ",
    "sv_availability": "ଉପଲବ୍ଧତା",
    "sv_warranty": "ୱାରେଣ୍ଟି",
    "sv_book": "ବୁକ୍ କରନ୍ତୁ",
    "sv_release_address": "ଠିକଣା ପ୍ରକାଶ କରନ୍ତୁ",
    "sv_address": "ଠିକଣା",
    "sv_address_note": "ଠିକଣା ସର୍ଭରରେ ସଞ୍ଚିତ ହୁଏ ନାହିଁ; ପ୍ରକାଶ କଲେ ହିଁ ଭେଣ୍ଡରକୁ ଦେଖାଯାଏ।",
    "sv_booked": "ବୁକିଂ ହୋଇଗଲା",
    "sv_timeline": "ଟାଇମଲାଇନ୍",
    "sv_attempts": "କଲ୍ ପ୍ରୟାସ",
    "sv_exhausted": "ସମସ୍ତ ଭେଣ୍ଡର ସରିଗଲେ — କୋଣସି ମ୍ୟାଚ୍ ନାହିଁ",
    "sv_via_python": "ମ୍ୟାଚିଂ: Python",
    "sv_via_js": "ମ୍ୟାଚିଂ: JS (fallback)",
    "sv_need_candidates": "ପ୍ରଥମେ ଭେଣ୍ଡର ଖୋଜନ୍ତୁ",
    "sv_partial": "ଅସମ୍ପୂର୍ଣ୍ଣ ମ୍ୟାଚ୍",
    "sv_wait": "ଟିକେ ଅପେକ୍ଷା…"
  }
  ```
  after:
  ```
   "app_tagline": "ଆପଣଙ୍କ ଦୈନନ୍ଦିନ ଜୀବନର ସ୍ମୃତି — କୁହନ୍ତୁ, ସଜାଡ଼ନ୍ତୁ, ସାରିଦିଅନ୍ତୁ।",
   "save": "ସେଭ୍ କରନ୍ତୁ",
   "cancel": "ବାତିଲ୍ କରନ୍ତୁ",
   "close": "ବନ୍ଦ କରନ୍ତୁ",
   "delete": "ଡିଲିଟ୍ କରନ୍ତୁ",
   "edit": "ସମ୍ପାଦନ କରନ୍ତୁ",
   "add": "ଯୋଡ଼ନ୍ତୁ",
   "back": "ପଛକୁ",
   "loading": "ଲୋଡ୍ ହେଉଛି…",
   "retry": "ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ",
   "copy": "କପି କରନ୍ତୁ",
   "copied": "କପି ହେଲା",
   "logout": "ଲଗ୍ ଆଉଟ୍",
   "login": "ଲଗିନ୍",
   "language": "ଭାଷା",
   "workspace": "ୱାର୍କସ୍ପେସ୍",
   "name": "ନାମ",
   "amount": "ରାଶି",
   "date": "ତାରିଖ",
   "person": "ବ୍ୟକ୍ତି",
   "status": "ସ୍ଥିତି",
   "title": "ଶୀର୍ଷକ",
   "today": "ଆଜି",
   "this_week": "ଏହି ସପ୍ତାହ",
   "demo_mode": "ଡେମୋ ମୋଡ୍ — Supabase ସେଟ୍ ହୋଇନାହିଁ, ଡାଟା କେବଳ ଏହି ଡିଭାଇସରେ ସେଭ୍ ହୁଏ।",
   "offline": "ଇଣ୍ଟରନେଟ୍ ନାହିଁ — ପଢ଼ିହେବ, ପୁଣି ଅନଲାଇନ୍ ହେଲେ ନୂଆ ଡାଟା ସେଭ୍ ହେବ।",
   "online_again": "ପୁଣି ଅନଲାଇନ୍ — ବାକି ଥିବା ଡାଟା ସେଭ୍ ହୋଇଗଲା।",
   "error_generic": "କିଛି ଭୁଲ୍ ହେଲା। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
   "processing": "ପ୍ରକ୍ରିୟା ଚାଲିଛି…",
   "yes": "ହଁ",
   "no": "ନା",
   "none": "କିଛି ନାହିଁ",
   "landing_title": "DailySarvam",
   "landing_sub": "କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ — ଦାୟିତ୍ୱ, ଖର୍ଚ୍ଚ, ପେମେଣ୍ଟ ଓ ଶିକ୍ଷା ଏକ ଜାଗାରେ।",
   "cta_login": "ଆରମ୍ଭ କରନ୍ତୁ",
   "email_label": "ଇମେଲ୍",
   "email_placeholder": "name@example.com",
   "send_link": "ଲଗିନ୍ ଲିଙ୍କ୍ / କୋଡ୍ ପଠାନ୍ତୁ",
   "link_sent": "ଇମେଲ୍ କୁ କୋଡ୍ ପଠାଯାଇଛି — ତଳେ ଲେଖନ୍ତୁ।",
   "otp_label": "ଇମେଲ୍ ରେ ଆସିଥିବା କୋଡ୍",
   "verify_otp": "ଯାଞ୍ଚ କରି ଆଗେଇ ଯାଆନ୍ତୁ",
   "signed_in_as": "ଲଗିନ୍: {email}",
   "demo_note": "Supabase ବିନା ମଧ୍ୟ ଡେମୋ ମୋଡ୍ ରେ ଆପ୍ ଚାଲିବ।",
   "f_do_t": "କରିବାକୁ (DO)",
   "f_do_d": "ଏକ ବାକ୍ୟରୁ ଅନେକ ଦାୟିତ୍ୱ — ତାରିଖ ଓ ବ୍ୟକ୍ତି ସହ।",
   "f_save_t": "ଖର୍ଚ୍ଚ (SAVE)",
   "f_save_d": "ଦୈନିକ ଖର୍ଚ୍ଚ, ବଜେଟ୍, ନେବା-ଦେବା ପେମେଣ୍ଟ।",
   "f_share_t": "ବାଣ୍ଟନ୍ତୁ (SHARE)",
   "f_share_d": "ପରିବାର, ବ୍ୟବସାୟ କିମ୍ବା ସଂସ୍ଥା — ଏକ ୱାର୍କସ୍ପେସ୍, ସାପ୍ତାହିକ ହିସାବ।",
   "f_learn_t": "ଶିଖନ୍ତୁ (LEARN)",
   "f_learn_d": "ଦିନକୁ 5 ମିନିଟ୍ voice roleplay + ଫିଡବ୍ୟାକ୍ + ସ୍କୋର।",
   "nav_home": "ହୋମ୍",
   "nav_money": "ଟଙ୍କା",
   "nav_workspace": "ୱାର୍କସ୍ପେସ୍",
   "nav_learn": "ଶିଖନ୍ତୁ",
   "nav_more": "ଅଧିକ",
   "nav_main": "ମୁଖ୍ୟ ନାଭିଗେସନ୍",
   "nav_mic": "କହି ଯୋଡ଼ନ୍ତୁ",
   "mic_title": "କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ",
   "mic_hint": "ଏକ ବାକ୍ୟରେ ସବୁ କୁହନ୍ତୁ — ଆପ୍ ନିଜେ ଦାୟିତ୍ୱ ଓ ଖର୍ଚ୍ଚ ଅଲଗା କରିବ।",
   "mic_record_start": "ରେକର୍ଡ କରନ୍ତୁ",
   "mic_record_stop": "ବନ୍ଦ କରନ୍ତୁ",
   "mic_listening": "ଶୁଣୁଛି…",
   "mic_processing": "ପ୍ରକ୍ରିୟା ଚାଲିଛି…",
   "mic_done": "ହୋଇଗଲା",
   "mic_error": "ସ୍ୱର ବୁଝିପାରିଲା ନାହିଁ — ତଳେ ଲେଖନ୍ତୁ।",
   "mic_type_instead": "ଲେଖି କୁହନ୍ତୁ",
   "mic_process": "ଆଗେଇ ଯାଆନ୍ତୁ",
   "mic_example": "ଉଦାହରଣ: କାଲି ସକାଳେ 10ଟାରେ ମିଟିଂ ଅଛି, Plumber କୁ ଫୋନ୍ କରିବାକୁ ଅଛି।",
   "confirm_title": "ଠିକ୍ ଅଛି? ତାପରେ ସେଭ୍ କରନ୍ତୁ",
   "confirm_hint": "ଭୁଲ୍ ଶୁଣିଥିଲେ ଏଠାରେ ଠିକ୍ କରନ୍ତୁ।",
   "confirm_save_all": "ସବୁ ଠିକ୍ ଅଛି — ସେଭ୍ କରନ୍ତୁ",
   "confirm_add_row": "ଏକ ଲାଇନ୍ ଯୋଡ଼ନ୍ତୁ",
   "confirm_empty": "କିଛି ମିଳିଲା ନାହିଁ — ପୁଣି ଲେଖନ୍ତୁ।",
   "confirm_saved": "ସେଭ୍ ହୋଇଗଲା",
   "confirm_queued": "ଅଫଲାଇନ୍ ଅଛି — ଅନଲାଇନ୍ ହେଲେ ସେଭ୍ ହେବ।",
   "home_title": "ଆଜିର",
   "home_tasks": "ଆଜିର ଦାୟିତ୍ୱ",
   "home_spending": "ଆଜିର ଖର୍ଚ୍ଚ",
   "home_budget_left": "ବଜେଟ୍ ବାକି",
   "home_empty_title": "ଆଜି କିଛି ନାହିଁ",
   "home_empty_example": "ତଳର 🎤 ଦବାଇ କୁହନ୍ତୁ — ଆପ୍ ନିଜେ ସଜାଡ଼ିଦେବ।",
   "home_overdue": "ସମୟ ପାର ହୋଇଛି",
   "home_upcoming": "ଆସୁଥିବା",
   "home_weekly": "ଏହି ସପ୍ତାହର ସାରାଂଶ",
   "home_add_text": "ଲେଖି ଯୋଡ଼ନ୍ତୁ",
   "money_title": "ଟଙ୍କା",
   "money_today_total": "ଆଜିର ମୋଟ ଖର୍ଚ୍ଚ",
   "money_month_total": "ଏହି ମାସର ଖର୍ଚ୍ଚ",
   "money_budget": "ମାସିକ ବଜେଟ୍",
   "money_set_budget": "ବଜେଟ୍ ସେଟ୍ କରନ୍ତୁ",
   "money_budget_used": "{pct}% ବ୍ୟବହୃତ",
   "money_over_budget": "ବଜେଟ୍ ଠାରୁ {amt} ଅଧିକ",
   "money_by_category": "ବର୍ଗ ଅନୁସାରେ",
   "money_add_expense": "ଖର୍ଚ୍ଚ ଯୋଡ଼ନ୍ତୁ",
   "money_list": "ଆଜିର ଖର୍ଚ୍ଚ",
   "money_empty": "ଆଜି କୋଣସି ଖର୍ଚ୍ଚ ନାହିଁ",
   "money_receivable": "ନେବାକୁ ଥିବା (receivable)",
   "money_payable": "ଦେବାକୁ ଥିବା (payable)",
   "money_mark_done": "ସାରିଗଲା",
   "money_mark_verified": "ଦେୟ ହୋଇଛି — ଯାଞ୍ଚ ହେଲା",
   "money_followup": "ମନେପକାଇବା ସନ୍ଦେଶ ତିଆରି କରନ୍ତୁ",
   "money_followup_copied": "ସନ୍ଦେଶ ପ୍ରସ୍ତୁତ — କପି ହେଲା।",
   "money_new_payment": "ନୂଆ ପେମେଣ୍ଟ ଯୋଡ଼ନ୍ତୁ",
   "money_counterparty": "କାହା ସହ",
   "money_invoice": "ବିଲ୍ / ଇନଭଏସ୍ ନମ୍ବର",
   "money_due": "ମିଆଦ",
   "money_payment_status": "ସ୍ଥିତି",
   "money_payment_pending": "ବାକି",
   "money_payment_paid": "ଦିଆଗଲା",
   "money_whatsapp": "WhatsApp ରେ ପଠାନ୍ତୁ",
   "money_no_payments": "କୋଣସି ପେମେଣ୍ଟ ବାକି ନାହିଁ",
   "family_title": "ପରିବାର",
   "business_title": "ବ୍ୟବସାୟ",
   "org_title": "ସଂସ୍ଥା",
   "ws_members": "ସଦସ୍ୟ",
   "ws_invite_code": "ଯୋଗଦେବା କୋଡ୍",
   "ws_invite_hint": "ଏହି କୋଡ୍ ଅନ୍ୟ ସଦସ୍ୟଙ୍କୁ ଦିଅନ୍ତୁ — ସେ 'ଅଧିକ' ପୃଷ୍ଠାରୁ ଯୋଗଦେଇପାରିବେ।",
   "ws_join_code": "କୋଡ୍ ଲେଖନ୍ତୁ",
   "ws_join": "ଯୋଗଦିଅନ୍ତୁ",
   "ws_joined": "ଯୋଗଦେଇଗଲେ",
   "ws_assign_to": "କାହାକୁ ଦେବେ",
   "ws_unassigned": "କାହାକୁ ନୁହେଁ",
   "ws_weekly": "ସାପ୍ତାହିକ ହିସାବ",
   "ws_weekly_done": "ସମ୍ପୂର୍ଣ୍ଣ",
   "ws_weekly_pending": "ବାକି",
   "ws_tasks": "ଦାୟିତ୍ୱ",
   "ws_empty": "ଏପର୍ଯ୍ୟନ୍ତ କିଛି ନାହିଁ — 🎤 ଦବାଇ ପ୍ରଥମ ଦାୟିତ୍ୱ ଯୋଡ଼ନ୍ତୁ।",
   "ws_add_task": "ନୂଆ କାମ ଯୋଡ଼ନ୍ତୁ",
   "ws_create": "ନୂଆ ୱାର୍କସ୍ପେସ୍ ତିଆରି କରନ୍ତୁ",
   "ws_name": "ୱାର୍କସ୍ପେସ୍ ର ନାମ",
   "ws_kind": "ପ୍ରକାର",
   "ws_kind_personal": "ବ୍ୟକ୍ତିଗତ",
   "ws_kind_family": "ପରିବାର",
   "ws_kind_business": "ବ୍ୟବସାୟ",
   "ws_kind_organisation": "ସଂସ୍ଥା",
   "org_week_title": "ଏହି ସପ୍ତାହର ରିପୋର୍ଟ",
   "org_per_member": "ସଦସ୍ୟ ଅନୁସାରେ",
   "learn_title": "ଶିଖନ୍ତୁ — 5 ମିନିଟ୍ roleplay",
   "learn_today": "ଆଜିର ଅଭ୍ୟାସ",
   "learn_start": "ଆରମ୍ଭ କରନ୍ତୁ",
   "learn_record": "ଆପଣଙ୍କ ଉତ୍ତର କୁହନ୍ତୁ",
   "learn_answer": "ଆପଣଙ୍କ ଉତ୍ତର",
   "learn_get_feedback": "ଫିଡବ୍ୟାକ୍ ନିଅନ୍ତୁ",
   "learn_feedback": "ଫିଡବ୍ୟାକ୍",
   "learn_score": "ସ୍କୋର",
   "learn_progress": "ଆପଣଙ୍କ ଅଗ୍ରଗତି",
   "learn_sessions": "ସମ୍ପୂର୍ଣ୍ଣ ଅଭ୍ୟାସ",
   "learn_avg": "ହାରାହାରି ସ୍କୋର",
   "learn_empty": "ଏପର୍ଯ୍ୟନ୍ତ କୋଣସି ଅଭ୍ୟାସ ନାହିଁ — ଉପରୁ ଆରମ୍ଭ କରନ୍ତୁ।",
   "learn_tips": "ଭଲ ଉତ୍ତର ଦେବାର ପଏଣ୍ଟ",
   "learn_speak_prompt": "ପ୍ରଶ୍ନ ଶୁଣନ୍ତୁ",
   "more_title": "ଅଧିକ",
   "more_language": "ଭାଷା",
   "more_workspace": "ୱାର୍କସ୍ପେସ୍",
   "more_install_title": "ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ",
   "more_install_text": "ବ୍ରାଉଜର୍ ମେନୁରୁ 'Add to Home screen' ବାଛନ୍ତୁ — ତାପରେ ଅଫଲାଇନ୍ ମଧ୍ୟ ଚାଲିବ।",
   "more_about": "ଆପ୍ ବିଷୟରେ",
   "more_about_text": "DailySarvam ଏକ free, open-source (AGPL-3.0), voice-first ଆପ୍। ଭାଷା: ଗୁଜରାଟି, ହିନ୍ଦୀ, English। AI: Sarvam।",
   "more_account": "ଖାତା",
   "status_pending": "ବାକି",
   "status_confirmed": "ନିଶ୍ଚିତ",
   "status_done": "ସମ୍ପୂର୍ଣ୍ଣ",
   "status_verified": "ଯାଞ୍ଚିତ",
   "kind_task": "କାମ",
   "kind_expense": "ଖର୍ଚ୍ଚ",
   "kind_payment": "ପେମେଣ୍ଟ",
   "kind_practice": "ଅଭ୍ୟାସ",
   "cat_food": "ଖାଇବା",
   "cat_groceries": "କିରାଣା ସାମଗ୍ରୀ",
   "cat_fuel": "ଇନ୍ଧନ",
   "cat_transport": "ପରିବହନ",
   "cat_medicine": "ଔଷଧ",
   "cat_utilities": "ବିଦ୍ୟୁତ୍-ପାଣି",
   "cat_bill": "ବିଲ୍",
   "cat_other": "ଅନ୍ୟ",
   "unit_days": "ଦିନ",
   "kind": "ପ୍ରକାର",
   "category": "ବର୍ଗ",
   "nav_service": "ସେବା",
   "sv_title": "ସେବା / ଭେଣ୍ଡର କଲ୍",
   "sv_demo_note": "ଡେମୋ: ପ୍ରକୃତ ଫୋନ୍ ଯାଏ ନାହିଁ — କଲ୍ ସିମୁଲେଟ୍ ହୁଏ।",
   "sv_new_request": "ନୂଆ ଅନୁରୋଧ",
   "sv_service_type": "ସେବାର ପ୍ରକାର",
   "sv_service_plumbing": "ପ୍ଲମ୍ବିଂ",
   "sv_service_electrical": "ଇଲେକ୍ଟ୍ରିକାଲ୍",
   "sv_service_ac": "AC",
   "sv_service_tv": "TV / କେବୁଲ୍",
   "sv_service_supplier": "ଯୋଗାଣକାରୀ",
   "sv_service_other": "ଅନ୍ୟ",
   "sv_budget_max": "ବଜେଟ୍ ସୀମା (₹)",
   "sv_budget_target": "ଲକ୍ଷ୍ୟ ରାଶି (₹)",
   "sv_min_exp": "ସର୍ବନିମ୍ନ ଅଭିଜ୍ଞତା (ବର୍ଷ)",
   "sv_radius": "ବ୍ୟାସାର୍ଦ୍ଧ (କିମି)",
   "sv_max_attempts": "ସର୍ବାଧିକ କଲ୍",
   "sv_locality": "ଅଞ୍ଚଳ",
   "sv_description": "ବିବରଣୀ",
   "sv_requests": "ମୋର ଅନୁରୋଧ",
   "sv_no_requests": "ଏପର୍ଯ୍ୟନ୍ତ କୋଣସି ଅନୁରୋଧ ନାହିଁ",
   "sv_find_candidates": "ଭେଣ୍ଡର ଖୋଜନ୍ତୁ",
   "sv_candidates": "ଭେଣ୍ଡର ତାଲିକା",
   "sv_score": "ସ୍କୋର",
   "sv_gate_pass": "ପାସ୍",
   "sv_gate_fail": "ବାହାରେ",
   "sv_start_call": "ପରବର୍ତ୍ତୀ କଲ୍ କରନ୍ତୁ",
   "sv_call_active": "ଏକ କଲ୍ ଚାଲିଛି — ସାରିବା ପରେ ପରବର୍ତ୍ତୀ",
   "sv_quote": "ମୂଲ୍ୟ",
   "sv_visit_fee": "ଭିଜିଟ୍ ଫି",
   "sv_labour": "ମଜୁରୀ",
   "sv_materials": "ସାମଗ୍ରୀ",
   "sv_travel": "ଟ୍ରାଭେଲ୍",
   "sv_tax": "ଟ୍ୟାକ୍ସ",
   "sv_total": "ମୋଟ",
   "sv_availability": "ଉପଲବ୍ଧତା",
   "sv_warranty": "ୱାରେଣ୍ଟି",
   "sv_book": "ବୁକ୍ କରନ୍ତୁ",
   "sv_release_address": "ଠିକଣା ପ୍ରକାଶ କରନ୍ତୁ",
   "sv_address": "ଠିକଣା",
   "sv_address_note": "ଠିକଣା ସର୍ଭରରେ ସଞ୍ଚିତ ହୁଏ ନାହିଁ; ପ୍ରକାଶ କଲେ ହିଁ ଭେଣ୍ଡରକୁ ଦେଖାଯାଏ।",
   "sv_booked": "ବୁକିଂ ହୋଇଗଲା",
   "sv_timeline": "ଟାଇମଲାଇନ୍",
   "sv_attempts": "କଲ୍ ପ୍ରୟାସ",
   "sv_exhausted": "ସମସ୍ତ ଭେଣ୍ଡର ସରିଗଲେ — କୋଣସି ମ୍ୟାଚ୍ ନାହିଁ",
   "sv_via_python": "ମ୍ୟାଚିଂ: Python",
   "sv_via_js": "ମ୍ୟାଚିଂ: JS (fallback)",
   "sv_need_candidates": "ପ୍ରଥମେ ଭେଣ୍ଡର ଖୋଜନ୍ତୁ",
   "sv_partial": "ଅସମ୍ପୂର୍ଣ୍ଣ ମ୍ୟାଚ୍",
   "sv_wait": "ଟିକେ ଅପେକ୍ଷା…",
   "rem_due": "ସ୍ମୃତି",
   "rem_done": "ସମ୍ପନ୍ନ",
   "rem_snooze": "ପରେ (30 ମିନିଟ)",
   "rem_snoozed": "30 ମିନିଟ ପରେ ମନେ ପକାଇବ",
   "memory_title": "ସ୍ମୃତିଶକ୍ତି (ମେମୋରୀ)",
   "memory_empty": "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ସ୍ମୃତି ନାହିଁ — କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ ଏବଂ ଏହା ମନେ ରହିବ.",
   "memory_forget": "ଭୁଲିଯାଆନ୍ତୁ",
   "sv_source": "ଉତ୍ସ",
   "sv_questions": "ଆପଣଙ୍କ ପାଇଁ ପ୍ରଶ୍ନଗୁଡ଼ିକ",
   "q_budget_max": "ଆପଣଙ୍କର ସର୍ବାଧିକ ବଜେଟ୍ ସୀମା କେତେ?",
   "q_min_experience": "ଭେଣ୍ଡରଙ୍କ ସର୍ବନିମ୍ନ ଅଭିଜ୍ଞତା କେତେ ବର୍ଷର ହେବା ଉଚିତ୍?",
   "q_time_window": "କେଉଁ ସମୟରେ କଲ୍ କରିବା ଆପଣଙ୍କ ପାଇଁ ସୁବିଧାଜନକ?",
   "q_locality": "ଆପଣଙ୍କର ଅଞ୍ଚଳ କେଉଁଟି?"
  }
  ```

### i18n/pa.json — modified
- 2026-12-26 21:22 IST · `i18n/pa.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ ਦੀ ਯਾਦਸ਼ਕਤੀ — ਬੋਲੋ, ਸੰਗਠਿਤ ਕਰੋ, ਪੂਰਾ ਕਰੋ।",
    "save": "ਸੇਵ ਕਰੋ",
    "cancel": "ਰੱਦ ਕਰੋ",
    "close": "ਬੰਦ ਕਰੋ",
    "delete": "ਮਿਟਾਓ",
    "edit": "ਸੋਧੋ",
    "add": "ਸ਼ਾਮਲ ਕਰੋ",
    "back": "ਪਿੱਛੇ",
    "loading": "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…",
    "retry": "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
    "copy": "ਕਾਪੀ ਕਰੋ",
    "copied": "ਕਾਪੀ ਹੋ ਗਿਆ",
    "logout": "ਲੌਗ ਆਊਟ",
    "login": "ਲੌਗਿਨ",
    "language": "ਭਾਸ਼ਾ",
    "workspace": "ਵਰਕਸਪੇਸ",
    "name": "ਨਾਮ",
    "amount": "ਰਕਮ",
    "date": "ਤਾਰੀਖ਼",
    "person": "ਵਿਅਕਤੀ",
    "status": "ਸਥਿਤੀ",
    "title": "ਸਿਰਲੇਖ",
    "today": "ਅੱਜ",
    "this_week": "ਇਹ ਹਫ਼ਤਾ",
    "demo_mode": "ਡੈਮੋ ਮੋਡ — Supabase ਸੈੱਟ ਨਹੀਂ ਹੈ, ਡੇਟਾ ਸਿਰਫ਼ ਇਸ ਡਿਵਾਈਸ ਵਿੱਚ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ।",
    "offline": "ਇੰਟਰਨੈੱਟ ਨਹੀਂ — ਪੜ੍ਹ ਸਕਦੇ ਹੋ, ਨਵਾਂ ਸੇਵ ਦੁਬਾਰਾ ਔਨਲਾਈਨ ਹੋਣ 'ਤੇ ਹੋਵੇਗਾ।",
    "online_again": "ਦੁਬਾਰਾ ਔਨਲਾਈਨ — ਬਾਕੀ ਸੇਵ ਹੋ ਗਿਆ।",
    "error_generic": "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    "processing": "ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ…",
    "yes": "ਹਾਂ",
    "no": "ਨਹੀਂ",
    "none": "ਕੁਝ ਨਹੀਂ",
    "landing_title": "DailySarvam",
    "landing_sub": "ਬੋਲੋ ਜਾਂ ਲਿਖੋ — ਜ਼ਿੰਮੇਵਾਰੀ, ਖ਼ਰਚ, ਪੇਮੈਂਟ ਅਤੇ ਸਿੱਖਣਾ ਇੱਕੋ ਥਾਂ।",
    "cta_login": "ਸ਼ੁਰੂ ਕਰੋ",
    "email_label": "ਈਮੇਲ",
    "email_placeholder": "name@example.com",
    "send_link": "ਲੌਗਿਨ ਲਿੰਕ / ਕੋਡ ਭੇਜੋ",
    "link_sent": "ਈਮੇਲ 'ਤੇ ਕੋਡ ਭੇਜਿਆ ਗਿਆ — ਹੇਠਾਂ ਲਿਖੋ।",
    "otp_label": "ਈਮੇਲ 'ਤੇ ਆਇਆ ਕੋਡ",
    "verify_otp": "ਜਾਂਚੋ ਅਤੇ ਅੱਗੇ ਵਧੋ",
    "signed_in_as": "ਲੌਗਿਨ: {email}",
    "demo_note": "Supabase ਕੌਂਫਿਗਰ ਕੀਤੇ ਬਿਨਾਂ ਵੀ ਡੈਮੋ ਮੋਡ ਵਿੱਚ ਐਪ ਚੱਲੇਗੀ।",
    "f_do_t": "ਕਰਨਾ (DO)",
    "f_do_d": "ਇੱਕ ਵਾਕ ਤੋਂ ਕਈ ਜ਼ਿੰਮੇਵਾਰੀਆਂ — ਤਾਰੀਖ਼ ਅਤੇ ਵਿਅਕਤੀ ਨਾਲ।",
    "f_save_t": "ਖ਼ਰਚ (SAVE)",
    "f_save_d": "ਰੋਜ਼ਾਨਾ ਖ਼ਰਚ, ਬਜਟ, ਲੈਣ-ਦੇਣ ਦੇ ਪੇਮੈਂਟ।",
    "f_share_t": "ਸਾਂਝਾ ਕਰੋ (SHARE)",
    "f_share_d": "ਪਰਿਵਾਰ, ਬਿਜ਼ਨਸ ਜਾਂ ਸੰਸਥਾ — ਇੱਕੋ ਵਰਕਸਪੇਸ, ਹਫ਼ਤਾਵਾਰੀ ਹਿਸਾਬ।",
    "f_learn_t": "ਸਿੱਖੋ (LEARN)",
    "f_learn_d": "ਰੋਜ਼ 5 ਮਿੰਟ ਦਾ voice roleplay + ਫੀਡਬੈਕ + ਸਕੋਰ।",
    "nav_home": "ਹੋਮ",
    "nav_money": "ਪੈਸੇ",
    "nav_workspace": "ਵਰਕਸਪੇਸ",
    "nav_learn": "ਸਿੱਖੋ",
    "nav_more": "ਹੋਰ",
    "nav_main": "ਮੁੱਖ ਨੈਵੀਗੇਸ਼ਨ",
    "nav_mic": "ਬੋਲ ਕੇ ਸ਼ਾਮਲ ਕਰੋ",
    "mic_title": "ਬੋਲੋ ਜਾਂ ਲਿਖੋ",
    "mic_hint": "ਇੱਕ ਵਾਕ ਵਿੱਚ ਸਭ ਕੁਝ ਦੱਸੋ — ਐਪ ਆਪਣੇ ਆਪ ਜ਼ਿੰਮੇਵਾਰੀ ਅਤੇ ਖ਼ਰਚ ਵੱਖ ਕਰੇਗੀ।",
    "mic_record_start": "ਰਿਕਾਰਡ ਕਰੋ",
    "mic_record_stop": "ਬੰਦ ਕਰੋ",
    "mic_listening": "ਸੁਣ ਰਿਹਾ ਹੈ…",
    "mic_processing": "ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ…",
    "mic_done": "ਹੋ ਗਿਆ",
    "mic_error": "ਆਵਾਜ਼ ਸਮਝ ਨਹੀਂ ਆਈ — ਹੇਠਾਂ ਲਿਖ ਦਿਓ।",
    "mic_type_instead": "ਲਿਖ ਕੇ ਦੱਸੋ",
    "mic_process": "ਅੱਗੇ ਵਧੋ",
    "mic_example": "ਉਦਾਹਰਨ: ਕੱਲ੍ਹ ਸਵੇਰੇ 10 ਵਜੇ ਮੀਟਿੰਗ ਹੈ, Plumber ਨੂੰ ਫੋਨ ਕਰਨਾ ਹੈ।",
    "confirm_title": "ਸਹੀ ਹੈ? ਫਿਰ ਸੇਵ ਕਰੋ",
    "confirm_hint": "ਗਲਤ ਸੁਣਿਆ ਹੋਵੇ ਤਾਂ ਇੱਥੇ ਹੀ ਸੋਧ ਲਓ।",
    "confirm_save_all": "ਸਭ ਸਹੀ ਹੈ — ਸੇਵ ਕਰੋ",
    "confirm_add_row": "ਇੱਕ ਲਾਈਨ ਸ਼ਾਮਲ ਕਰੋ",
    "confirm_empty": "ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ — ਦੁਬਾਰਾ ਲਿਖੋ।",
    "confirm_saved": "ਸੇਵ ਹੋ ਗਿਆ",
    "confirm_queued": "ਔਫਲਾਈਨ ਹੈ — ਔਨਲਾਈਨ ਹੋਣ 'ਤੇ ਸੇਵ ਹੋਵੇਗਾ।",
    "home_title": "ਅੱਜ ਦਾ",
    "home_tasks": "ਅੱਜ ਦੀਆਂ ਜ਼ਿੰਮੇਵਾਰੀਆਂ",
    "home_spending": "ਅੱਜ ਦਾ ਖ਼ਰਚ",
    "home_budget_left": "ਬਜਟ ਬਾਕੀ",
    "home_empty_title": "ਅੱਜ ਕੁਝ ਨਹੀਂ",
    "home_empty_example": "ਹੇਠਾਂ 🎤 ਦਬਾ ਕੇ ਬੋਲੋ — ਐਪ ਆਪਣੇ ਆਪ ਸੰਗਠਿਤ ਕਰ ਦੇਵੇਗੀ।",
    "home_overdue": "ਮਿਆਦ ਲੰਘੀ",
    "home_upcoming": "ਆਉਣ ਵਾਲਾ",
    "home_weekly": "ਇਸ ਹਫ਼ਤੇ ਦਾ ਸਾਰ",
    "home_add_text": "ਲਿਖ ਕੇ ਸ਼ਾਮਲ ਕਰੋ",
    "money_title": "ਪੈਸੇ",
    "money_today_total": "ਅੱਜ ਦਾ ਕੁੱਲ ਖ਼ਰਚ",
    "money_month_total": "ਇਸ ਮਹੀਨੇ ਦਾ ਖ਼ਰਚ",
    "money_budget": "ਮਹੀਨਾਵਾਰ ਬਜਟ",
    "money_set_budget": "ਬਜਟ ਸੈੱਟ ਕਰੋ",
    "money_budget_used": "{pct}% ਵਰਤਿਆ",
    "money_over_budget": "ਬਜਟ ਤੋਂ {amt} ਵੱਧ",
    "money_by_category": "ਸ਼੍ਰੇਣੀ ਅਨੁਸਾਰ",
    "money_add_expense": "ਖ਼ਰਚ ਸ਼ਾਮਲ ਕਰੋ",
    "money_list": "ਅੱਜ ਦਾ ਖ਼ਰਚ",
    "money_empty": "ਅੱਜ ਕੋਈ ਖ਼ਰਚ ਨਹੀਂ",
    "money_receivable": "ਲੈਣੇ (receivable)",
    "money_payable": "ਦੇਣੇ (payable)",
    "money_mark_done": "ਪੂਰਾ ਹੋਇਆ",
    "money_mark_verified": "ਭੁਗਤਾਨ ਹੋਇਆ — ਜਾਂਚਿਆ",
    "money_followup": "ਯਾਦ ਕਰਾਉਣ ਵਾਲਾ ਸੁਨੇਹਾ ਬਣਾਓ",
    "money_followup_copied": "ਸੁਨੇਹਾ ਤਿਆਰ — ਕਾਪੀ ਹੋ ਗਿਆ।",
    "money_new_payment": "ਨਵਾਂ ਪੇਮੈਂਟ ਸ਼ਾਮਲ ਕਰੋ",
    "money_counterparty": "ਕਿਸ ਨਾਲ",
    "money_invoice": "ਬਿੱਲ / ਇਨਵੌਇਸ ਨੰਬਰ",
    "money_due": "ਮਿਆਦ",
    "money_payment_status": "ਸਥਿਤੀ",
    "money_payment_pending": "ਬਾਕੀ",
    "money_payment_paid": "ਭੁਗਤਾਇਆ",
    "money_whatsapp": "WhatsApp 'ਤੇ ਭੇਜੋ",
    "money_no_payments": "ਕੋਈ ਪੇਮੈਂਟ ਬਾਕੀ ਨਹੀਂ",
    "family_title": "ਪਰਿਵਾਰ",
    "business_title": "ਬਿਜ਼ਨਸ",
    "org_title": "ਸੰਸਥਾ",
    "ws_members": "ਮੈਂਬਰ",
    "ws_invite_code": "ਜੁੜਨ ਦਾ ਕੋਡ",
    "ws_invite_hint": "ਇਹ ਕੋਡ ਦੂਜੇ ਮੈਂਬਰ ਨੂੰ ਦਿਓ — ਉਹ 'ਹੋਰ' ਪੰਨੇ ਤੋਂ ਜੁੜ ਸਕੇਗਾ।",
    "ws_join_code": "ਕੋਡ ਲਿਖੋ",
    "ws_join": "ਜੁੜੋ",
    "ws_joined": "ਜੁੜ ਗਏ",
    "ws_assign_to": "ਕਿਸ ਨੂੰ ਸੌਂਪਣਾ",
    "ws_unassigned": "ਕਿਸੇ ਨੂੰ ਨਹੀਂ",
    "ws_weekly": "ਹਫ਼ਤਾਵਾਰੀ ਹਿਸਾਬ",
    "ws_weekly_done": "ਪੂਰੇ ਹੋਏ",
    "ws_weekly_pending": "ਬਾਕੀ",
    "ws_tasks": "ਜ਼ਿੰਮੇਵਾਰੀਆਂ",
    "ws_empty": "ਹਾਲੇ ਕੁਝ ਨਹੀਂ — 🎤 ਦਬਾ ਕੇ ਪਹਿਲੀ ਜ਼ਿੰਮੇਵਾਰੀ ਸ਼ਾਮਲ ਕਰੋ।",
    "ws_add_task": "ਨਵਾਂ ਕੰਮ ਸ਼ਾਮਲ ਕਰੋ",
    "ws_create": "ਨਵੀਂ ਵਰਕਸਪੇਸ ਬਣਾਓ",
    "ws_name": "ਵਰਕਸਪੇਸ ਦਾ ਨਾਮ",
    "ws_kind": "ਕਿਸਮ",
    "ws_kind_personal": "ਨਿੱਜੀ",
    "ws_kind_family": "ਪਰਿਵਾਰ",
    "ws_kind_business": "ਬਿਜ਼ਨਸ",
    "ws_kind_organisation": "ਸੰਸਥਾ",
    "org_week_title": "ਇਸ ਹਫ਼ਤੇ ਦੀ ਰਿਪੋਰਟ",
    "org_per_member": "ਮੈਂਬਰ ਅਨੁਸਾਰ",
    "learn_title": "ਸਿੱਖੋ — 5 ਮਿੰਟ ਦਾ roleplay",
    "learn_today": "ਅੱਜ ਦਾ ਅਭਿਆਸ",
    "learn_start": "ਸ਼ੁਰੂ ਕਰੋ",
    "learn_record": "ਆਪਣਾ ਜਵਾਬ ਬੋਲੋ",
    "learn_answer": "ਤੁਹਾਡਾ ਜਵਾਬ",
    "learn_get_feedback": "ਫੀਡਬੈਕ ਲਓ",
    "learn_feedback": "ਫੀਡਬੈਕ",
    "learn_score": "ਸਕੋਰ",
    "learn_progress": "ਤੁਹਾਡੀ ਤਰੱਕੀ",
    "learn_sessions": "ਪੂਰੇ ਕੀਤੇ ਅਭਿਆਸ",
    "learn_avg": "ਔਸਤ ਸਕੋਰ",
    "learn_empty": "ਹਾਲੇ ਕੋਈ ਅਭਿਆਸ ਨਹੀਂ — ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਕਰੋ।",
    "learn_tips": "ਵਧੀਆ ਜਵਾਬ ਦੇਣ ਦੇ ਨੁਕਤੇ",
    "learn_speak_prompt": "ਸਵਾਲ ਸੁਣੋ",
    "more_title": "ਹੋਰ",
    "more_language": "ਭਾਸ਼ਾ",
    "more_workspace": "ਵਰਕਸਪੇਸ",
    "more_install_title": "ਐਪ ਇੰਸਟਾਲ ਕਰੋ",
    "more_install_text": "ਬ੍ਰਾਊਜ਼ਰ ਮੇਨੂ ਵਿੱਚੋਂ 'Add to Home screen' ਚੁਣੋ — ਫਿਰ ਔਫਲਾਈਨ ਵੀ ਚੱਲੇਗੀ।",
    "more_about": "ਐਪ ਬਾਰੇ",
    "more_about_text": "DailySarvam ਇੱਕ free, open-source (AGPL-3.0), voice-first ਐਪ ਹੈ। ਭਾਸ਼ਾ: ਗੁਜਰਾਤੀ, ਹਿੰਦੀ, English. AI: Sarvam.",
    "more_account": "ਖਾਤਾ",
    "status_pending": "ਬਾਕੀ",
    "status_confirmed": "ਪੱਕਾ",
    "status_done": "ਪੂਰਾ",
    "status_verified": "ਜਾਂਚਿਆ",
    "kind_task": "ਕੰਮ",
    "kind_expense": "ਖ਼ਰਚ",
    "kind_payment": "ਪੇਮੈਂਟ",
    "kind_practice": "ਅਭਿਆਸ",
    "cat_food": "ਭੋਜਨ",
    "cat_groceries": "ਰਾਸ਼ਨ",
    "cat_fuel": "ਬਾਲਣ",
    "cat_transport": "ਵਾਹਨ",
    "cat_medicine": "ਦਵਾਈ",
    "cat_utilities": "ਬਿਜਲੀ-ਪਾਣੀ",
    "cat_bill": "ਬਿੱਲ",
    "cat_other": "ਹੋਰ",
    "unit_days": "ਦਿਨ",
    "kind": "ਕਿਸਮ",
    "category": "ਸ਼੍ਰੇਣੀ",
    "nav_service": "ਸੇਵਾ",
    "sv_title": "ਸੇਵਾ / ਵੈਂਡਰ ਕਾਲ",
    "sv_demo_note": "ਡੈਮੋ: ਅਸਲ ਫੋਨ ਨਹੀਂ ਹੁੰਦਾ — ਕਾਲ ਸਿਮੂਲੇਟ ਹੁੰਦੀ ਹੈ।",
    "sv_new_request": "ਨਵੀਂ ਬੇਨਤੀ",
    "sv_service_type": "ਸੇਵਾ ਦੀ ਕਿਸਮ",
    "sv_service_plumbing": "ਪਲੰਬਿੰਗ",
    "sv_service_electrical": "ਇਲੈਕਟ੍ਰੀਕਲ",
    "sv_service_ac": "ਏਸੀ",
    "sv_service_tv": "ਟੀਵੀ / ਕੇਬਲ",
    "sv_service_supplier": "ਸਪਲਾਇਰ",
    "sv_service_other": "ਹੋਰ",
    "sv_budget_max": "ਬਜਟ ਹੱਦ (₹)",
    "sv_budget_target": "ਟਾਰਗੇਟ ਰਕਮ (₹)",
    "sv_min_exp": "ਘੱਟੋ-ਘੱਟ ਤਜਰਬਾ (ਸਾਲ)",
    "sv_radius": "ਦੂਰੀ (ਕਿਮੀ)",
    "sv_max_attempts": "ਵੱਧ ਤੋਂ ਵੱਧ ਕਾਲ",
    "sv_locality": "ਇਲਾਕਾ",
    "sv_description": "ਵੇਰਵਾ",
    "sv_requests": "ਮੇਰੀਆਂ ਬੇਨਤੀਆਂ",
    "sv_no_requests": "ਹਾਲੇ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ",
    "sv_find_candidates": "ਵੈਂਡਰ ਲੱਭੋ",
    "sv_candidates": "ਵੈਂਡਰ ਸੂਚੀ",
    "sv_score": "ਸਕੋਰ",
    "sv_gate_pass": "ਪਾਸ",
    "sv_gate_fail": "ਬਾਹਰ",
    "sv_start_call": "ਅਗਲੀ ਕਾਲ ਕਰੋ",
    "sv_call_active": "ਇੱਕ ਕਾਲ ਚੱਲ ਰਹੀ ਹੈ — ਪੂਰੀ ਹੋਣ ਪਿੱਛੋਂ ਹੀ ਅਗਲੀ",
    "sv_quote": "ਭਾਅ",
    "sv_visit_fee": "ਵਿਜ਼ਿਟ ਫੀਸ",
    "sv_labour": "ਮਜ਼ਦੂਰੀ",
    "sv_materials": "ਮਟੀਰੀਅਲ",
    "sv_travel": "ਟ੍ਰੈਵਲ",
    "sv_tax": "ਟੈਕਸ",
    "sv_total": "ਕੁੱਲ",
    "sv_availability": "ਉਪਲਬਧਤਾ",
    "sv_warranty": "ਵਾਰੰਟੀ",
    "sv_book": "ਬੁੱਕ ਕਰੋ",
    "sv_release_address": "ਪਤਾ ਸਾਂਝਾ ਕਰੋ",
    "sv_address": "ਪਤਾ",
    "sv_address_note": "ਪਤਾ ਸਰਵਰ 'ਤੇ ਸਟੋਰ ਨਹੀਂ ਹੁੰਦਾ; ਸਾਂਝਾ ਕਰਨ 'ਤੇ ਹੀ ਵੈਂਡਰ ਨੂੰ ਦਿਖਦਾ ਹੈ।",
    "sv_booked": "ਬੁਕਿੰਗ ਹੋ ਗਈ",
    "sv_timeline": "ਟਾਈਮਲਾਈਨ",
    "sv_attempts": "ਕਾਲ ਕੋਸ਼ਿਸ਼ਾਂ",
    "sv_exhausted": "ਸਾਰੇ ਵੈਂਡਰ ਖ਼ਤਮ — ਕੋਈ ਮੈਚ ਨਹੀਂ",
    "sv_via_python": "ਮੈਚਿੰਗ: Python",
    "sv_via_js": "ਮੈਚਿੰਗ: JS (fallback)",
    "sv_need_candidates": "ਪਹਿਲਾਂ ਵੈਂਡਰ ਲੱਭੋ",
    "sv_partial": "ਅਧੂਰਾ ਮੈਚ",
    "sv_wait": "ਥੋੜ੍ਹੀ ਦੇਰ…"
  }
  ```
  after:
  ```
   "app_tagline": "ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ ਦੀ ਯਾਦਸ਼ਕਤੀ — ਬੋਲੋ, ਸੰਗਠਿਤ ਕਰੋ, ਪੂਰਾ ਕਰੋ।",
   "save": "ਸੇਵ ਕਰੋ",
   "cancel": "ਰੱਦ ਕਰੋ",
   "close": "ਬੰਦ ਕਰੋ",
   "delete": "ਮਿਟਾਓ",
   "edit": "ਸੋਧੋ",
   "add": "ਸ਼ਾਮਲ ਕਰੋ",
   "back": "ਪਿੱਛੇ",
   "loading": "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…",
   "retry": "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
   "copy": "ਕਾਪੀ ਕਰੋ",
   "copied": "ਕਾਪੀ ਹੋ ਗਿਆ",
   "logout": "ਲੌਗ ਆਊਟ",
   "login": "ਲੌਗਿਨ",
   "language": "ਭਾਸ਼ਾ",
   "workspace": "ਵਰਕਸਪੇਸ",
   "name": "ਨਾਮ",
   "amount": "ਰਕਮ",
   "date": "ਤਾਰੀਖ਼",
   "person": "ਵਿਅਕਤੀ",
   "status": "ਸਥਿਤੀ",
   "title": "ਸਿਰਲੇਖ",
   "today": "ਅੱਜ",
   "this_week": "ਇਹ ਹਫ਼ਤਾ",
   "demo_mode": "ਡੈਮੋ ਮੋਡ — Supabase ਸੈੱਟ ਨਹੀਂ ਹੈ, ਡੇਟਾ ਸਿਰਫ਼ ਇਸ ਡਿਵਾਈਸ ਵਿੱਚ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ।",
   "offline": "ਇੰਟਰਨੈੱਟ ਨਹੀਂ — ਪੜ੍ਹ ਸਕਦੇ ਹੋ, ਨਵਾਂ ਸੇਵ ਦੁਬਾਰਾ ਔਨਲਾਈਨ ਹੋਣ 'ਤੇ ਹੋਵੇਗਾ।",
   "online_again": "ਦੁਬਾਰਾ ਔਨਲਾਈਨ — ਬਾਕੀ ਸੇਵ ਹੋ ਗਿਆ।",
   "error_generic": "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
   "processing": "ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ…",
   "yes": "ਹਾਂ",
   "no": "ਨਹੀਂ",
   "none": "ਕੁਝ ਨਹੀਂ",
   "landing_title": "DailySarvam",
   "landing_sub": "ਬੋਲੋ ਜਾਂ ਲਿਖੋ — ਜ਼ਿੰਮੇਵਾਰੀ, ਖ਼ਰਚ, ਪੇਮੈਂਟ ਅਤੇ ਸਿੱਖਣਾ ਇੱਕੋ ਥਾਂ।",
   "cta_login": "ਸ਼ੁਰੂ ਕਰੋ",
   "email_label": "ਈਮੇਲ",
   "email_placeholder": "name@example.com",
   "send_link": "ਲੌਗਿਨ ਲਿੰਕ / ਕੋਡ ਭੇਜੋ",
   "link_sent": "ਈਮੇਲ 'ਤੇ ਕੋਡ ਭੇਜਿਆ ਗਿਆ — ਹੇਠਾਂ ਲਿਖੋ।",
   "otp_label": "ਈਮੇਲ 'ਤੇ ਆਇਆ ਕੋਡ",
   "verify_otp": "ਜਾਂਚੋ ਅਤੇ ਅੱਗੇ ਵਧੋ",
   "signed_in_as": "ਲੌਗਿਨ: {email}",
   "demo_note": "Supabase ਕੌਂਫਿਗਰ ਕੀਤੇ ਬਿਨਾਂ ਵੀ ਡੈਮੋ ਮੋਡ ਵਿੱਚ ਐਪ ਚੱਲੇਗੀ।",
   "f_do_t": "ਕਰਨਾ (DO)",
   "f_do_d": "ਇੱਕ ਵਾਕ ਤੋਂ ਕਈ ਜ਼ਿੰਮੇਵਾਰੀਆਂ — ਤਾਰੀਖ਼ ਅਤੇ ਵਿਅਕਤੀ ਨਾਲ।",
   "f_save_t": "ਖ਼ਰਚ (SAVE)",
   "f_save_d": "ਰੋਜ਼ਾਨਾ ਖ਼ਰਚ, ਬਜਟ, ਲੈਣ-ਦੇਣ ਦੇ ਪੇਮੈਂਟ।",
   "f_share_t": "ਸਾਂਝਾ ਕਰੋ (SHARE)",
   "f_share_d": "ਪਰਿਵਾਰ, ਬਿਜ਼ਨਸ ਜਾਂ ਸੰਸਥਾ — ਇੱਕੋ ਵਰਕਸਪੇਸ, ਹਫ਼ਤਾਵਾਰੀ ਹਿਸਾਬ।",
   "f_learn_t": "ਸਿੱਖੋ (LEARN)",
   "f_learn_d": "ਰੋਜ਼ 5 ਮਿੰਟ ਦਾ voice roleplay + ਫੀਡਬੈਕ + ਸਕੋਰ।",
   "nav_home": "ਹੋਮ",
   "nav_money": "ਪੈਸੇ",
   "nav_workspace": "ਵਰਕਸਪੇਸ",
   "nav_learn": "ਸਿੱਖੋ",
   "nav_more": "ਹੋਰ",
   "nav_main": "ਮੁੱਖ ਨੈਵੀਗੇਸ਼ਨ",
   "nav_mic": "ਬੋਲ ਕੇ ਸ਼ਾਮਲ ਕਰੋ",
   "mic_title": "ਬੋਲੋ ਜਾਂ ਲਿਖੋ",
   "mic_hint": "ਇੱਕ ਵਾਕ ਵਿੱਚ ਸਭ ਕੁਝ ਦੱਸੋ — ਐਪ ਆਪਣੇ ਆਪ ਜ਼ਿੰਮੇਵਾਰੀ ਅਤੇ ਖ਼ਰਚ ਵੱਖ ਕਰੇਗੀ।",
   "mic_record_start": "ਰਿਕਾਰਡ ਕਰੋ",
   "mic_record_stop": "ਬੰਦ ਕਰੋ",
   "mic_listening": "ਸੁਣ ਰਿਹਾ ਹੈ…",
   "mic_processing": "ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ…",
   "mic_done": "ਹੋ ਗਿਆ",
   "mic_error": "ਆਵਾਜ਼ ਸਮਝ ਨਹੀਂ ਆਈ — ਹੇਠਾਂ ਲਿਖ ਦਿਓ।",
   "mic_type_instead": "ਲਿਖ ਕੇ ਦੱਸੋ",
   "mic_process": "ਅੱਗੇ ਵਧੋ",
   "mic_example": "ਉਦਾਹਰਨ: ਕੱਲ੍ਹ ਸਵੇਰੇ 10 ਵਜੇ ਮੀਟਿੰਗ ਹੈ, Plumber ਨੂੰ ਫੋਨ ਕਰਨਾ ਹੈ।",
   "confirm_title": "ਸਹੀ ਹੈ? ਫਿਰ ਸੇਵ ਕਰੋ",
   "confirm_hint": "ਗਲਤ ਸੁਣਿਆ ਹੋਵੇ ਤਾਂ ਇੱਥੇ ਹੀ ਸੋਧ ਲਓ।",
   "confirm_save_all": "ਸਭ ਸਹੀ ਹੈ — ਸੇਵ ਕਰੋ",
   "confirm_add_row": "ਇੱਕ ਲਾਈਨ ਸ਼ਾਮਲ ਕਰੋ",
   "confirm_empty": "ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ — ਦੁਬਾਰਾ ਲਿਖੋ।",
   "confirm_saved": "ਸੇਵ ਹੋ ਗਿਆ",
   "confirm_queued": "ਔਫਲਾਈਨ ਹੈ — ਔਨਲਾਈਨ ਹੋਣ 'ਤੇ ਸੇਵ ਹੋਵੇਗਾ।",
   "home_title": "ਅੱਜ ਦਾ",
   "home_tasks": "ਅੱਜ ਦੀਆਂ ਜ਼ਿੰਮੇਵਾਰੀਆਂ",
   "home_spending": "ਅੱਜ ਦਾ ਖ਼ਰਚ",
   "home_budget_left": "ਬਜਟ ਬਾਕੀ",
   "home_empty_title": "ਅੱਜ ਕੁਝ ਨਹੀਂ",
   "home_empty_example": "ਹੇਠਾਂ 🎤 ਦਬਾ ਕੇ ਬੋਲੋ — ਐਪ ਆਪਣੇ ਆਪ ਸੰਗਠਿਤ ਕਰ ਦੇਵੇਗੀ।",
   "home_overdue": "ਮਿਆਦ ਲੰਘੀ",
   "home_upcoming": "ਆਉਣ ਵਾਲਾ",
   "home_weekly": "ਇਸ ਹਫ਼ਤੇ ਦਾ ਸਾਰ",
   "home_add_text": "ਲਿਖ ਕੇ ਸ਼ਾਮਲ ਕਰੋ",
   "money_title": "ਪੈਸੇ",
   "money_today_total": "ਅੱਜ ਦਾ ਕੁੱਲ ਖ਼ਰਚ",
   "money_month_total": "ਇਸ ਮਹੀਨੇ ਦਾ ਖ਼ਰਚ",
   "money_budget": "ਮਹੀਨਾਵਾਰ ਬਜਟ",
   "money_set_budget": "ਬਜਟ ਸੈੱਟ ਕਰੋ",
   "money_budget_used": "{pct}% ਵਰਤਿਆ",
   "money_over_budget": "ਬਜਟ ਤੋਂ {amt} ਵੱਧ",
   "money_by_category": "ਸ਼੍ਰੇਣੀ ਅਨੁਸਾਰ",
   "money_add_expense": "ਖ਼ਰਚ ਸ਼ਾਮਲ ਕਰੋ",
   "money_list": "ਅੱਜ ਦਾ ਖ਼ਰਚ",
   "money_empty": "ਅੱਜ ਕੋਈ ਖ਼ਰਚ ਨਹੀਂ",
   "money_receivable": "ਲੈਣੇ (receivable)",
   "money_payable": "ਦੇਣੇ (payable)",
   "money_mark_done": "ਪੂਰਾ ਹੋਇਆ",
   "money_mark_verified": "ਭੁਗਤਾਨ ਹੋਇਆ — ਜਾਂਚਿਆ",
   "money_followup": "ਯਾਦ ਕਰਾਉਣ ਵਾਲਾ ਸੁਨੇਹਾ ਬਣਾਓ",
   "money_followup_copied": "ਸੁਨੇਹਾ ਤਿਆਰ — ਕਾਪੀ ਹੋ ਗਿਆ।",
   "money_new_payment": "ਨਵਾਂ ਪੇਮੈਂਟ ਸ਼ਾਮਲ ਕਰੋ",
   "money_counterparty": "ਕਿਸ ਨਾਲ",
   "money_invoice": "ਬਿੱਲ / ਇਨਵੌਇਸ ਨੰਬਰ",
   "money_due": "ਮਿਆਦ",
   "money_payment_status": "ਸਥਿਤੀ",
   "money_payment_pending": "ਬਾਕੀ",
   "money_payment_paid": "ਭੁਗਤਾਇਆ",
   "money_whatsapp": "WhatsApp 'ਤੇ ਭੇਜੋ",
   "money_no_payments": "ਕੋਈ ਪੇਮੈਂਟ ਬਾਕੀ ਨਹੀਂ",
   "family_title": "ਪਰਿਵਾਰ",
   "business_title": "ਬਿਜ਼ਨਸ",
   "org_title": "ਸੰਸਥਾ",
   "ws_members": "ਮੈਂਬਰ",
   "ws_invite_code": "ਜੁੜਨ ਦਾ ਕੋਡ",
   "ws_invite_hint": "ਇਹ ਕੋਡ ਦੂਜੇ ਮੈਂਬਰ ਨੂੰ ਦਿਓ — ਉਹ 'ਹੋਰ' ਪੰਨੇ ਤੋਂ ਜੁੜ ਸਕੇਗਾ।",
   "ws_join_code": "ਕੋਡ ਲਿਖੋ",
   "ws_join": "ਜੁੜੋ",
   "ws_joined": "ਜੁੜ ਗਏ",
   "ws_assign_to": "ਕਿਸ ਨੂੰ ਸੌਂਪਣਾ",
   "ws_unassigned": "ਕਿਸੇ ਨੂੰ ਨਹੀਂ",
   "ws_weekly": "ਹਫ਼ਤਾਵਾਰੀ ਹਿਸਾਬ",
   "ws_weekly_done": "ਪੂਰੇ ਹੋਏ",
   "ws_weekly_pending": "ਬਾਕੀ",
   "ws_tasks": "ਜ਼ਿੰਮੇਵਾਰੀਆਂ",
   "ws_empty": "ਹਾਲੇ ਕੁਝ ਨਹੀਂ — 🎤 ਦਬਾ ਕੇ ਪਹਿਲੀ ਜ਼ਿੰਮੇਵਾਰੀ ਸ਼ਾਮਲ ਕਰੋ।",
   "ws_add_task": "ਨਵਾਂ ਕੰਮ ਸ਼ਾਮਲ ਕਰੋ",
   "ws_create": "ਨਵੀਂ ਵਰਕਸਪੇਸ ਬਣਾਓ",
   "ws_name": "ਵਰਕਸਪੇਸ ਦਾ ਨਾਮ",
   "ws_kind": "ਕਿਸਮ",
   "ws_kind_personal": "ਨਿੱਜੀ",
   "ws_kind_family": "ਪਰਿਵਾਰ",
   "ws_kind_business": "ਬਿਜ਼ਨਸ",
   "ws_kind_organisation": "ਸੰਸਥਾ",
   "org_week_title": "ਇਸ ਹਫ਼ਤੇ ਦੀ ਰਿਪੋਰਟ",
   "org_per_member": "ਮੈਂਬਰ ਅਨੁਸਾਰ",
   "learn_title": "ਸਿੱਖੋ — 5 ਮਿੰਟ ਦਾ roleplay",
   "learn_today": "ਅੱਜ ਦਾ ਅਭਿਆਸ",
   "learn_start": "ਸ਼ੁਰੂ ਕਰੋ",
   "learn_record": "ਆਪਣਾ ਜਵਾਬ ਬੋਲੋ",
   "learn_answer": "ਤੁਹਾਡਾ ਜਵਾਬ",
   "learn_get_feedback": "ਫੀਡਬੈਕ ਲਓ",
   "learn_feedback": "ਫੀਡਬੈਕ",
   "learn_score": "ਸਕੋਰ",
   "learn_progress": "ਤੁਹਾਡੀ ਤਰੱਕੀ",
   "learn_sessions": "ਪੂਰੇ ਕੀਤੇ ਅਭਿਆਸ",
   "learn_avg": "ਔਸਤ ਸਕੋਰ",
   "learn_empty": "ਹਾਲੇ ਕੋਈ ਅਭਿਆਸ ਨਹੀਂ — ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਕਰੋ।",
   "learn_tips": "ਵਧੀਆ ਜਵਾਬ ਦੇਣ ਦੇ ਨੁਕਤੇ",
   "learn_speak_prompt": "ਸਵਾਲ ਸੁਣੋ",
   "more_title": "ਹੋਰ",
   "more_language": "ਭਾਸ਼ਾ",
   "more_workspace": "ਵਰਕਸਪੇਸ",
   "more_install_title": "ਐਪ ਇੰਸਟਾਲ ਕਰੋ",
   "more_install_text": "ਬ੍ਰਾਊਜ਼ਰ ਮੇਨੂ ਵਿੱਚੋਂ 'Add to Home screen' ਚੁਣੋ — ਫਿਰ ਔਫਲਾਈਨ ਵੀ ਚੱਲੇਗੀ।",
   "more_about": "ਐਪ ਬਾਰੇ",
   "more_about_text": "DailySarvam ਇੱਕ free, open-source (AGPL-3.0), voice-first ਐਪ ਹੈ। ਭਾਸ਼ਾ: ਗੁਜਰਾਤੀ, ਹਿੰਦੀ, English. AI: Sarvam.",
   "more_account": "ਖਾਤਾ",
   "status_pending": "ਬਾਕੀ",
   "status_confirmed": "ਪੱਕਾ",
   "status_done": "ਪੂਰਾ",
   "status_verified": "ਜਾਂਚਿਆ",
   "kind_task": "ਕੰਮ",
   "kind_expense": "ਖ਼ਰਚ",
   "kind_payment": "ਪੇਮੈਂਟ",
   "kind_practice": "ਅਭਿਆਸ",
   "cat_food": "ਭੋਜਨ",
   "cat_groceries": "ਰਾਸ਼ਨ",
   "cat_fuel": "ਬਾਲਣ",
   "cat_transport": "ਵਾਹਨ",
   "cat_medicine": "ਦਵਾਈ",
   "cat_utilities": "ਬਿਜਲੀ-ਪਾਣੀ",
   "cat_bill": "ਬਿੱਲ",
   "cat_other": "ਹੋਰ",
   "unit_days": "ਦਿਨ",
   "kind": "ਕਿਸਮ",
   "category": "ਸ਼੍ਰੇਣੀ",
   "nav_service": "ਸੇਵਾ",
   "sv_title": "ਸੇਵਾ / ਵੈਂਡਰ ਕਾਲ",
   "sv_demo_note": "ਡੈਮੋ: ਅਸਲ ਫੋਨ ਨਹੀਂ ਹੁੰਦਾ — ਕਾਲ ਸਿਮੂਲੇਟ ਹੁੰਦੀ ਹੈ।",
   "sv_new_request": "ਨਵੀਂ ਬੇਨਤੀ",
   "sv_service_type": "ਸੇਵਾ ਦੀ ਕਿਸਮ",
   "sv_service_plumbing": "ਪਲੰਬਿੰਗ",
   "sv_service_electrical": "ਇਲੈਕਟ੍ਰੀਕਲ",
   "sv_service_ac": "ਏਸੀ",
   "sv_service_tv": "ਟੀਵੀ / ਕੇਬਲ",
   "sv_service_supplier": "ਸਪਲਾਇਰ",
   "sv_service_other": "ਹੋਰ",
   "sv_budget_max": "ਬਜਟ ਹੱਦ (₹)",
   "sv_budget_target": "ਟਾਰਗੇਟ ਰਕਮ (₹)",
   "sv_min_exp": "ਘੱਟੋ-ਘੱਟ ਤਜਰਬਾ (ਸਾਲ)",
   "sv_radius": "ਦੂਰੀ (ਕਿਮੀ)",
   "sv_max_attempts": "ਵੱਧ ਤੋਂ ਵੱਧ ਕਾਲ",
   "sv_locality": "ਇਲਾਕਾ",
   "sv_description": "ਵੇਰਵਾ",
   "sv_requests": "ਮੇਰੀਆਂ ਬੇਨਤੀਆਂ",
   "sv_no_requests": "ਹਾਲੇ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ",
   "sv_find_candidates": "ਵੈਂਡਰ ਲੱਭੋ",
   "sv_candidates": "ਵੈਂਡਰ ਸੂਚੀ",
   "sv_score": "ਸਕੋਰ",
   "sv_gate_pass": "ਪਾਸ",
   "sv_gate_fail": "ਬਾਹਰ",
   "sv_start_call": "ਅਗਲੀ ਕਾਲ ਕਰੋ",
   "sv_call_active": "ਇੱਕ ਕਾਲ ਚੱਲ ਰਹੀ ਹੈ — ਪੂਰੀ ਹੋਣ ਪਿੱਛੋਂ ਹੀ ਅਗਲੀ",
   "sv_quote": "ਭਾਅ",
   "sv_visit_fee": "ਵਿਜ਼ਿਟ ਫੀਸ",
   "sv_labour": "ਮਜ਼ਦੂਰੀ",
   "sv_materials": "ਮਟੀਰੀਅਲ",
   "sv_travel": "ਟ੍ਰੈਵਲ",
   "sv_tax": "ਟੈਕਸ",
   "sv_total": "ਕੁੱਲ",
   "sv_availability": "ਉਪਲਬਧਤਾ",
   "sv_warranty": "ਵਾਰੰਟੀ",
   "sv_book": "ਬੁੱਕ ਕਰੋ",
   "sv_release_address": "ਪਤਾ ਸਾਂਝਾ ਕਰੋ",
   "sv_address": "ਪਤਾ",
   "sv_address_note": "ਪਤਾ ਸਰਵਰ 'ਤੇ ਸਟੋਰ ਨਹੀਂ ਹੁੰਦਾ; ਸਾਂਝਾ ਕਰਨ 'ਤੇ ਹੀ ਵੈਂਡਰ ਨੂੰ ਦਿਖਦਾ ਹੈ।",
   "sv_booked": "ਬੁਕਿੰਗ ਹੋ ਗਈ",
   "sv_timeline": "ਟਾਈਮਲਾਈਨ",
   "sv_attempts": "ਕਾਲ ਕੋਸ਼ਿਸ਼ਾਂ",
   "sv_exhausted": "ਸਾਰੇ ਵੈਂਡਰ ਖ਼ਤਮ — ਕੋਈ ਮੈਚ ਨਹੀਂ",
   "sv_via_python": "ਮੈਚਿੰਗ: Python",
   "sv_via_js": "ਮੈਚਿੰਗ: JS (fallback)",
   "sv_need_candidates": "ਪਹਿਲਾਂ ਵੈਂਡਰ ਲੱਭੋ",
   "sv_partial": "ਅਧੂਰਾ ਮੈਚ",
   "sv_wait": "ਥੋੜ੍ਹੀ ਦੇਰ…",
   "rem_due": "ਯਾਦ",
   "rem_done": "ਹੋ ਗਿਆ",
   "rem_snooze": "ਬਾਅਦ (30 ਮਿੰਟ)",
   "rem_snoozed": "30 ਮਿੰਟ ਬਾਅਦ ਯਾਦ ਕਰਵਾਏਗਾ",
   "memory_title": "ਯਾਦਦਾਸ਼ਤ (ਮੈਮਰੀ)",
   "memory_empty": "ਅਜੇ ਤੱਕ ਕੋਈ ਯਾਦ ਨਹੀਂ ਹੈ — ਬੋਲੋ ਜਾਂ ਲਿਖੋ ਅਤੇ ਇਹ ਯਾਦ ਰਹੇਗੀ।",
   "memory_forget": "ਭੁੱਲ ਜਾਓ",
   "sv_source": "ਸਰੋਤ",
   "sv_questions": "ਤੁਹਾਡੇ ਲਈ ਸਵਾਲ",
   "q_budget_max": "ਤੁਹਾਡਾ ਵੱਧ ਤੋਂ ਵੱਧ ਬਜਟ ਕਿੰਨਾ ਹੈ?",
   "q_min_experience": "ਵੈਂਡਰ ਦਾ ਘੱਟੋ-ਘੱਟ ਤਜਰਬਾ ਕਿੰਨੇ ਸਾਲ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ?",
   "q_time_window": "ਕਿਹੜੇ ਸਮੇਂ ਫ਼ੋਨ ਕਰਨਾ ਤੁਹਾਡੇ ਲਈ ਠੀਕ ਰਹੇਗਾ?",
   "q_locality": "ਤੁਹਾਡਾ ਇਲਾਕਾ ਕਿਹੜਾ ਹੈ?"
  }
  ```

### i18n/ta.json — modified
- 2026-12-26 21:22 IST · `i18n/ta.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "உங்கள் அன்றாட வாழ்வின் நினைவாற்றல் — பேசுங்கள், ஒழுங்குபடுத்துங்கள், முடிக்கவும்.",
    "save": "சேமி",
    "cancel": "ரத்து செய்",
    "close": "மூடு",
    "delete": "நீக்கு",
    "edit": "திருத்து",
    "add": "சேர்",
    "back": "பின்",
    "loading": "ஏற்றுகிறது…",
    "retry": "மீண்டும் முயற்சி",
    "copy": "நகலெடு",
    "copied": "நகலெடுக்கப்பட்டது",
    "logout": "வெளியேறு",
    "login": "உள்நுழை",
    "language": "மொழி",
    "workspace": "பணியிடம்",
    "name": "பெயர்",
    "amount": "தொகை",
    "date": "தேதி",
    "person": "நபர்",
    "status": "நிலை",
    "title": "தலைப்பு",
    "today": "இன்று",
    "this_week": "இந்த வாரம்",
    "demo_mode": "டெமோ பயன்முறை — Supabase அமைக்கப்படவில்லை, தரவு இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும்.",
    "offline": "இணையம் இல்லை — படிக்கலாம், மீண்டும் ஆன்லைனில் வரும்போது புதியது சேமிக்கப்படும்.",
    "online_again": "மீண்டும் ஆன்லைன் — மீதமிருந்தது சேமிக்கப்பட்டது.",
    "error_generic": "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
    "processing": "செயலாக்கம் நடக்கிறது…",
    "yes": "ஆம்",
    "no": "இல்லை",
    "none": "எதுவுமில்லை",
    "landing_title": "DailySarvam",
    "landing_sub": "பேசுங்கள் அல்லது எழுதுங்கள் — பொறுப்புகள், செலவுகள், பணம் செலுத்துதல் மற்றும் கற்றல் ஒரே இடத்தில்.",
    "cta_login": "தொடங்கு",
    "email_label": "மின்னஞ்சல்",
    "email_placeholder": "name@example.com",
    "send_link": "உள்நுழைவு இணைப்பு / குறியீடு அனுப்பு",
    "link_sent": "மின்னஞ்சலுக்கு குறியீடு அனுப்பப்பட்டது — கீழே எழுதவும்.",
    "otp_label": "மின்னஞ்சலில் வந்த குறியீடு",
    "verify_otp": "சரிபார்த்து தொடரவும்",
    "signed_in_as": "உள்நுழைவு: {email}",
    "demo_note": "Supabase அமைக்காமல் கூட டெமோ பயன்முறையில் செயலி இயங்கும்.",
    "f_do_t": "செய்ய வேண்டியது (DO)",
    "f_do_d": "ஒரு வாக்கியத்திலிருந்து பல பொறுப்புகள் — தேதி மற்றும் நபருடன்.",
    "f_save_t": "செலவு (SAVE)",
    "f_save_d": "தினசரி செலவு, பட்ஜெட், வாங்க வேண்டிய-தர வேண்டிய பணம்.",
    "f_share_t": "பங்கிடு (SHARE)",
    "f_share_d": "குடும்பம், தொழில் அல்லது அமைப்பு — ஒரே பணியிடம், வாராந்திர கணக்கு.",
    "f_learn_t": "கற்று (LEARN)",
    "f_learn_d": "தினமும் 5 நிமிட voice roleplay + கருத்து + மதிப்பெண்.",
    "nav_home": "முகப்பு",
    "nav_money": "பணம்",
    "nav_workspace": "பணியிடம்",
    "nav_learn": "கற்று",
    "nav_more": "மேலும்",
    "nav_main": "முதன்மை வழிசெலுத்தல்",
    "nav_mic": "பேசி சேர்",
    "mic_title": "பேசுங்கள் அல்லது எழுதுங்கள்",
    "mic_hint": "ஒரே வாக்கியத்தில் எல்லாம் சொல்லுங்கள் — செயலி பொறுப்புகளையும் செலவுகளையும் தானே பிரிக்கும்.",
    "mic_record_start": "பதிவு செய்",
    "mic_record_stop": "நிறுத்து",
    "mic_listening": "கேட்கிறது…",
    "mic_processing": "செயலாக்கம் நடக்கிறது…",
    "mic_done": "முடிந்தது",
    "mic_error": "குரல் புரியவில்லை — கீழே எழுதவும்.",
    "mic_type_instead": "எழுதி சொல்லுங்கள்",
    "mic_process": "தொடரவும்",
    "mic_example": "எடுத்துக்காட்டு: நாளை காலை 10 மணிக்கு கூட்டம், Plumber-க்கு போன் செய்ய வேண்டும்.",
    "confirm_title": "சரியா? பிறகு சேமிக்கவும்",
    "confirm_hint": "தவறாகக் கேட்டிருந்தால் இங்கேயே திருத்திக்கொள்ளுங்கள்.",
    "confirm_save_all": "எல்லாம் சரி — சேமி",
    "confirm_add_row": "ஒரு வரி சேர்",
    "confirm_empty": "எதுவும் கிடைக்கவில்லை — மீண்டும் எழுதவும்.",
    "confirm_saved": "சேமிக்கப்பட்டது",
    "confirm_queued": "ஆஃப்லைனில் உள்ளது — ஆன்லைனில் வரும்போது சேமிக்கப்படும்.",
    "home_title": "இன்று",
    "home_tasks": "இன்றைய பொறுப்புகள்",
    "home_spending": "இன்றைய செலவு",
    "home_budget_left": "மீதமுள்ள பட்ஜெட்",
    "home_empty_title": "இன்று எதுவுமில்லை",
    "home_empty_example": "கீழே உள்ள 🎤 அழுத்தி பேசுங்கள் — செயலி தானே ஒழுங்குபடுத்தும்.",
    "home_overdue": "தவணை முடிந்தது",
    "home_upcoming": "வரவிருப்பது",
    "home_weekly": "இந்த வாரச் சுருக்கம்",
    "home_add_text": "எழுதி சேர்",
    "money_title": "பணம்",
    "money_today_total": "இன்றைய மொத்த செலவு",
    "money_month_total": "இந்த மாதச் செலவு",
    "money_budget": "மாதாந்திர பட்ஜெட்",
    "money_set_budget": "பட்ஜெட் அமை",
    "money_budget_used": "{pct}% பயன்படுத்தப்பட்டது",
    "money_over_budget": "பட்ஜெட்டை விட {amt} அதிகம்",
    "money_by_category": "வகைப்படி",
    "money_add_expense": "செலவு சேர்",
    "money_list": "இன்றைய செலவுகள்",
    "money_empty": "இன்று செலவு இல்லை",
    "money_receivable": "வாங்க வேண்டியது (receivable)",
    "money_payable": "தர வேண்டியது (payable)",
    "money_mark_done": "முடிந்தது எனக் குறி",
    "money_mark_verified": "பணம் செலுத்தப்பட்டது — சரிபார்க்கப்பட்டது",
    "money_followup": "நினைவூட்டல் செய்தி உருவாக்கு",
    "money_followup_copied": "செய்தி தயார் — நகலெடுக்கப்பட்டது.",
    "money_new_payment": "புதிய பணம் சேர்",
    "money_counterparty": "யாருடன்",
    "money_invoice": "பில் / விலைப்பட்டியல் எண்",
    "money_due": "தவணை",
    "money_payment_status": "நிலை",
    "money_payment_pending": "நிலுவை",
    "money_payment_paid": "செலுத்தப்பட்டது",
    "money_whatsapp": "WhatsApp-ல் அனுப்பு",
    "money_no_payments": "நிலுவையில் பணம் இல்லை",
    "family_title": "குடும்பம்",
    "business_title": "தொழில்",
    "org_title": "அமைப்பு",
    "ws_members": "உறுப்பினர்கள்",
    "ws_invite_code": "இணைவுக் குறியீடு",
    "ws_invite_hint": "இந்தக் குறியீட்டை மற்றொரு உறுப்பினருக்குக் கொடுங்கள் — அவர் 'மேலும்' பக்கத்திலிருந்து இணையலாம்.",
    "ws_join_code": "குறியீட்டை எழுதவும்",
    "ws_join": "இணை",
    "ws_joined": "இணைந்துவிட்டீர்கள்",
    "ws_assign_to": "யாருக்கு ஒப்படைப்பது",
    "ws_unassigned": "யாருக்கும் இல்லை",
    "ws_weekly": "வாராந்திர கணக்கு",
    "ws_weekly_done": "முடிந்தவை",
    "ws_weekly_pending": "நிலுவை",
    "ws_tasks": "பொறுப்புகள்",
    "ws_empty": "இன்னும் எதுவுமில்லை — 🎤 அழுத்தி முதல் பொறுப்பைச் சேர்க்கவும்.",
    "ws_add_task": "புதிய வேலை சேர்",
    "ws_create": "புதிய பணியிடம் உருவாக்கு",
    "ws_name": "பணியிடத்தின் பெயர்",
    "ws_kind": "வகை",
    "ws_kind_personal": "தனிப்பட்ட",
    "ws_kind_family": "குடும்பம்",
    "ws_kind_business": "தொழில்",
    "ws_kind_organisation": "அமைப்பு",
    "org_week_title": "இந்த வார அறிக்கை",
    "org_per_member": "உறுப்பினர் வாரியாக",
    "learn_title": "கற்று — 5 நிமிட roleplay",
    "learn_today": "இன்றைய பயிற்சி",
    "learn_start": "தொடங்கு",
    "learn_record": "உங்கள் பதிலைப் பேசுங்கள்",
    "learn_answer": "உங்கள் பதில்",
    "learn_get_feedback": "கருத்து பெறு",
    "learn_feedback": "கருத்து",
    "learn_score": "மதிப்பெண்",
    "learn_progress": "உங்கள் முன்னேற்றம்",
    "learn_sessions": "முடித்த பயிற்சிகள்",
    "learn_avg": "சராசரி மதிப்பெண்",
    "learn_empty": "இன்னும் பயிற்சி இல்லை — மேலே இருந்து தொடங்கவும்.",
    "learn_tips": "நல்ல பதில் அளிக்கும் குறிப்புகள்",
    "learn_speak_prompt": "கேள்வியைக் கேளுங்கள்",
    "more_title": "மேலும்",
    "more_language": "மொழி",
    "more_workspace": "பணியிடம்",
    "more_install_title": "செயலியை நிறுவு",
    "more_install_text": "உலாவி மெனுவில் 'Add to Home screen' தேர்வு செய்யவும் — பிறகு ஆஃப்லைனிலும் இயங்கும்.",
    "more_about": "செயலி பற்றி",
    "more_about_text": "DailySarvam ஒரு free, open-source (AGPL-3.0), voice-first செயலி. மொழிகள்: குஜராத்தி, இந்தி, English. AI: Sarvam.",
    "more_account": "கணக்கு",
    "status_pending": "நிலுவை",
    "status_confirmed": "உறுதி",
    "status_done": "முடிந்தது",
    "status_verified": "சரிபார்க்கப்பட்டது",
    "kind_task": "வேலை",
    "kind_expense": "செலவு",
    "kind_payment": "பணம் செலுத்துதல்",
    "kind_practice": "பயிற்சி",
    "cat_food": "உணவு",
    "cat_groceries": "மளிகை",
    "cat_fuel": "எரிபொருள்",
    "cat_transport": "வாகனம்",
    "cat_medicine": "மருந்து",
    "cat_utilities": "மின்சாரம்-தண்ணீர்",
    "cat_bill": "பில்",
    "cat_other": "மற்றவை",
    "unit_days": "நாட்கள்",
    "kind": "வகை",
    "category": "வகை",
    "nav_service": "சேவை",
    "sv_title": "சேவை / விற்பனையாளர் அழைப்பு",
    "sv_demo_note": "டெமோ: உண்மையான அழைப்பு செல்லாது — அழைப்பு உருவகப்படுத்தப்படும்.",
    "sv_new_request": "புதிய கோரிக்கை",
    "sv_service_type": "சேவை வகை",
    "sv_service_plumbing": "பிளம்பிங்",
    "sv_service_electrical": "மின்சாரம்",
    "sv_service_ac": "ஏசி",
    "sv_service_tv": "டிவி / கேபிள்",
    "sv_service_supplier": "விநியோகஸ்தர்",
    "sv_service_other": "மற்றவை",
    "sv_budget_max": "பட்ஜெட் வரம்பு (₹)",
    "sv_budget_target": "இலக்குத் தொகை (₹)",
    "sv_min_exp": "குறைந்தபட்ச அனுபவம் (ஆண்டு)",
    "sv_radius": "ஆரம் (கிமீ)",
    "sv_max_attempts": "அதிகபட்ச அழைப்பு",
    "sv_locality": "பகுதி",
    "sv_description": "விவரம்",
    "sv_requests": "என் கோரிக்கைகள்",
    "sv_no_requests": "இன்னும் கோரிக்கை இல்லை",
    "sv_find_candidates": "விற்பனையாளரைத் தேடு",
    "sv_candidates": "விற்பனையாளர் பட்டியல்",
    "sv_score": "மதிப்பெண்",
    "sv_gate_pass": "தகுதி",
    "sv_gate_fail": "வெளியே",
    "sv_start_call": "அடுத்த அழைப்பு செய்",
    "sv_call_active": "ஒரு அழைப்பு நடக்கிறது — முடிந்த பிறகே அடுத்தது",
    "sv_quote": "விலை",
    "sv_visit_fee": "வருகைக் கட்டணம்",
    "sv_labour": "கூலி",
    "sv_materials": "பொருட்கள்",
    "sv_travel": "பயணம்",
    "sv_tax": "வரி",
    "sv_total": "மொத்தம்",
    "sv_availability": "கிடைக்கும் நேரம்",
    "sv_warranty": "உத்தரவாதம்",
    "sv_book": "முன்பதிவு செய்",
    "sv_release_address": "முகவரியை வெளியிடு",
    "sv_address": "முகவரி",
    "sv_address_note": "முகவரி சேவையகத்தில் சேமிக்கப்படாது; நீங்கள் வெளியிடும்போது மட்டுமே விற்பனையாளருக்குத் தெரியும்.",
    "sv_booked": "முன்பதிவு முடிந்தது",
    "sv_timeline": "காலவரிசை",
    "sv_attempts": "அழைப்பு முயற்சிகள்",
    "sv_exhausted": "அனைத்து விற்பனையாளர்களும் முடிந்தனர் — பொருத்தம் இல்லை",
    "sv_via_python": "பொருத்தம்: Python",
    "sv_via_js": "பொருத்தம்: JS (fallback)",
    "sv_need_candidates": "முதலில் விற்பனையாளரைத் தேடு",
    "sv_partial": "பகுதி பொருத்தம்",
    "sv_wait": "சிறிது காத்திருங்கள்…"
  }
  ```
  after:
  ```
   "app_tagline": "உங்கள் அன்றாட வாழ்வின் நினைவாற்றல் — பேசுங்கள், ஒழுங்குபடுத்துங்கள், முடிக்கவும்.",
   "save": "சேமி",
   "cancel": "ரத்து செய்",
   "close": "மூடு",
   "delete": "நீக்கு",
   "edit": "திருத்து",
   "add": "சேர்",
   "back": "பின்",
   "loading": "ஏற்றுகிறது…",
   "retry": "மீண்டும் முயற்சி",
   "copy": "நகலெடு",
   "copied": "நகலெடுக்கப்பட்டது",
   "logout": "வெளியேறு",
   "login": "உள்நுழை",
   "language": "மொழி",
   "workspace": "பணியிடம்",
   "name": "பெயர்",
   "amount": "தொகை",
   "date": "தேதி",
   "person": "நபர்",
   "status": "நிலை",
   "title": "தலைப்பு",
   "today": "இன்று",
   "this_week": "இந்த வாரம்",
   "demo_mode": "டெமோ பயன்முறை — Supabase அமைக்கப்படவில்லை, தரவு இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும்.",
   "offline": "இணையம் இல்லை — படிக்கலாம், மீண்டும் ஆன்லைனில் வரும்போது புதியது சேமிக்கப்படும்.",
   "online_again": "மீண்டும் ஆன்லைன் — மீதமிருந்தது சேமிக்கப்பட்டது.",
   "error_generic": "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
   "processing": "செயலாக்கம் நடக்கிறது…",
   "yes": "ஆம்",
   "no": "இல்லை",
   "none": "எதுவுமில்லை",
   "landing_title": "DailySarvam",
   "landing_sub": "பேசுங்கள் அல்லது எழுதுங்கள் — பொறுப்புகள், செலவுகள், பணம் செலுத்துதல் மற்றும் கற்றல் ஒரே இடத்தில்.",
   "cta_login": "தொடங்கு",
   "email_label": "மின்னஞ்சல்",
   "email_placeholder": "name@example.com",
   "send_link": "உள்நுழைவு இணைப்பு / குறியீடு அனுப்பு",
   "link_sent": "மின்னஞ்சலுக்கு குறியீடு அனுப்பப்பட்டது — கீழே எழுதவும்.",
   "otp_label": "மின்னஞ்சலில் வந்த குறியீடு",
   "verify_otp": "சரிபார்த்து தொடரவும்",
   "signed_in_as": "உள்நுழைவு: {email}",
   "demo_note": "Supabase அமைக்காமல் கூட டெமோ பயன்முறையில் செயலி இயங்கும்.",
   "f_do_t": "செய்ய வேண்டியது (DO)",
   "f_do_d": "ஒரு வாக்கியத்திலிருந்து பல பொறுப்புகள் — தேதி மற்றும் நபருடன்.",
   "f_save_t": "செலவு (SAVE)",
   "f_save_d": "தினசரி செலவு, பட்ஜெட், வாங்க வேண்டிய-தர வேண்டிய பணம்.",
   "f_share_t": "பங்கிடு (SHARE)",
   "f_share_d": "குடும்பம், தொழில் அல்லது அமைப்பு — ஒரே பணியிடம், வாராந்திர கணக்கு.",
   "f_learn_t": "கற்று (LEARN)",
   "f_learn_d": "தினமும் 5 நிமிட voice roleplay + கருத்து + மதிப்பெண்.",
   "nav_home": "முகப்பு",
   "nav_money": "பணம்",
   "nav_workspace": "பணியிடம்",
   "nav_learn": "கற்று",
   "nav_more": "மேலும்",
   "nav_main": "முதன்மை வழிசெலுத்தல்",
   "nav_mic": "பேசி சேர்",
   "mic_title": "பேசுங்கள் அல்லது எழுதுங்கள்",
   "mic_hint": "ஒரே வாக்கியத்தில் எல்லாம் சொல்லுங்கள் — செயலி பொறுப்புகளையும் செலவுகளையும் தானே பிரிக்கும்.",
   "mic_record_start": "பதிவு செய்",
   "mic_record_stop": "நிறுத்து",
   "mic_listening": "கேட்கிறது…",
   "mic_processing": "செயலாக்கம் நடக்கிறது…",
   "mic_done": "முடிந்தது",
   "mic_error": "குரல் புரியவில்லை — கீழே எழுதவும்.",
   "mic_type_instead": "எழுதி சொல்லுங்கள்",
   "mic_process": "தொடரவும்",
   "mic_example": "எடுத்துக்காட்டு: நாளை காலை 10 மணிக்கு கூட்டம், Plumber-க்கு போன் செய்ய வேண்டும்.",
   "confirm_title": "சரியா? பிறகு சேமிக்கவும்",
   "confirm_hint": "தவறாகக் கேட்டிருந்தால் இங்கேயே திருத்திக்கொள்ளுங்கள்.",
   "confirm_save_all": "எல்லாம் சரி — சேமி",
   "confirm_add_row": "ஒரு வரி சேர்",
   "confirm_empty": "எதுவும் கிடைக்கவில்லை — மீண்டும் எழுதவும்.",
   "confirm_saved": "சேமிக்கப்பட்டது",
   "confirm_queued": "ஆஃப்லைனில் உள்ளது — ஆன்லைனில் வரும்போது சேமிக்கப்படும்.",
   "home_title": "இன்று",
   "home_tasks": "இன்றைய பொறுப்புகள்",
   "home_spending": "இன்றைய செலவு",
   "home_budget_left": "மீதமுள்ள பட்ஜெட்",
   "home_empty_title": "இன்று எதுவுமில்லை",
   "home_empty_example": "கீழே உள்ள 🎤 அழுத்தி பேசுங்கள் — செயலி தானே ஒழுங்குபடுத்தும்.",
   "home_overdue": "தவணை முடிந்தது",
   "home_upcoming": "வரவிருப்பது",
   "home_weekly": "இந்த வாரச் சுருக்கம்",
   "home_add_text": "எழுதி சேர்",
   "money_title": "பணம்",
   "money_today_total": "இன்றைய மொத்த செலவு",
   "money_month_total": "இந்த மாதச் செலவு",
   "money_budget": "மாதாந்திர பட்ஜெட்",
   "money_set_budget": "பட்ஜெட் அமை",
   "money_budget_used": "{pct}% பயன்படுத்தப்பட்டது",
   "money_over_budget": "பட்ஜெட்டை விட {amt} அதிகம்",
   "money_by_category": "வகைப்படி",
   "money_add_expense": "செலவு சேர்",
   "money_list": "இன்றைய செலவுகள்",
   "money_empty": "இன்று செலவு இல்லை",
   "money_receivable": "வாங்க வேண்டியது (receivable)",
   "money_payable": "தர வேண்டியது (payable)",
   "money_mark_done": "முடிந்தது எனக் குறி",
   "money_mark_verified": "பணம் செலுத்தப்பட்டது — சரிபார்க்கப்பட்டது",
   "money_followup": "நினைவூட்டல் செய்தி உருவாக்கு",
   "money_followup_copied": "செய்தி தயார் — நகலெடுக்கப்பட்டது.",
   "money_new_payment": "புதிய பணம் சேர்",
   "money_counterparty": "யாருடன்",
   "money_invoice": "பில் / விலைப்பட்டியல் எண்",
   "money_due": "தவணை",
   "money_payment_status": "நிலை",
   "money_payment_pending": "நிலுவை",
   "money_payment_paid": "செலுத்தப்பட்டது",
   "money_whatsapp": "WhatsApp-ல் அனுப்பு",
   "money_no_payments": "நிலுவையில் பணம் இல்லை",
   "family_title": "குடும்பம்",
   "business_title": "தொழில்",
   "org_title": "அமைப்பு",
   "ws_members": "உறுப்பினர்கள்",
   "ws_invite_code": "இணைவுக் குறியீடு",
   "ws_invite_hint": "இந்தக் குறியீட்டை மற்றொரு உறுப்பினருக்குக் கொடுங்கள் — அவர் 'மேலும்' பக்கத்திலிருந்து இணையலாம்.",
   "ws_join_code": "குறியீட்டை எழுதவும்",
   "ws_join": "இணை",
   "ws_joined": "இணைந்துவிட்டீர்கள்",
   "ws_assign_to": "யாருக்கு ஒப்படைப்பது",
   "ws_unassigned": "யாருக்கும் இல்லை",
   "ws_weekly": "வாராந்திர கணக்கு",
   "ws_weekly_done": "முடிந்தவை",
   "ws_weekly_pending": "நிலுவை",
   "ws_tasks": "பொறுப்புகள்",
   "ws_empty": "இன்னும் எதுவுமில்லை — 🎤 அழுத்தி முதல் பொறுப்பைச் சேர்க்கவும்.",
   "ws_add_task": "புதிய வேலை சேர்",
   "ws_create": "புதிய பணியிடம் உருவாக்கு",
   "ws_name": "பணியிடத்தின் பெயர்",
   "ws_kind": "வகை",
   "ws_kind_personal": "தனிப்பட்ட",
   "ws_kind_family": "குடும்பம்",
   "ws_kind_business": "தொழில்",
   "ws_kind_organisation": "அமைப்பு",
   "org_week_title": "இந்த வார அறிக்கை",
   "org_per_member": "உறுப்பினர் வாரியாக",
   "learn_title": "கற்று — 5 நிமிட roleplay",
   "learn_today": "இன்றைய பயிற்சி",
   "learn_start": "தொடங்கு",
   "learn_record": "உங்கள் பதிலைப் பேசுங்கள்",
   "learn_answer": "உங்கள் பதில்",
   "learn_get_feedback": "கருத்து பெறு",
   "learn_feedback": "கருத்து",
   "learn_score": "மதிப்பெண்",
   "learn_progress": "உங்கள் முன்னேற்றம்",
   "learn_sessions": "முடித்த பயிற்சிகள்",
   "learn_avg": "சராசரி மதிப்பெண்",
   "learn_empty": "இன்னும் பயிற்சி இல்லை — மேலே இருந்து தொடங்கவும்.",
   "learn_tips": "நல்ல பதில் அளிக்கும் குறிப்புகள்",
   "learn_speak_prompt": "கேள்வியைக் கேளுங்கள்",
   "more_title": "மேலும்",
   "more_language": "மொழி",
   "more_workspace": "பணியிடம்",
   "more_install_title": "செயலியை நிறுவு",
   "more_install_text": "உலாவி மெனுவில் 'Add to Home screen' தேர்வு செய்யவும் — பிறகு ஆஃப்லைனிலும் இயங்கும்.",
   "more_about": "செயலி பற்றி",
   "more_about_text": "DailySarvam ஒரு free, open-source (AGPL-3.0), voice-first செயலி. மொழிகள்: குஜராத்தி, இந்தி, English. AI: Sarvam.",
   "more_account": "கணக்கு",
   "status_pending": "நிலுவை",
   "status_confirmed": "உறுதி",
   "status_done": "முடிந்தது",
   "status_verified": "சரிபார்க்கப்பட்டது",
   "kind_task": "வேலை",
   "kind_expense": "செலவு",
   "kind_payment": "பணம் செலுத்துதல்",
   "kind_practice": "பயிற்சி",
   "cat_food": "உணவு",
   "cat_groceries": "மளிகை",
   "cat_fuel": "எரிபொருள்",
   "cat_transport": "வாகனம்",
   "cat_medicine": "மருந்து",
   "cat_utilities": "மின்சாரம்-தண்ணீர்",
   "cat_bill": "பில்",
   "cat_other": "மற்றவை",
   "unit_days": "நாட்கள்",
   "kind": "வகை",
   "category": "வகை",
   "nav_service": "சேவை",
   "sv_title": "சேவை / விற்பனையாளர் அழைப்பு",
   "sv_demo_note": "டெமோ: உண்மையான அழைப்பு செல்லாது — அழைப்பு உருவகப்படுத்தப்படும்.",
   "sv_new_request": "புதிய கோரிக்கை",
   "sv_service_type": "சேவை வகை",
   "sv_service_plumbing": "பிளம்பிங்",
   "sv_service_electrical": "மின்சாரம்",
   "sv_service_ac": "ஏசி",
   "sv_service_tv": "டிவி / கேபிள்",
   "sv_service_supplier": "விநியோகஸ்தர்",
   "sv_service_other": "மற்றவை",
   "sv_budget_max": "பட்ஜெட் வரம்பு (₹)",
   "sv_budget_target": "இலக்குத் தொகை (₹)",
   "sv_min_exp": "குறைந்தபட்ச அனுபவம் (ஆண்டு)",
   "sv_radius": "ஆரம் (கிமீ)",
   "sv_max_attempts": "அதிகபட்ச அழைப்பு",
   "sv_locality": "பகுதி",
   "sv_description": "விவரம்",
   "sv_requests": "என் கோரிக்கைகள்",
   "sv_no_requests": "இன்னும் கோரிக்கை இல்லை",
   "sv_find_candidates": "விற்பனையாளரைத் தேடு",
   "sv_candidates": "விற்பனையாளர் பட்டியல்",
   "sv_score": "மதிப்பெண்",
   "sv_gate_pass": "தகுதி",
   "sv_gate_fail": "வெளியே",
   "sv_start_call": "அடுத்த அழைப்பு செய்",
   "sv_call_active": "ஒரு அழைப்பு நடக்கிறது — முடிந்த பிறகே அடுத்தது",
   "sv_quote": "விலை",
   "sv_visit_fee": "வருகைக் கட்டணம்",
   "sv_labour": "கூலி",
   "sv_materials": "பொருட்கள்",
   "sv_travel": "பயணம்",
   "sv_tax": "வரி",
   "sv_total": "மொத்தம்",
   "sv_availability": "கிடைக்கும் நேரம்",
   "sv_warranty": "உத்தரவாதம்",
   "sv_book": "முன்பதிவு செய்",
   "sv_release_address": "முகவரியை வெளியிடு",
   "sv_address": "முகவரி",
   "sv_address_note": "முகவரி சேவையகத்தில் சேமிக்கப்படாது; நீங்கள் வெளியிடும்போது மட்டுமே விற்பனையாளருக்குத் தெரியும்.",
   "sv_booked": "முன்பதிவு முடிந்தது",
   "sv_timeline": "காலவரிசை",
   "sv_attempts": "அழைப்பு முயற்சிகள்",
   "sv_exhausted": "அனைத்து விற்பனையாளர்களும் முடிந்தனர் — பொருத்தம் இல்லை",
   "sv_via_python": "பொருத்தம்: Python",
   "sv_via_js": "பொருத்தம்: JS (fallback)",
   "sv_need_candidates": "முதலில் விற்பனையாளரைத் தேடு",
   "sv_partial": "பகுதி பொருத்தம்",
   "sv_wait": "சிறிது காத்திருங்கள்…",
   "rem_due": "நினைவூட்டல்",
   "rem_done": "முடிந்தது",
   "rem_snooze": "பிறகு (30 நிமிடங்கள்)",
   "rem_snoozed": "30 நிமிடங்களுக்குப் பிறகு நினைவூட்டும்",
   "memory_title": "நினைவாற்றல் (மெமரி)",
   "memory_empty": "இன்னும் எந்த நினைவுகளும் இல்லை — பேசி அல்லது டைப் செய்து சேமித்து வையுங்கள், அது நினைவில் இருக்கும்.",
   "memory_forget": "மறந்துவிடு",
   "sv_source": "ஆதாரம்",
   "sv_questions": "உங்களுக்கான கேள்விகள்",
   "q_budget_max": "உங்களின் அதிகபட்ச பட்ஜெட் வரம்பு என்ன?",
   "q_min_experience": "விற்பனையாளரின் குறைந்தபட்ச அனுபவம் எத்தனை ஆண்டுகள் இருக்க வேண்டும்?",
   "q_time_window": "எந்த நேரத்தில் அழைப்பது உங்களுக்கு வசதியாக இருக்கும்?",
   "q_locality": "நீங்கள் எந்தப் பகுதியிலிருந்து அழைக்கிறீர்கள்?"
  }
  ```

### i18n/te.json — modified
- 2026-12-26 21:22 IST · `i18n/te.json` · line 2 (before) → line 2 (after)

  before:
  ```
    "app_tagline": "మీ రోజువారీ జీవితానికి జ్ఞాపకశక్తి — మాట్లాడండి, సర్దుబాటు చేయండి, పూర్తి చేయండి.",
    "save": "సేవ్ చేయండి",
    "cancel": "రద్దు చేయండి",
    "close": "మూసివేయండి",
    "delete": "తొలగించండి",
    "edit": "సవరించండి",
    "add": "జోడించండి",
    "back": "వెనుకకు",
    "loading": "లోడ్ అవుతోంది…",
    "retry": "మళ్లీ ప్రయత్నించండి",
    "copy": "కాపీ చేయండి",
    "copied": "కాపీ అయింది",
    "logout": "లాగ్ అవుట్",
    "login": "లాగిన్",
    "language": "భాష",
    "workspace": "వర్క్‌స్పేస్",
    "name": "పేరు",
    "amount": "మొత్తం",
    "date": "తేదీ",
    "person": "వ్యక్తి",
    "status": "స్థితి",
    "title": "శీర్షిక",
    "today": "ఈరోజు",
    "this_week": "ఈ వారం",
    "demo_mode": "డెమో మోడ్ — Supabase సెట్ చేయలేదు, డేటా ఈ పరికరంలో మాత్రమే సేవ్ అవుతుంది.",
    "offline": "ఇంటర్నెట్ లేదు — చదవవచ్చు, మళ్లీ ఆన్‌లైన్ అయ్యాక కొత్తవి సేవ్ అవుతాయి.",
    "online_again": "మళ్లీ ఆన్‌లైన్ — మిగిలినవి సేవ్ అయ్యాయి.",
    "error_generic": "ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.",
    "processing": "ప్రాసెస్ అవుతోంది…",
    "yes": "అవును",
    "no": "కాదు",
    "none": "ఏమీ లేదు",
    "landing_title": "DailySarvam",
    "landing_sub": "మాట్లాడండి లేదా రాయండి — బాధ్యతలు, ఖర్చులు, పేమెంట్‌లు మరియు నేర్చుకోవడం ఒకే చోట.",
    "cta_login": "ప్రారంభించండి",
    "email_label": "ఇమెయిల్",
    "email_placeholder": "name@example.com",
    "send_link": "లాగిన్ లింక్ / కోడ్ పంపండి",
    "link_sent": "ఇమెయిల్‌కు కోడ్ పంపాము — కింద రాయండి.",
    "otp_label": "ఇమెయిల్‌కు వచ్చిన కోడ్",
    "verify_otp": "ధృవీకరించి కొనసాగండి",
    "signed_in_as": "లాగిన్: {email}",
    "demo_note": "Supabase కాన్ఫిగర్ చేయకుండా కూడా డెమో మోడ్‌లో యాప్ పనిచేస్తుంది.",
    "f_do_t": "చేయాల్సినవి (DO)",
    "f_do_d": "ఒక వాక్యం నుండి చాలా బాధ్యతలు — తేదీ మరియు వ్యక్తితో సహా.",
    "f_save_t": "ఖర్చు (SAVE)",
    "f_save_d": "రోజువారీ ఖర్చులు, బడ్జెట్, తీసుకోవాల్సిన-ఇవ్వాల్సిన పేమెంట్‌లు.",
    "f_share_t": "పంచుకోండి (SHARE)",
    "f_share_d": "కుటుంబం, వ్యాపారం లేదా సంస్థ — ఒకే వర్క్‌స్పేస్, వారపు లెక్క.",
    "f_learn_t": "నేర్చుకోండి (LEARN)",
    "f_learn_d": "రోజుకు 5 నిమిషాల voice roleplay + ఫీడ్‌బ్యాక్ + స్కోరు.",
    "nav_home": "హోమ్",
    "nav_money": "డబ్బు",
    "nav_workspace": "వర్క్‌స్పేస్",
    "nav_learn": "నేర్చుకోండి",
    "nav_more": "మరిన్ని",
    "nav_main": "ప్రధాన నావిగేషన్",
    "nav_mic": "మాట్లాడి జోడించండి",
    "mic_title": "మాట్లాడండి లేదా రాయండి",
    "mic_hint": "ఒక వాక్యంలో అన్నీ చెప్పండి — యాప్ బాధ్యతలు, ఖర్చులను వేరుగా చేస్తుంది.",
    "mic_record_start": "రికార్డ్ చేయండి",
    "mic_record_stop": "ఆపండి",
    "mic_listening": "వింటోంది…",
    "mic_processing": "ప్రాసెస్ అవుతోంది…",
    "mic_done": "పూర్తయింది",
    "mic_error": "శబ్దం అర్థం కాలేదు — కింద రాయండి.",
    "mic_type_instead": "టైప్ చేసి చెప్పండి",
    "mic_process": "కొనసాగండి",
    "mic_example": "ఉదాహరణ: రేపు ఉదయం 10 గంటలకు మీటింగ్ ఉంది, Plumber కి ఫోన్ చేయాలి.",
    "confirm_title": "సరిగ్గా ఉందా? తర్వాత సేవ్ చేయండి",
    "confirm_hint": "తప్పుగా విన్నట్లయితే ఇక్కడే సరిచేసుకోండి.",
    "confirm_save_all": "అన్నీ సరిగ్గా ఉన్నాయి — సేవ్ చేయండి",
    "confirm_add_row": "ఒక లైన్ జోడించండి",
    "confirm_empty": "ఏమీ కనబడలేదు — మళ్లీ రాయండి.",
    "confirm_saved": "సేవ్ అయింది",
    "confirm_queued": "ఆఫ్‌లైన్‌లో ఉంది — ఆన్‌లైన్ అయ్యాక సేవ్ అవుతుంది.",
    "home_title": "ఈరోజు",
    "home_tasks": "ఈరోజు బాధ్యతలు",
    "home_spending": "ఈరోజు ఖర్చు",
    "home_budget_left": "మిగిలిన బడ్జెట్",
    "home_empty_title": "ఈరోజు ఏమీ లేదు",
    "home_empty_example": "కింద 🎤 నొక్కి మాట్లాడండి — యాప్ తనే సర్దుబాటు చేస్తుంది.",
    "home_overdue": "గడువు దాటింది",
    "home_upcoming": "రాబోయేవి",
    "home_weekly": "ఈ వారం సారాంశం",
    "home_add_text": "టైప్ చేసి జోడించండి",
    "money_title": "డబ్బు",
    "money_today_total": "ఈరోజు మొత్తం ఖర్చు",
    "money_month_total": "ఈ నెల ఖర్చు",
    "money_budget": "నెలవారీ బడ్జెట్",
    "money_set_budget": "బడ్జెట్ సెట్ చేయండి",
    "money_budget_used": "{pct}% వాడుకున్నారు",
    "money_over_budget": "బడ్జెట్ కంటే {amt} ఎక్కువ",
    "money_by_category": "వర్గం ప్రకారం",
    "money_add_expense": "ఖర్చు జోడించండి",
    "money_list": "ఈరోజు ఖర్చులు",
    "money_empty": "ఈరోజు ఖర్చులు లేవు",
    "money_receivable": "తీసుకోవాల్సినవి (receivable)",
    "money_payable": "ఇవ్వాల్సినవి (payable)",
    "money_mark_done": "పూర్తి చేశాను",
    "money_mark_verified": "చెల్లింపు అయింది — ధృవీకరించాను",
    "money_followup": "రిమైండర్ సందేశం తయారు చేయండి",
    "money_followup_copied": "సందేశం సిద్ధం — కాపీ అయింది.",
    "money_new_payment": "కొత్త పేమెంట్ జోడించండి",
    "money_counterparty": "ఎవరితో",
    "money_invoice": "బిల్లు / ఇన్‌వాయిస్ నంబర్",
    "money_due": "గడువు",
    "money_payment_status": "స్థితి",
    "money_payment_pending": "పెండింగ్",
    "money_payment_paid": "చెల్లించారు",
    "money_whatsapp": "WhatsApp లో పంపండి",
    "money_no_payments": "పెండింగ్ పేమెంట్‌లు లేవు",
    "family_title": "కుటుంబం",
    "business_title": "వ్యాపారం",
    "org_title": "సంస్థ",
    "ws_members": "సభ్యులు",
    "ws_invite_code": "చేరడానికి కోడ్",
    "ws_invite_hint": "ఈ కోడ్ ఇతర సభ్యులకు ఇవ్వండి — వారు 'మరిన్ని' పేజీ నుండి చేరవచ్చు.",
    "ws_join_code": "కోడ్ రాయండి",
    "ws_join": "చేరండి",
    "ws_joined": "చేరారు",
    "ws_assign_to": "ఎవరికి అప్పగించాలి",
    "ws_unassigned": "ఎవరికీ కాదు",
    "ws_weekly": "వారపు లెక్క",
    "ws_weekly_done": "పూర్తయ్యాయి",
    "ws_weekly_pending": "పెండింగ్",
    "ws_tasks": "బాధ్యతలు",
    "ws_empty": "ఇంకా ఏమీ లేదు — 🎤 నొక్కి మొదటి బాధ్యత జోడించండి.",
    "ws_add_task": "కొత్త పని జోడించండి",
    "ws_create": "కొత్త వర్క్‌స్పేస్ సృష్టించండి",
    "ws_name": "వర్క్‌స్పేస్ పేరు",
    "ws_kind": "రకం",
    "ws_kind_personal": "వ్యక్తిగత",
    "ws_kind_family": "కుటుంబం",
    "ws_kind_business": "వ్యాపారం",
    "ws_kind_organisation": "సంస్థ",
    "org_week_title": "ఈ వారం నివేదిక",
    "org_per_member": "సభ్యుల వారీగా",
    "learn_title": "నేర్చుకోండి — 5 నిమిషాల roleplay",
    "learn_today": "ఈరోజు అభ్యాసం",
    "learn_start": "ప్రారంభించండి",
    "learn_record": "మీ సమాధానం చెప్పండి",
    "learn_answer": "మీ సమాధానం",
    "learn_get_feedback": "ఫీడ్‌బ్యాక్ పొందండి",
    "learn_feedback": "ఫీడ్‌బ్యాక్",
    "learn_score": "స్కోరు",
    "learn_progress": "మీ పురోగతి",
    "learn_sessions": "పూర్తి చేసిన అభ్యాసాలు",
    "learn_avg": "సగటు స్కోరు",
    "learn_empty": "ఇంకా అభ్యాసం లేదు — పైన నుండి ప్రారంభించండి.",
    "learn_tips": "మంచి సమాధానం ఇవ్వడానికి చిట్కాలు",
    "learn_speak_prompt": "ప్రశ్న వినండి",
    "more_title": "మరిన్ని",
    "more_language": "భాష",
    "more_workspace": "వర్క్‌స్పేస్",
    "more_install_title": "యాప్ ఇన్‌స్టాల్ చేయండి",
    "more_install_text": "బ్రౌజర్ మెనూలో 'Add to Home screen' ఎంచుకోండి — తర్వాత ఆఫ్‌లైన్‌లోనూ పనిచేస్తుంది.",
    "more_about": "యాప్ గురించి",
    "more_about_text": "DailySarvam ఒక free, open-source (AGPL-3.0), voice-first యాప్. భాషలు: గుజరాతీ, హిందీ, English. AI: Sarvam.",
    "more_account": "ఖాతా",
    "status_pending": "పెండింగ్",
    "status_confirmed": "నిర్ధారించబడింది",
    "status_done": "పూర్తి",
    "status_verified": "ధృవీకరించబడింది",
    "kind_task": "పని",
    "kind_expense": "ఖర్చు",
    "kind_payment": "పేమెంట్",
    "kind_practice": "అభ్యాసం",
    "cat_food": "ఆహారం",
    "cat_groceries": "కిరాణా",
    "cat_fuel": "ఇంధనం",
    "cat_transport": "వాహనం",
    "cat_medicine": "మందులు",
    "cat_utilities": "కరెంట్-నీళ్లు",
    "cat_bill": "బిల్లు",
    "cat_other": "ఇతర",
    "unit_days": "రోజులు",
    "kind": "రకం",
    "category": "వర్గం",
    "nav_service": "సేవ",
    "sv_title": "సేవ / వెండర్ కాల్",
    "sv_demo_note": "డెమో: నిజమైన కాల్ జరగదు — కాల్ సిమ్యులేట్ అవుతుంది.",
    "sv_new_request": "కొత్త అభ్యర్థన",
    "sv_service_type": "సేవ రకం",
    "sv_service_plumbing": "ప్లంబింగ్",
    "sv_service_electrical": "ఎలక్ట్రికల్",
    "sv_service_ac": "ఏసీ",
    "sv_service_tv": "TV / కేబుల్",
    "sv_service_supplier": "సప్లయర్",
    "sv_service_other": "ఇతర",
    "sv_budget_max": "బడ్జెట్ పరిమితి (₹)",
    "sv_budget_target": "లక్ష్య మొత్తం (₹)",
    "sv_min_exp": "కనీస అనుభవం (సంవత్సరాలు)",
    "sv_radius": "వ్యాసార్థం (కిమీ)",
    "sv_max_attempts": "గరిష్ఠ కాల్స్",
    "sv_locality": "ప్రాంతం",
    "sv_description": "వివరణ",
    "sv_requests": "నా అభ్యర్థనలు",
    "sv_no_requests": "ఇంకా అభ్యర్థనలు లేవు",
    "sv_find_candidates": "వెండర్ వెతకండి",
    "sv_candidates": "వెండర్ జాబితా",
    "sv_score": "స్కోరు",
    "sv_gate_pass": "పాస్",
    "sv_gate_fail": "బయట",
    "sv_start_call": "తదుపరి కాల్ చేయండి",
    "sv_call_active": "ఒక కాల్ నడుస్తోంది — పూర్తయ్యాకే తదుపరిది",
    "sv_quote": "ధర",
    "sv_visit_fee": "విజిట్ ఫీ",
    "sv_labour": "కూలీ",
    "sv_materials": "మెటీరియల్",
    "sv_travel": "ప్రయాణం",
    "sv_tax": "పన్ను",
    "sv_total": "మొత్తం",
    "sv_availability": "అందుబాటు",
    "sv_warranty": "వారంటీ",
    "sv_book": "బుక్ చేయండి",
    "sv_release_address": "చిరునామా బహిర్గతం చేయండి",
    "sv_address": "చిరునామా",
    "sv_address_note": "చిరునామా సర్వర్‌లో నిల్వ ఉండదు; బహిర్గతం చేసినప్పుడే వెండర్‌కు కనిపిస్తుంది.",
    "sv_booked": "బుకింగ్ అయింది",
    "sv_timeline": "టైమ్‌లైన్",
    "sv_attempts": "కాల్ ప్రయత్నాలు",
    "sv_exhausted": "అందరు వెండర్లు అయిపోయారు — మ్యాచ్ లేదు",
    "sv_via_python": "మ్యాచింగ్: Python",
    "sv_via_js": "మ్యాచింగ్: JS (fallback)",
    "sv_need_candidates": "ముందుగా వెండర్ వెతకండి",
    "sv_partial": "అసంపూర్ణ మ్యాచ్",
    "sv_wait": "కొంచెం ఆగండి…"
  }
  ```
  after:
  ```
   "app_tagline": "మీ రోజువారీ జీవితానికి జ్ఞాపకశక్తి — మాట్లాడండి, సర్దుబాటు చేయండి, పూర్తి చేయండి.",
   "save": "సేవ్ చేయండి",
   "cancel": "రద్దు చేయండి",
   "close": "మూసివేయండి",
   "delete": "తొలగించండి",
   "edit": "సవరించండి",
   "add": "జోడించండి",
   "back": "వెనుకకు",
   "loading": "లోడ్ అవుతోంది…",
   "retry": "మళ్లీ ప్రయత్నించండి",
   "copy": "కాపీ చేయండి",
   "copied": "కాపీ అయింది",
   "logout": "లాగ్ అవుట్",
   "login": "లాగిన్",
   "language": "భాష",
   "workspace": "వర్క్‌స్పేస్",
   "name": "పేరు",
   "amount": "మొత్తం",
   "date": "తేదీ",
   "person": "వ్యక్తి",
   "status": "స్థితి",
   "title": "శీర్షిక",
   "today": "ఈరోజు",
   "this_week": "ఈ వారం",
   "demo_mode": "డెమో మోడ్ — Supabase సెట్ చేయలేదు, డేటా ఈ పరికరంలో మాత్రమే సేవ్ అవుతుంది.",
   "offline": "ఇంటర్నెట్ లేదు — చదవవచ్చు, మళ్లీ ఆన్‌లైన్ అయ్యాక కొత్తవి సేవ్ అవుతాయి.",
   "online_again": "మళ్లీ ఆన్‌లైన్ — మిగిలినవి సేవ్ అయ్యాయి.",
   "error_generic": "ఏదో తప్పు జరిగింది. మళ్లీ ప్రయత్నించండి.",
   "processing": "ప్రాసెస్ అవుతోంది…",
   "yes": "అవును",
   "no": "కాదు",
   "none": "ఏమీ లేదు",
   "landing_title": "DailySarvam",
   "landing_sub": "మాట్లాడండి లేదా రాయండి — బాధ్యతలు, ఖర్చులు, పేమెంట్‌లు మరియు నేర్చుకోవడం ఒకే చోట.",
   "cta_login": "ప్రారంభించండి",
   "email_label": "ఇమెయిల్",
   "email_placeholder": "name@example.com",
   "send_link": "లాగిన్ లింక్ / కోడ్ పంపండి",
   "link_sent": "ఇమెయిల్‌కు కోడ్ పంపాము — కింద రాయండి.",
   "otp_label": "ఇమెయిల్‌కు వచ్చిన కోడ్",
   "verify_otp": "ధృవీకరించి కొనసాగండి",
   "signed_in_as": "లాగిన్: {email}",
   "demo_note": "Supabase కాన్ఫిగర్ చేయకుండా కూడా డెమో మోడ్‌లో యాప్ పనిచేస్తుంది.",
   "f_do_t": "చేయాల్సినవి (DO)",
   "f_do_d": "ఒక వాక్యం నుండి చాలా బాధ్యతలు — తేదీ మరియు వ్యక్తితో సహా.",
   "f_save_t": "ఖర్చు (SAVE)",
   "f_save_d": "రోజువారీ ఖర్చులు, బడ్జెట్, తీసుకోవాల్సిన-ఇవ్వాల్సిన పేమెంట్‌లు.",
   "f_share_t": "పంచుకోండి (SHARE)",
   "f_share_d": "కుటుంబం, వ్యాపారం లేదా సంస్థ — ఒకే వర్క్‌స్పేస్, వారపు లెక్క.",
   "f_learn_t": "నేర్చుకోండి (LEARN)",
   "f_learn_d": "రోజుకు 5 నిమిషాల voice roleplay + ఫీడ్‌బ్యాక్ + స్కోరు.",
   "nav_home": "హోమ్",
   "nav_money": "డబ్బు",
   "nav_workspace": "వర్క్‌స్పేస్",
   "nav_learn": "నేర్చుకోండి",
   "nav_more": "మరిన్ని",
   "nav_main": "ప్రధాన నావిగేషన్",
   "nav_mic": "మాట్లాడి జోడించండి",
   "mic_title": "మాట్లాడండి లేదా రాయండి",
   "mic_hint": "ఒక వాక్యంలో అన్నీ చెప్పండి — యాప్ బాధ్యతలు, ఖర్చులను వేరుగా చేస్తుంది.",
   "mic_record_start": "రికార్డ్ చేయండి",
   "mic_record_stop": "ఆపండి",
   "mic_listening": "వింటోంది…",
   "mic_processing": "ప్రాసెస్ అవుతోంది…",
   "mic_done": "పూర్తయింది",
   "mic_error": "శబ్దం అర్థం కాలేదు — కింద రాయండి.",
   "mic_type_instead": "టైప్ చేసి చెప్పండి",
   "mic_process": "కొనసాగండి",
   "mic_example": "ఉదాహరణ: రేపు ఉదయం 10 గంటలకు మీటింగ్ ఉంది, Plumber కి ఫోన్ చేయాలి.",
   "confirm_title": "సరిగ్గా ఉందా? తర్వాత సేవ్ చేయండి",
   "confirm_hint": "తప్పుగా విన్నట్లయితే ఇక్కడే సరిచేసుకోండి.",
   "confirm_save_all": "అన్నీ సరిగ్గా ఉన్నాయి — సేవ్ చేయండి",
   "confirm_add_row": "ఒక లైన్ జోడించండి",
   "confirm_empty": "ఏమీ కనబడలేదు — మళ్లీ రాయండి.",
   "confirm_saved": "సేవ్ అయింది",
   "confirm_queued": "ఆఫ్‌లైన్‌లో ఉంది — ఆన్‌లైన్ అయ్యాక సేవ్ అవుతుంది.",
   "home_title": "ఈరోజు",
   "home_tasks": "ఈరోజు బాధ్యతలు",
   "home_spending": "ఈరోజు ఖర్చు",
   "home_budget_left": "మిగిలిన బడ్జెట్",
   "home_empty_title": "ఈరోజు ఏమీ లేదు",
   "home_empty_example": "కింద 🎤 నొక్కి మాట్లాడండి — యాప్ తనే సర్దుబాటు చేస్తుంది.",
   "home_overdue": "గడువు దాటింది",
   "home_upcoming": "రాబోయేవి",
   "home_weekly": "ఈ వారం సారాంశం",
   "home_add_text": "టైప్ చేసి జోడించండి",
   "money_title": "డబ్బు",
   "money_today_total": "ఈరోజు మొత్తం ఖర్చు",
   "money_month_total": "ఈ నెల ఖర్చు",
   "money_budget": "నెలవారీ బడ్జెట్",
   "money_set_budget": "బడ్జెట్ సెట్ చేయండి",
   "money_budget_used": "{pct}% వాడుకున్నారు",
   "money_over_budget": "బడ్జెట్ కంటే {amt} ఎక్కువ",
   "money_by_category": "వర్గం ప్రకారం",
   "money_add_expense": "ఖర్చు జోడించండి",
   "money_list": "ఈరోజు ఖర్చులు",
   "money_empty": "ఈరోజు ఖర్చులు లేవు",
   "money_receivable": "తీసుకోవాల్సినవి (receivable)",
   "money_payable": "ఇవ్వాల్సినవి (payable)",
   "money_mark_done": "పూర్తి చేశాను",
   "money_mark_verified": "చెల్లింపు అయింది — ధృవీకరించాను",
   "money_followup": "రిమైండర్ సందేశం తయారు చేయండి",
   "money_followup_copied": "సందేశం సిద్ధం — కాపీ అయింది.",
   "money_new_payment": "కొత్త పేమెంట్ జోడించండి",
   "money_counterparty": "ఎవరితో",
   "money_invoice": "బిల్లు / ఇన్‌వాయిస్ నంబర్",
   "money_due": "గడువు",
   "money_payment_status": "స్థితి",
   "money_payment_pending": "పెండింగ్",
   "money_payment_paid": "చెల్లించారు",
   "money_whatsapp": "WhatsApp లో పంపండి",
   "money_no_payments": "పెండింగ్ పేమెంట్‌లు లేవు",
   "family_title": "కుటుంబం",
   "business_title": "వ్యాపారం",
   "org_title": "సంస్థ",
   "ws_members": "సభ్యులు",
   "ws_invite_code": "చేరడానికి కోడ్",
   "ws_invite_hint": "ఈ కోడ్ ఇతర సభ్యులకు ఇవ్వండి — వారు 'మరిన్ని' పేజీ నుండి చేరవచ్చు.",
   "ws_join_code": "కోడ్ రాయండి",
   "ws_join": "చేరండి",
   "ws_joined": "చేరారు",
   "ws_assign_to": "ఎవరికి అప్పగించాలి",
   "ws_unassigned": "ఎవరికీ కాదు",
   "ws_weekly": "వారపు లెక్క",
   "ws_weekly_done": "పూర్తయ్యాయి",
   "ws_weekly_pending": "పెండింగ్",
   "ws_tasks": "బాధ్యతలు",
   "ws_empty": "ఇంకా ఏమీ లేదు — 🎤 నొక్కి మొదటి బాధ్యత జోడించండి.",
   "ws_add_task": "కొత్త పని జోడించండి",
   "ws_create": "కొత్త వర్క్‌స్పేస్ సృష్టించండి",
   "ws_name": "వర్క్‌స్పేస్ పేరు",
   "ws_kind": "రకం",
   "ws_kind_personal": "వ్యక్తిగత",
   "ws_kind_family": "కుటుంబం",
   "ws_kind_business": "వ్యాపారం",
   "ws_kind_organisation": "సంస్థ",
   "org_week_title": "ఈ వారం నివేదిక",
   "org_per_member": "సభ్యుల వారీగా",
   "learn_title": "నేర్చుకోండి — 5 నిమిషాల roleplay",
   "learn_today": "ఈరోజు అభ్యాసం",
   "learn_start": "ప్రారంభించండి",
   "learn_record": "మీ సమాధానం చెప్పండి",
   "learn_answer": "మీ సమాధానం",
   "learn_get_feedback": "ఫీడ్‌బ్యాక్ పొందండి",
   "learn_feedback": "ఫీడ్‌బ్యాక్",
   "learn_score": "స్కోరు",
   "learn_progress": "మీ పురోగతి",
   "learn_sessions": "పూర్తి చేసిన అభ్యాసాలు",
   "learn_avg": "సగటు స్కోరు",
   "learn_empty": "ఇంకా అభ్యాసం లేదు — పైన నుండి ప్రారంభించండి.",
   "learn_tips": "మంచి సమాధానం ఇవ్వడానికి చిట్కాలు",
   "learn_speak_prompt": "ప్రశ్న వినండి",
   "more_title": "మరిన్ని",
   "more_language": "భాష",
   "more_workspace": "వర్క్‌స్పేస్",
   "more_install_title": "యాప్ ఇన్‌స్టాల్ చేయండి",
   "more_install_text": "బ్రౌజర్ మెనూలో 'Add to Home screen' ఎంచుకోండి — తర్వాత ఆఫ్‌లైన్‌లోనూ పనిచేస్తుంది.",
   "more_about": "యాప్ గురించి",
   "more_about_text": "DailySarvam ఒక free, open-source (AGPL-3.0), voice-first యాప్. భాషలు: గుజరాతీ, హిందీ, English. AI: Sarvam.",
   "more_account": "ఖాతా",
   "status_pending": "పెండింగ్",
   "status_confirmed": "నిర్ధారించబడింది",
   "status_done": "పూర్తి",
   "status_verified": "ధృవీకరించబడింది",
   "kind_task": "పని",
   "kind_expense": "ఖర్చు",
   "kind_payment": "పేమెంట్",
   "kind_practice": "అభ్యాసం",
   "cat_food": "ఆహారం",
   "cat_groceries": "కిరాణా",
   "cat_fuel": "ఇంధనం",
   "cat_transport": "వాహనం",
   "cat_medicine": "మందులు",
   "cat_utilities": "కరెంట్-నీళ్లు",
   "cat_bill": "బిల్లు",
   "cat_other": "ఇతర",
   "unit_days": "రోజులు",
   "kind": "రకం",
   "category": "వర్గం",
   "nav_service": "సేవ",
   "sv_title": "సేవ / వెండర్ కాల్",
   "sv_demo_note": "డెమో: నిజమైన కాల్ జరగదు — కాల్ సిమ్యులేట్ అవుతుంది.",
   "sv_new_request": "కొత్త అభ్యర్థన",
   "sv_service_type": "సేవ రకం",
   "sv_service_plumbing": "ప్లంబింగ్",
   "sv_service_electrical": "ఎలక్ట్రికల్",
   "sv_service_ac": "ఏసీ",
   "sv_service_tv": "TV / కేబుల్",
   "sv_service_supplier": "సప్లయర్",
   "sv_service_other": "ఇతర",
   "sv_budget_max": "బడ్జెట్ పరిమితి (₹)",
   "sv_budget_target": "లక్ష్య మొత్తం (₹)",
   "sv_min_exp": "కనీస అనుభవం (సంవత్సరాలు)",
   "sv_radius": "వ్యాసార్థం (కిమీ)",
   "sv_max_attempts": "గరిష్ఠ కాల్స్",
   "sv_locality": "ప్రాంతం",
   "sv_description": "వివరణ",
   "sv_requests": "నా అభ్యర్థనలు",
   "sv_no_requests": "ఇంకా అభ్యర్థనలు లేవు",
   "sv_find_candidates": "వెండర్ వెతకండి",
   "sv_candidates": "వెండర్ జాబితా",
   "sv_score": "స్కోరు",
   "sv_gate_pass": "పాస్",
   "sv_gate_fail": "బయట",
   "sv_start_call": "తదుపరి కాల్ చేయండి",
   "sv_call_active": "ఒక కాల్ నడుస్తోంది — పూర్తయ్యాకే తదుపరిది",
   "sv_quote": "ధర",
   "sv_visit_fee": "విజిట్ ఫీ",
   "sv_labour": "కూలీ",
   "sv_materials": "మెటీరియల్",
   "sv_travel": "ప్రయాణం",
   "sv_tax": "పన్ను",
   "sv_total": "మొత్తం",
   "sv_availability": "అందుబాటు",
   "sv_warranty": "వారంటీ",
   "sv_book": "బుక్ చేయండి",
   "sv_release_address": "చిరునామా బహిర్గతం చేయండి",
   "sv_address": "చిరునామా",
   "sv_address_note": "చిరునామా సర్వర్‌లో నిల్వ ఉండదు; బహిర్గతం చేసినప్పుడే వెండర్‌కు కనిపిస్తుంది.",
   "sv_booked": "బుకింగ్ అయింది",
   "sv_timeline": "టైమ్‌లైన్",
   "sv_attempts": "కాల్ ప్రయత్నాలు",
   "sv_exhausted": "అందరు వెండర్లు అయిపోయారు — మ్యాచ్ లేదు",
   "sv_via_python": "మ్యాచింగ్: Python",
   "sv_via_js": "మ్యాచింగ్: JS (fallback)",
   "sv_need_candidates": "ముందుగా వెండర్ వెతకండి",
   "sv_partial": "అసంపూర్ణ మ్యాచ్",
   "sv_wait": "కొంచెం ఆగండి…",
   "rem_due": "జ్ఞాపకం",
   "rem_done": "పూర్తయింది",
   "rem_snooze": "తర్వాత (30 నిమిషాలు)",
   "rem_snoozed": "30 నిమిషాల తర్వాత గుర్తు చేస్తుంది",
   "memory_title": "జ్ఞాపకశక్తి (మెమరీ)",
   "memory_empty": "ఇంకా ఎలాంటి జ్ఞాపకాలు లేవు — ఏదైనా చెబితే లేదా రాస్తే గుర్తుంచుకుంటుంది.",
   "memory_forget": "మర్చిపోవడం",
   "sv_source": "మూలం",
   "sv_questions": "మీ కోసం ప్రశ్నలు",
   "q_budget_max": "మీ గరిష్ట బడ్జెట్ పరిమితి ఎంత?",
   "q_min_experience": "వెండర్ కు కనీసం ఎన్ని సంవత్సరాల అనుభవం ఉండాలి?",
   "q_time_window": "మీకు ఏ సమయంలో ఫోన్ చేయడం సౌకర్యంగా ఉంటుంది?",
   "q_locality": "మీ ప్రాంతం ఏది?"
  }
  ```

### js/app.js — modified
- 2026-12-26 21:22 IST · `js/app.js` · line 8 (before) → line 9 (after)

  before:
  ```
  ```
  after:
  ```
  import { remindersForCommitments, dueReminders, snooze } from './reminders.js';
  ```

- 2026-12-26 21:22 IST · `js/app.js` · line 454 (before) → line 456 (after)

  before:
  ```
  ```
  after:
  ```
        // one in-app reminder for every task that has a due date
        try {
          const rems = remindersForCommitments((res && res.data) || [], new Date());
          if (rems.length) await db.reminders.insert(rems);
        } catch { /* reminders are best-effort */ }
  ```

- 2026-12-26 21:22 IST · `js/app.js` · line 542 (before) → line 549 (after)

  before:
  ```
  ```
  after:
  ```
    let rems = [];
    try { rems = await db.reminders.list(state.workspace.id); } catch { rems = []; }
    const due = dueReminders(rems, now);
  ```

- 2026-12-26 21:22 IST · `js/app.js` · line 565 (before) → line 575 (after)

  before:
  ```
  ```
  after:
  ```
      ${due.length ? `<section class="card section" id="rem-card">
        <h2>${esc(t('rem_due'))}</h2>
        <div class="list">${due.map((r) => `<div class="commit-card is-overdue">
          <div class="item-main">
            <div class="commit-title">${esc(r.title)}</div>
            <div class="commit-meta"><span class="due-badge overdue">${esc(fmtDue(r.remind_at))}</span></div>
          </div>
          <div class="row">
            <button class="btn btn-sm btn-primary" data-rem-done="${esc(r.id)}">${esc(t('rem_done'))}</button>
            <button class="btn btn-sm" data-rem-snooze="${esc(r.id)}">${esc(t('rem_snooze'))}</button>
          </div>
        </div>`).join('')}</div>
      </section>` : ''}
  
  ```

- 2026-12-26 21:22 IST · `js/app.js` · line 595 (before) → line 619 (after)

  before:
  ```
  ```
  after:
  ```
      const remDone = e.target.closest('[data-rem-done]');
      if (remDone) {
        try { await db.reminders.update(remDone.dataset.remDone, { status: 'sent' }); renderDashboard(); } catch { toast(t('error_generic')); }
        return;
      }
      const remSnooze = e.target.closest('[data-rem-snooze]');
      if (remSnooze) {
        try {
          const cur = rems.find((r) => r.id === remSnooze.dataset.remSnooze);
          if (cur) await db.reminders.update(cur.id, snooze(cur, 30, new Date()));
          toast(t('rem_snoozed'));
          renderDashboard();
        } catch { toast(t('error_generic')); }
        return;
      }
  ```

### js/reminders.js — NEW file (61 lines)
- 2026-12-26 21:22 IST · `js/reminders.js` · new file added (lines 1–61)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### js/service.js — modified
- 2026-12-26 21:22 IST · `js/service.js` · line 11 (before) → line 12 (after)

  before:
  ```
  ```
  after:
  ```
  import { buildPersonalizedQuestions } from './memory.js';
  ```

- 2026-12-26 21:22 IST · `js/service.js` · line 50 (before) → line 52 (after)

  before:
  ```
  ```
  after:
  ```
    let mem = [];
    try { mem = await db.memory.list(ws.id); } catch { mem = []; }
    const questions = req ? buildPersonalizedQuestions(req, mem) : [];
  ```

- 2026-12-26 21:22 IST · `js/service.js` · line 109 (before) → line 114 (after)

  before:
  ```
  ```
  after:
  ```
      ${questions.length ? `<section class="card section">
        <h2>${esc(t('sv_questions'))}</h2>
        ${questions.map((q) => `<p class="muted">• ${esc(t(q.key))}</p>`).join('')}
      </section>` : ''}
  
  ```

- 2026-12-26 21:22 IST · `js/service.js` · line 126 (before) → line 136 (after)

  before:
  ```
  ```
  after:
  ```
                  <span class="chip chip-muted">${esc(t('sv_source'))}: ${esc(v.source || 'test_catalog')}</span>
  ```

### js/supabase.js — modified
- 2026-12-26 21:22 IST · `js/supabase.js` · line 58 (before) → line 59 (after)

  before:
  ```
  ```
  after:
  ```
      reminders: [],
  ```

- 2026-12-26 21:22 IST · `js/supabase.js` · line 284 (before) → line 286 (after)

  before:
  ```
  ```
  after:
  ```
      },
      async remove(id) {
        const c = await getClient();
        if (!c) {
          const d = localRead();
          d.memory_items = d.memory_items.filter((m) => m.id !== id);
          localWrite(d);
          return true;
        }
        const { error } = await c.from('memory_items').delete().eq('id', id);
        if (error) throw error;
        return true;
      }
    },
  
    /* ---------------------------------------------------------------- reminders (0004) */
  
    reminders: {
      async list(wsId) {
        const c = await getClient();
        if (!c) return localRead().reminders.filter((r) => r.workspace_id === wsId);
        const { data, error } = await c.from('reminders').select('*').eq('workspace_id', wsId).order('remind_at', { ascending: true });
        if (error) throw error;
        return data || [];
      },
      async insert(rows) {
        const c = await getClient();
        if (!c) {
          const d = localRead();
          const saved = rows.map((r) => ({ id: localId(), created_at: new Date().toISOString(), ...r }));
          d.reminders.push(...saved);
          localWrite(d);
          return saved;
        }
        const { data, error } = await c.from('reminders').insert(rows).select();
        if (error) throw error;
        return data || [];
      },
      async update(id, patch) {
        const c = await getClient();
        if (!c) {
          const d = localRead();
          const row = d.reminders.find((r) => r.id === id);
          if (row) Object.assign(row, patch);
          localWrite(d);
          return row || null;
        }
        const { data, error } = await c.from('reminders').update(patch).eq('id', id).select().single();
        if (error) throw error;
        return data;
  ```

### js/workspace.js — modified
- 2026-12-26 21:22 IST · `js/workspace.js` · line 160 (before) → line 161 (after)

  before:
  ```
  ```
  after:
  ```
    let mem = [];
    try { mem = await db.memory.list(ws.id); } catch { mem = []; }
  ```

- 2026-12-26 21:22 IST · `js/workspace.js` · line 193 (before) → line 196 (after)

  before:
  ```
  ```
  after:
  ```
      <section class="card section">
        <h2>${esc(t('memory_title'))}</h2>
        ${mem.length ? `<div class="list">${mem.map((m) => `<div class="item"><div class="item-main"><div class="item-title">${esc(m.text_value || '')}</div><div class="item-sub">${esc(m.kind)} · ${esc(m.key)}</div></div><div class="item-side"><button class="btn btn-sm" data-forget="${esc(m.id)}">${esc(t('memory_forget'))}</button></div></div>`).join('')}</div>` : `<p class="muted">${esc(t('memory_empty'))}</p>`}
      </section>
  
  ```

- 2026-12-26 21:22 IST · `js/workspace.js` · line 232 (before) → line 240 (after)

  before:
  ```
  ```
  after:
  ```
    main.querySelectorAll('[data-forget]').forEach((b) => b.addEventListener('click', async () => {
      try { await db.memory.remove(b.dataset.forget); toast(t('confirm_saved')); renderMore(); } catch { toast(t('error_generic')); }
    }));
  ```

### service-worker.js — modified
- 2026-12-26 21:22 IST · `service-worker.js` · line 2 (before) → line 2 (after)

  before:
  ```
  const VERSION = 'ds-shell-v6';
  ```
  after:
  ```
  const VERSION = 'ds-shell-v7';
  ```

- 2026-12-26 21:22 IST · `service-worker.js` · line 9 (before) → line 9 (after)

  before:
  ```
    '/js/service.js', '/js/service-engine.js', '/js/memory.js',
  ```
  after:
  ```
    '/js/service.js', '/js/service-engine.js', '/js/memory.js', '/js/reminders.js',
  ```

### supabase/migrations/0004_reminders.sql — NEW file (38 lines)
- 2026-12-26 21:22 IST · `supabase/migrations/0004_reminders.sql` · new file added (lines 1–38)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### tests/reminders.test.js — NEW file (62 lines)
- 2026-12-26 21:22 IST · `tests/reminders.test.js` · new file added (lines 1–62)
- before: (file did not exist)
- after: new file (see the commit above for the full content).


## 2026-12-26 21:38 IST — commit 40bf1de — message: Updated

What: Sarvam integration audit (all products, model IDs, endpoints, status), competitor analysis (Mighto AI, Valo, A Wise Home, ORA, Kalki, Pickle, Assindo, marketplaces), proxy adds Sarvam 105B Conversations for learn feedback, sarvam-translate:v1 formal option, new `embed` action (EmbeddingGemma 2) with cosine helpers in js/memory.js.

Why: user's 10 Sarvam-ecosystem rules + competitor research; only real uses, blocked ones marked BLOCKED.

### api/sarvam-proxy.js — modified
- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 11 (before) → line 11 (after)

  before:
  ```
  export const ALLOWED_ACTIONS = ['stt', 'extract', 'tts', 'translate', 'feedback', 'draft'];
  ```
  after:
  ```
  export const ALLOWED_ACTIONS = ['stt', 'extract', 'tts', 'translate', 'feedback', 'draft', 'embed'];
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 20 (before) → line 21 (after)

  before:
  ```
  ```
  after:
  ```
  const CHAT_CONV_MODEL = 'sarvam-105b-conversations';   // conversational tasks (learn roleplay)
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 23 (before) → line 25 (after)

  before:
  ```
  ```
  after:
  ```
  const TRANSLATE_FORMAL_MODEL = 'sarvam-translate:v1';   // 22 Indian languages, formal mode only
  const EMBED_MODEL = 'embeddinggemma-2';
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 91 (before) → line 95 (after)

  before:
  ```
  ```
  after:
  ```
  // Embeddings API needs one prefix per text: documents use "title: none | text: ".
  export function buildEmbedInputs(texts) {
    const arr = Array.isArray(texts) ? texts : [];
    return arr.slice(0, 32)
      .map((t) => 'title: none | text: ' + clampText(String(t || ''), 2000))
      .filter((s) => s.length > 'title: none | text: '.length);
  }
  
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 162 (before) → line 173 (after)

  before:
  ```
  async function chat(apiKey, messages, maxTokens = 900) {
  ```
  after:
  ```
  async function chat(apiKey, messages, maxTokens = 900, model = CHAT_MODEL) {
    const body = { model, messages, temperature: 0.2, max_tokens: maxTokens };
    if (model === CHAT_MODEL) body.reasoning_effort = 'low';   // conversations model has no reasoning
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 166 (before) → line 179 (after)

  before:
  ```
      body: JSON.stringify({ model: CHAT_MODEL, messages, temperature: 0.2, max_tokens: maxTokens, reasoning_effort: 'low' })
  ```
  after:
  ```
      body: JSON.stringify(body)
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 264 (before) → line 277 (after)

  before:
  ```
            model: TRANSLATE_MODEL
  ```
  after:
  ```
            model: body.formal === true ? TRANSLATE_FORMAL_MODEL : TRANSLATE_MODEL
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 274 (before) → line 287 (after)

  before:
  ```
        const content = await chat(SARVAM_API_KEY, buildFeedbackMessages(scenario, transcript, body.lang), 700);
  ```
  after:
  ```
        const content = await chat(SARVAM_API_KEY, buildFeedbackMessages(scenario, transcript, body.lang), 700, CHAT_CONV_MODEL);
  ```

- 2026-12-26 21:38 IST · `api/sarvam-proxy.js` · line 283 (before) → line 297 (after)

  before:
  ```
  ```
  after:
  ```
      } else if (action === 'embed') {
        const input = buildEmbedInputs(body.texts);
        if (!input.length) return json(res, 400, { error: 'TEXT_REQUIRED' });
        const r = await sarvamFetch('/v2/embeddings', SARVAM_API_KEY, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: EMBED_MODEL, input })
        });
        if (!r.ok) throw Object.assign(new Error('SARVAM'), { status: r.status });
        const data = await r.json();
        out = { vectors: (data.data || []).map((d) => d.embedding) };
  ```

### docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md — NEW file (59 lines)
- 2026-12-26 21:38 IST · `docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md` · new file added (lines 1–59)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### js/memory.js — modified
- 2026-12-26 21:38 IST · `js/memory.js` · line 106 (before) → line 107 (after)

  before:
  ```
  ```
  after:
  ```
  
  /* ------------------------------------------------------------------ semantic retrieval (EmbeddingGemma 2) */
  
  export function cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.length) return 0;
    let dot = 0; let na = 0; let nb = 0;
    for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    if (na === 0 || nb === 0) return 0;
    return dot / (Math.sqrt(na) * Math.sqrt(nb));
  }
  
  // items: [{ ...memory, vector }] · queryVector from sarvam.embed([query])[0]
  export function rankByEmbedding(items, queryVector) {
    return (items || [])
      .map((m) => ({ ...m, score: Math.round(cosineSimilarity(m.vector || [], queryVector) * 1000) / 1000 }))
      .sort((a, b) => b.score - a.score);
  }
  ```

### js/sarvam.js — modified
- 2026-12-26 21:38 IST · `js/sarvam.js` · line 44 (before) → line 44 (after)

  before:
  ```
  export async function translate(text, target) {
    return callProxy('translate', { text, target });
  ```
  after:
  ```
  export async function translate(text, target, formal) {
    return callProxy('translate', { text, target, formal: formal === true });
  }
  
  // Embeddings (EmbeddingGemma 2) — semantic memory retrieval; returns one 768-dim vector per text.
  export async function embed(texts) {
    return callProxy('embed', { texts });
  ```

### research/COMPETITOR_ANALYSIS.md — NEW file (41 lines)
- 2026-12-26 21:38 IST · `research/COMPETITOR_ANALYSIS.md` · new file added (lines 1–41)
- before: (file did not exist)
- after: new file (see the commit above for the full content).

### tests/memory.test.js — modified
- 2026-12-26 21:38 IST · `tests/memory.test.js` · line 3 (before) → line 3 (after)

  before:
  ```
  import { extractMemory, mergeMemory, rankMemory, buildPersonalizedQuestions, memorySummary, MEMORY_KINDS } from '../js/memory.js';
  ```
  after:
  ```
  import { extractMemory, mergeMemory, rankMemory, buildPersonalizedQuestions, memorySummary, cosineSimilarity, rankByEmbedding, MEMORY_KINDS } from '../js/memory.js';
  ```

- 2026-12-26 21:38 IST · `tests/memory.test.js` · line 78 (before) → line 79 (after)

  before:
  ```
  ```
  after:
  ```
  
  test('semantic retrieval: cosine similarity + rankByEmbedding', () => {
    assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
    assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
    assert.equal(cosineSimilarity([], [1]), 0);
    assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
    const items = [
      { key: 'a', vector: [0.1, 0.9] },
      { key: 'b', vector: [0.9, 0.1] }
    ];
    const ranked = rankByEmbedding(items, [1, 0]);
    assert.equal(ranked[0].key, 'b');
    assert.ok(ranked[0].score > ranked[1].score);
    assert.deepEqual(rankByEmbedding(null, [1]), []);
  });
  ```

### tests/quota.test.js — modified
- 2026-12-26 21:38 IST · `tests/quota.test.js` · line 5 (before) → line 5 (after)

  before:
  ```
    parseExtractJson, buildExtractMessages, ALLOWED_ACTIONS, QUOTA_PER_DAY, MAX_TEXT
  ```
  after:
  ```
    parseExtractJson, buildExtractMessages, buildEmbedInputs, ALLOWED_ACTIONS, QUOTA_PER_DAY, MAX_TEXT
  ```

- 2026-12-26 21:38 IST · `tests/quota.test.js` · line 68 (before) → line 69 (after)

  before:
  ```
  ```
  after:
  ```
  
  test('embeddings: inputs get the document prefix and empty strings are dropped', () => {
    const out = buildEmbedInputs(['દૂધ લાવવું છે', '', null, 'x'.repeat(5000)]);
    assert.equal(out.length, 2);
    assert.ok(out[0].startsWith('title: none | text: '));
    assert.ok(out[1].length <= 'title: none | text: '.length + 2000);
    assert.deepEqual(buildEmbedInputs('not-an-array'), []);
    assert.equal(buildEmbedInputs(Array.from({ length: 50 }, (_, i) => 'text ' + i)).length, 32);
  });
  ```


## 2026-12-26 22:14 IST — commit 2d14720 — message: Updated

What: 56 sub-agents in 7 batches — Sarvam product docs (16 files), competitor notes (8), i18n QA for 8 languages (54 wording fixes applied), 8 review reports, 8 fix-patch proposals, 8 feature specs. Applied: README accuracy fixes, accessibility contrast + 44px touch targets + sheet focus trap.

Why: user asked for 50+ sub-agents in batches of 8 to complete the remaining Sarvam-ecosystem work; findings are now documented and the safe fixes applied.

### README.md — modified
- 2026-12-26 22:14 IST · `README.md` · line 25 (before) → line 25 (after)

  before:
  ```
  | Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:19`, `:226` · `js/voice.js:61` | voice → text, mic on every screen |
  | Sarvam 105B — chat | `sarvam-105b` | `api/sarvam-proxy.js:20`, `:166` | one sentence → structured commitments (strict JSON), roleplay feedback, payment follow-up draft |
  | Bulbul — text to speech | `bulbul:v3` | `api/sarvam-proxy.js:21`, `:248` · `js/voice.js:92` | the app speaks its answers |
  | Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:23`, `:264` · `js/sarvam.js:44` | text translation between languages |
  
  All four calls go through `api/sarvam-proxy.js` (Supabase JWT check → 50 calls per user per day →
  size limit → masked errors). The API key never reaches the browser.
  ```
  after:
  ```
  | Saaras — speech to text | `saaras:v4` | `api/sarvam-proxy.js:19`, `:242` · `js/sarvam.js:33` · `js/voice.js:61` | voice → text, mic on every screen |
  | Sarvam 105B — chat | `sarvam-105b` | `api/sarvam-proxy.js:20`, `:249`, `:310` · `js/sarvam.js:37`, `:58` | one sentence → structured commitments (strict JSON), payment follow-up draft |
  | Sarvam 105B conversations | `sarvam-105b-conversations` | `api/sarvam-proxy.js:21`, `:287` · `js/sarvam.js:54` | Learn roleplay feedback and score |
  | Bulbul — text to speech | `bulbul:v3` (speaker `shubh`, `:23`) | `api/sarvam-proxy.js:22`, `:254` · `js/sarvam.js:41` · `js/voice.js:92` | the app speaks its answers |
  | Mayura — translate | `mayura:v1` | `api/sarvam-proxy.js:24`, `:277` · `js/sarvam.js:45` | text translation between languages |
  | Sarvam Translate | `sarvam-translate:v1` | `api/sarvam-proxy.js:25`, `:277` · `js/sarvam.js:45` | same translate action when `formal: true` (22 Indian languages) |
  | EmbeddingGemma 2 | `embeddinggemma-2` | `api/sarvam-proxy.js:26`, `:303` · `js/sarvam.js:50` | memory search vectors |
  
  All 7 actions (`stt`, `extract`, `tts`, `translate`, `feedback`, `draft`, `embed`) go through
  `api/sarvam-proxy.js` (Supabase JWT check → body size limit → 50 calls per user per day →
  masked errors). The API key never reaches the browser.
  ```

- 2026-12-26 22:14 IST · `README.md` · line 53 (before) → line 57 (after)

  before:
  ```
  - Every language file has the same 228 keys; `tests/i18n.test.js` fails if a language misses a key,
  ```
  after:
  ```
  - Every language file has the same 241 keys; `tests/i18n.test.js` fails if a language misses a key,
  ```

- 2026-12-26 22:14 IST · `README.md` · line 60 (before) → line 64 (after)

  before:
  ```
  3. Dashboard, Money, Workspace, Learn and Services read the same `commitments` table
  ```
  after:
  ```
  3. Dashboard, Money and Workspace read `commitments`; Learn reads `learning_sessions`; Services
     reads `service_requests`, `vendors`, `vendor_quotes`, `call_attempts` and `bookings`
  ```

- 2026-12-26 22:14 IST · `README.md` · line 91 (before) → line 96 (after)

  before:
  ```
  1. Create a new **Supabase** project → run `supabase/migrations/0001_init.sql` in the SQL Editor.
  ```
  after:
  ```
  1. Create a new **Supabase** project → run all four migrations in the SQL Editor, in order:
     `0001_init.sql`, `0002_service_engine.sql`, `0003_memory.sql`, `0004_reminders.sql`.
  ```

### css/dashboard.css — modified
- 2026-12-26 22:14 IST · `css/dashboard.css` · line 11 (before) → line 11 (after)

  before:
  ```
  .due-badge{font-size:.78rem;font-weight:600;color:var(--amber);background:var(--amber-soft);padding:.1rem .45rem;border-radius:999px}
  ```
  after:
  ```
  .due-badge{font-size:.78rem;font-weight:600;color:var(--amber-ink);background:var(--amber-soft);padding:.1rem .45rem;border-radius:999px}
  ```

- 2026-12-26 22:14 IST · `css/dashboard.css` · line 24 (before) → line 24 (after)

  before:
  ```
  .mic-status[data-state="processing"]{color:var(--amber);font-weight:600}
  .mic-status[data-state="done"]{color:var(--success);font-weight:600}
  ```
  after:
  ```
  .mic-status[data-state="processing"]{color:var(--amber-ink);font-weight:600}
  .mic-status[data-state="done"]{color:var(--success-ink);font-weight:600}
  ```

### css/style.css — modified
- 2026-12-26 22:14 IST · `css/style.css` · line 4 (before) → line 4 (after)

  before:
  ```
    --amber:#F59E0B; --amber-soft:#FEF3C7;
  ```
  after:
  ```
    --amber:#F59E0B; --amber-soft:#FEF3C7; --amber-ink:#92400E; --success-ink:#166534;
  ```

- 2026-12-26 22:14 IST · `css/style.css` · line 23 (before) → line 23 (after)

  before:
  ```
  :focus-visible{outline:3px solid var(--amber);outline-offset:2px;border-radius:6px}
  ```
  after:
  ```
  :focus-visible{outline:3px solid var(--teal-dark);outline-offset:2px;border-radius:6px}
  ```

- 2026-12-26 22:14 IST · `css/style.css` · line 41 (before) → line 41 (after)

  before:
  ```
  .app-header select{width:auto;min-height:40px;padding:.35rem .5rem;font-size:.9rem}
  ```
  after:
  ```
  .app-header select{width:auto;min-height:44px;padding:.35rem .5rem;font-size:.9rem}
  ```

- 2026-12-26 22:14 IST · `css/style.css` · line 69 (before) → line 69 (after)

  before:
  ```
  .btn-sm{min-height:36px;padding:.3rem .7rem;font-size:.85rem;border-radius:10px}
  ```
  after:
  ```
  .btn-sm{min-height:44px;padding:.3rem .7rem;font-size:.85rem;border-radius:10px}
  ```

- 2026-12-26 22:14 IST · `css/style.css` · line 136 (before) → line 137 (after)

  before:
  ```
  ```
  after:
  ```
  
  .btn-primary:focus-visible,.record-btn:focus-visible,.mic-btn:focus-visible{outline-color:#fff}
  ```

- 2026-12-26 22:14 IST · `docs/i18n_qa/bn.notes.md` · NEW file (42 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/kn.notes.md` · NEW file (37 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/ml.notes.md` · NEW file (36 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/mr.notes.md` · NEW file (37 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/or.notes.md` · NEW file (54 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/pa.notes.md` · NEW file (31 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/ta.notes.md` · NEW file (71 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/i18n_qa/te.notes.md` · NEW file (31 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/0006_engine_tenant_guard.sql` · NEW file (74 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/01-quota-rls.md` · NEW file (69 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/02-service-engine-tenant.md` · NEW file (70 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/03-readme-fix.md` · NEW file (58 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/04-a11y-fixes.md` · NEW file (70 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/05-i18n-dates.md` · NEW file (60 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/06-memory-extract.md` · NEW file (69 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/07-reminders-fixes.md` · NEW file (70 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/patches/08-pwa-fixes.md` · NEW file (60 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/accessibility.md` · NEW file (36 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/docs-accuracy.md` · NEW file (42 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/i18n-coverage.md` · NEW file (29 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/memory-reminders.md` · NEW file (44 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/performance.md` · NEW file (34 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/pwa-offline.md` · NEW file (33 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/security.md` · NEW file (32 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/review/service-engine.md` · NEW file (43 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/bulbul-tts.md` · NEW file (59 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/content-studio-managed-agents.md` · NEW file (60 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/dictate-cloning-dubbing.md` · NEW file (49 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/document-ai.md` · NEW file (55 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/gst-quote-fields.md` · NEW file (40 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/indic-voice-ux.md` · NEW file (41 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/language-support-matrix.md` · NEW file (43 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/prism-embeddings.md` · NEW file (54 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/pwa-install-ux.md` · NEW file (45 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/saaras-stt.md` · NEW file (60 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/sarvam-105b-token-factory.md` · NEW file (59 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/telephony-india.md` · NEW file (54 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/threat-model.md` · NEW file (51 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/voice-agents.md` · NEW file (50 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/wcag-checklist.md` · NEW file (22 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/sarvam/whatsapp-channel.md` · NEW file (45 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/dictate-long-voice.md` · NEW file (55 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/export-backup.md` · NEW file (52 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/global-search.md` · NEW file (55 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/notifications-v2.md` · NEW file (55 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/receipt-to-expense.md` · NEW file (48 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/recurring-tasks.md` · NEW file (50 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/reports-page.md` · NEW file (60 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `docs/specs/savings-insights.md` · NEW file (54 lines) — before: (did not exist) → after: new file
### i18n/bn.json — modified
- 2026-12-26 22:14 IST · `i18n/bn.json` · line 19 (before) → line 19 (after)

  before:
  ```
   "amount": "টাকা",
  ```
  after:
  ```
   "amount": "পরিমাণ",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 103 (before) → line 103 (after)

  before:
  ```
   "money_followup": "মনে করানোর বার্তা বানান",
  ```
  after:
  ```
   "money_followup": "মনে করিয়ে দেওয়ার বার্তা তৈরি করুন",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 108 (before) → line 108 (after)

  before:
  ```
   "money_due": "সময়সীমা",
  ```
  after:
  ```
   "money_due": "মেয়াদ",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 131 (before) → line 131 (after)

  before:
  ```
   "ws_create": "নতুন ওয়ার্কস্পেস বানান",
  ```
  after:
  ```
   "ws_create": "নতুন ওয়ার্কস্পেস তৈরি করুন",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 183 (before) → line 183 (after)

  before:
  ```
   "sv_demo_note": "ডেমো: আসল ফোন যায় না — কল সিমুলেট হয়।",
  ```
  after:
  ```
   "sv_demo_note": "ডেমো: আসল ফোন করা হয় না — কল সিমুলেট হয়।",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 193 (before) → line 193 (after)

  before:
  ```
   "sv_budget_target": "লক্ষ্য টাকা (₹)",
  ```
  after:
  ```
   "sv_budget_target": "লক্ষ্য পরিমাণ (₹)",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 215 (before) → line 215 (after)

  before:
  ```
   "sv_availability": "প্রাপ্যতা",
  ```
  after:
  ```
   "sv_availability": "উপলব্ধতা",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 230 (before) → line 230 (after)

  before:
  ```
   "rem_due": "স্মৃতি",
  ```
  after:
  ```
   "rem_due": "রিমাইন্ডার",
  ```

- 2026-12-26 22:14 IST · `i18n/bn.json` · line 232 (before) → line 232 (after)

  before:
  ```
   "rem_snooze": "পরে (৩০ মিনিট)",
   "rem_snoozed": "৩০ মিনিট পর মনে করিয়ে দেবে",
  ```
  after:
  ```
   "rem_snooze": "পরে (30 মিনিট)",
   "rem_snoozed": "30 মিনিট পর মনে করিয়ে দেবে",
  ```

### i18n/kn.json — modified
- 2026-12-26 22:14 IST · `i18n/kn.json` · line 48 (before) → line 48 (after)

  before:
  ```
   "f_save_d": "ದಿನನಿತ್ಯದ ಖರ್ಚು, ಬಜೆಟ್, ಸ್ವೀಕಾರ-ಪಾವತಿ ಹಣ.",
  ```
  after:
  ```
   "f_save_d": "ದಿನನಿತ್ಯದ ಖರ್ಚು, ಬಜೆಟ್, ಪಡೆಯುವ-ಕೊಡುವ ಪಾವತಿಗಳು.",
  ```

- 2026-12-26 22:14 IST · `i18n/kn.json` · line 99 (before) → line 99 (after)

  before:
  ```
   "money_receivable": "ಸ್ವೀಕಾರ (receivable)",
   "money_payable": "ಪಾವತಿ (payable)",
  ```
  after:
  ```
   "money_receivable": "ಪಡೆಯಬೇಕಾದದ್ದು (receivable)",
   "money_payable": "ಕೊಡಬೇಕಾದದ್ದು (payable)",
  ```

- 2026-12-26 22:14 IST · `i18n/kn.json` · line 112 (before) → line 112 (after)

  before:
  ```
   "money_whatsapp": "WhatsApp ಗೆ ಕಳುಹಿಸಿ",
  ```
  after:
  ```
   "money_whatsapp": "WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ",
  ```

- 2026-12-26 22:14 IST · `i18n/kn.json` · line 230 (before) → line 230 (after)

  before:
  ```
   "rem_due": "ನೆನಪಿದೆ",
  ```
  after:
  ```
   "rem_due": "ಜ್ಞಾಪನೆ",
  ```

- 2026-12-26 22:14 IST · `i18n/kn.json` · line 234 (before) → line 234 (after)

  before:
  ```
   "memory_title": "ಮೆಮೊರಿ (ಮೆಮೊರಿ)",
  ```
  after:
  ```
   "memory_title": "ನೆನಪು (ಮೆಮೊರಿ)",
  ```

- 2026-12-26 22:14 IST · `i18n/kn.json` · line 240 (before) → line 240 (after)

  before:
  ```
   "q_min_experience": "ಮಾರಾಟಗಾರರ ಕನಿಷ್ಠ ಅನುಭವ ಎಷ್ಟು ವರ್ಷ ಇರಬೇಕು?",
   "q_time_window": "ಫೋನ್ ಮಾಡಲು ನಿಮಗೆ ಯಾವ ಸಮಯ ಅನುಕೂಲಕರವಾಗಿದೆ?",
  ```
  after:
  ```
   "q_min_experience": "ವೆಂಡರ್‌ನ ಕನಿಷ್ಠ ಅನುಭವ ಎಷ್ಟು ವರ್ಷ ಇರಬೇಕು?",
   "q_time_window": "ಫೋನ್ ಮಾಡಲು ನಿಮಗೆ ಯಾವ ಸಮಯ ಅನುಕೂಲ?",
  ```

### i18n/ml.json — modified
- 2026-12-26 22:14 IST · `i18n/ml.json` · line 84 (before) → line 84 (after)

  before:
  ```
   "home_overdue": "കാലഹരണപ്പെട്ടു",
  ```
  after:
  ```
   "home_overdue": "സമയം കഴിഞ്ഞു",
  ```

- 2026-12-26 22:14 IST · `i18n/ml.json` · line 92 (before) → line 92 (after)

  before:
  ```
   "money_set_budget": "ബജറ്റ് സജ്ജീകരിക്കുക",
  ```
  after:
  ```
   "money_set_budget": "ബജറ്റ് നിശ്ചയിക്കുക",
  ```

- 2026-12-26 22:14 IST · `i18n/ml.json` · line 124 (before) → line 124 (after)

  before:
  ```
   "ws_unassigned": "ആർക്കും അല്ല",
  ```
  after:
  ```
   "ws_unassigned": "ആർക്കും നൽകിയിട്ടില്ല",
  ```

- 2026-12-26 22:14 IST · `i18n/ml.json` · line 134 (before) → line 134 (after)

  before:
  ```
   "ws_kind_personal": "വ്യക്തിഗതം",
  ```
  after:
  ```
   "ws_kind_personal": "വ്യക്തിപരം",
  ```

- 2026-12-26 22:14 IST · `i18n/ml.json` · line 139 (before) → line 139 (after)

  before:
  ```
   "org_per_member": "അംഗം അനുസരിച്ച്",
  ```
  after:
  ```
   "org_per_member": "അംഗം തിരിച്ച്",
  ```

- 2026-12-26 22:14 IST · `i18n/ml.json` · line 145 (before) → line 145 (after)

  before:
  ```
   "learn_get_feedback": "ഫീഡ്ബാക്ക് വാങ്ങുക",
  ```
  after:
  ```
   "learn_get_feedback": "ഫീഡ്ബാക്ക് നേടുക",
  ```

### i18n/mr.json — modified
- 2026-12-26 22:14 IST · `i18n/mr.json` · line 48 (before) → line 48 (after)

  before:
  ```
   "f_save_d": "दैनंदिन खर्च, बजेट, घ्यायची-द्यायची पेमेंट्स.",
  ```
  after:
  ```
   "f_save_d": "दैनंदिन खर्च, बजेट, घ्यायची-द्यायची पेमेंट.",
  ```

- 2026-12-26 22:14 IST · `i18n/mr.json` · line 240 (before) → line 240 (after)

  before:
  ```
   "q_min_experience": "व्हेंडरचा किमान अनुभव किती वर्षे असावा?",
  ```
  after:
  ```
   "q_min_experience": "वेंडरचा किमान अनुभव किती वर्षे असावा?",
  ```

- 2026-12-26 22:14 IST · `i18n/mr.json` · line 242 (before) → line 242 (after)

  before:
  ```
   "q_locality": "तुमचा भाग कोणता आहे?"
  ```
  after:
  ```
   "q_locality": "तुमचा परिसर कोणता आहे?"
  ```

### i18n/or.json — modified
- 2026-12-26 22:14 IST · `i18n/or.json` · line 67 (before) → line 67 (after)

  before:
  ```
   "mic_error": "ସ୍ୱର ବୁଝିପାରିଲା ନାହିଁ — ତଳେ ଲେଖନ୍ତୁ।",
  ```
  after:
  ```
   "mic_error": "ସ୍ୱର ବୁଝିହେଲା ନାହିଁ — ତଳେ ଲେଖନ୍ତୁ।",
  ```

- 2026-12-26 22:14 IST · `i18n/or.json` · line 111 (before) → line 111 (after)

  before:
  ```
   "money_payment_paid": "ଦିଆଗଲା",
  ```
  after:
  ```
   "money_payment_paid": "ଦିଆଯାଇଛି",
  ```

- 2026-12-26 22:14 IST · `i18n/or.json` · line 188 (before) → line 188 (after)

  before:
  ```
   "sv_service_ac": "AC",
   "sv_service_tv": "TV / କେବୁଲ୍",
  ```
  after:
  ```
   "sv_service_ac": "ଏସି",
   "sv_service_tv": "ଟିଭି / କେବୁଲ୍",
  ```

- 2026-12-26 22:14 IST · `i18n/or.json` · line 205 (before) → line 205 (after)

  before:
  ```
   "sv_gate_fail": "ବାହାରେ",
  ```
  after:
  ```
   "sv_gate_fail": "ବାହାର",
  ```

- 2026-12-26 22:14 IST · `i18n/or.json` · line 230 (before) → line 230 (after)

  before:
  ```
   "rem_due": "ସ୍ମୃତି",
  ```
  after:
  ```
   "rem_due": "ମନେ ପକାଇବା",
  ```

### i18n/pa.json — modified
- 2026-12-26 22:14 IST · `i18n/pa.json` · line 2 (before) → line 2 (after)

  before:
  ```
   "app_tagline": "ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ ਦੀ ਯਾਦਸ਼ਕਤੀ — ਬੋਲੋ, ਸੰਗਠਿਤ ਕਰੋ, ਪੂਰਾ ਕਰੋ।",
  ```
  after:
  ```
   "app_tagline": "ਤੁਹਾਡੀ ਰੋਜ਼ਮਰ੍ਹਾ ਜ਼ਿੰਦਗੀ ਦੀ ਯਾਦਸ਼ਕਤੀ — ਬੋਲੋ, ਤਰਤੀਬ ਦਿਓ, ਪੂਰਾ ਕਰੋ।",
  ```

- 2026-12-26 22:14 IST · `i18n/pa.json` · line 30 (before) → line 30 (after)

  before:
  ```
   "processing": "ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ…",
  ```
  after:
  ```
   "processing": "ਪ੍ਰਕਿਰਿਆ ਚੱਲ ਰਹੀ ਹੈ…",
  ```

- 2026-12-26 22:14 IST · `i18n/pa.json` · line 65 (before) → line 65 (after)

  before:
  ```
   "mic_processing": "ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ…",
  ```
  after:
  ```
   "mic_processing": "ਪ੍ਰਕਿਰਿਆ ਚੱਲ ਰਹੀ ਹੈ…",
  ```

- 2026-12-26 22:14 IST · `i18n/pa.json` · line 74 (before) → line 74 (after)

  before:
  ```
   "confirm_add_row": "ਇੱਕ ਲਾਈਨ ਸ਼ਾਮਲ ਕਰੋ",
  ```
  after:
  ```
   "confirm_add_row": "ਇੱਕ ਕਤਾਰ ਸ਼ਾਮਲ ਕਰੋ",
  ```

- 2026-12-26 22:14 IST · `i18n/pa.json` · line 83 (before) → line 83 (after)

  before:
  ```
   "home_empty_example": "ਹੇਠਾਂ 🎤 ਦਬਾ ਕੇ ਬੋਲੋ — ਐਪ ਆਪਣੇ ਆਪ ਸੰਗਠਿਤ ਕਰ ਦੇਵੇਗੀ।",
  ```
  after:
  ```
   "home_empty_example": "ਹੇਠਾਂ 🎤 ਦਬਾ ਕੇ ਬੋਲੋ — ਐਪ ਆਪਣੇ ਆਪ ਤਰਤੀਬ ਦੇ ਦੇਵੇਗੀ।",
  ```

- 2026-12-26 22:14 IST · `i18n/pa.json` · line 93 (before) → line 93 (after)

  before:
  ```
   "money_budget_used": "{pct}% ਵਰਤਿਆ",
  ```
  after:
  ```
   "money_budget_used": "{pct}% ਵਰਤਿਆ ਗਿਆ",
  ```

- 2026-12-26 22:14 IST · `i18n/pa.json` · line 235 (before) → line 235 (after)

  before:
  ```
   "memory_empty": "ਅਜੇ ਤੱਕ ਕੋਈ ਯਾਦ ਨਹੀਂ ਹੈ — ਬੋਲੋ ਜਾਂ ਲਿਖੋ ਅਤੇ ਇਹ ਯਾਦ ਰਹੇਗੀ।",
  ```
  after:
  ```
   "memory_empty": "ਅਜੇ ਤੱਕ ਕੋਈ ਮੈਮਰੀ ਨਹੀਂ — ਬੋਲੋ ਜਾਂ ਲਿਖੋ, ਇਹ ਯਾਦ ਰਹੇਗੀ।",
  ```

### i18n/ta.json — modified
- 2026-12-26 22:14 IST · `i18n/ta.json` · line 9 (before) → line 9 (after)

  before:
  ```
   "back": "பின்",
  ```
  after:
  ```
   "back": "பின்செல்",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 51 (before) → line 51 (after)

  before:
  ```
   "f_learn_t": "கற்று (LEARN)",
  ```
  after:
  ```
   "f_learn_t": "கற்றுக்கொள் (LEARN)",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 56 (before) → line 56 (after)

  before:
  ```
   "nav_learn": "கற்று",
  ```
  after:
  ```
   "nav_learn": "கற்றுக்கொள்",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 140 (before) → line 140 (after)

  before:
  ```
   "learn_title": "கற்று — 5 நிமிட roleplay",
  ```
  after:
  ```
   "learn_title": "கற்றுக்கொள் — 5 நிமிட roleplay",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 187 (before) → line 187 (after)

  before:
  ```
   "sv_service_electrical": "மின்சாரம்",
  ```
  after:
  ```
   "sv_service_electrical": "மின்சார வேலை",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 224 (before) → line 224 (after)

  before:
  ```
   "sv_exhausted": "அனைத்து விற்பனையாளர்களும் முடிந்தனர் — பொருத்தம் இல்லை",
  ```
  after:
  ```
   "sv_exhausted": "அனைத்து விற்பனையாளர்களும் தீர்ந்துவிட்டனர் — பொருத்தம் இல்லை",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 235 (before) → line 235 (after)

  before:
  ```
   "memory_empty": "இன்னும் எந்த நினைவுகளும் இல்லை — பேசி அல்லது டைப் செய்து சேமித்து வையுங்கள், அது நினைவில் இருக்கும்.",
  ```
  after:
  ```
   "memory_empty": "இன்னும் நினைவுகள் இல்லை — பேசுங்கள் அல்லது எழுதுங்கள், அது நினைவில் இருக்கும்.",
  ```

- 2026-12-26 22:14 IST · `i18n/ta.json` · line 242 (before) → line 242 (after)

  before:
  ```
   "q_locality": "நீங்கள் எந்தப் பகுதியிலிருந்து அழைக்கிறீர்கள்?"
  ```
  after:
  ```
   "q_locality": "உங்கள் பகுதி எது?"
  ```

### i18n/te.json — modified
- 2026-12-26 22:14 IST · `i18n/te.json` · line 189 (before) → line 189 (after)

  before:
  ```
   "sv_service_tv": "TV / కేబుల్",
  ```
  after:
  ```
   "sv_service_tv": "టీవీ / కేబుల్",
  ```

- 2026-12-26 22:14 IST · `i18n/te.json` · line 224 (before) → line 224 (after)

  before:
  ```
   "sv_exhausted": "అందరు వెండర్లు అయిపోయారు — మ్యాచ్ లేదు",
  ```
  after:
  ```
   "sv_exhausted": "అందరూ వెండర్లు అయిపోయారు — మ్యాచ్ లేదు",
  ```

- 2026-12-26 22:14 IST · `i18n/te.json` · line 230 (before) → line 230 (after)

  before:
  ```
   "rem_due": "జ్ఞాపకం",
  ```
  after:
  ```
   "rem_due": "గుర్తు",
  ```

- 2026-12-26 22:14 IST · `i18n/te.json` · line 235 (before) → line 235 (after)

  before:
  ```
   "memory_empty": "ఇంకా ఎలాంటి జ్ఞాపకాలు లేవు — ఏదైనా చెబితే లేదా రాస్తే గుర్తుంచుకుంటుంది.",
   "memory_forget": "మర్చిపోవడం",
  ```
  after:
  ```
   "memory_empty": "ఇంకా జ్ఞాపకాలు లేవు — ఏదైనా చెబితే లేదా రాస్తే గుర్తుంచుకుంటుంది.",
   "memory_forget": "మర్చిపోండి",
  ```

- 2026-12-26 22:14 IST · `i18n/te.json` · line 240 (before) → line 240 (after)

  before:
  ```
   "q_min_experience": "వెండర్ కు కనీసం ఎన్ని సంవత్సరాల అనుభవం ఉండాలి?",
  ```
  after:
  ```
   "q_min_experience": "వెండర్‌కు కనీసం ఎన్ని సంవత్సరాల అనుభవం ఉండాలి?",
  ```

### js/app.js — modified
- 2026-12-26 22:14 IST · `js/app.js` · line 34 (before) → line 34 (after)

  before:
  ```
  function bindSheet(backdrop) {
  ```
  after:
  ```
  const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
  function trapTab(box) {
    return (e) => {
      if (e.key !== 'Tab') return;
      const f = [...box.querySelectorAll(FOCUSABLE)].filter((n) => !n.disabled && n.offsetParent !== null);
      if (!f.length) return;
      const a = f[0]; const z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      else if (!box.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
    };
  }
  ```

- 2026-12-26 22:14 IST · `js/app.js` · line 44 (before) → line 56 (after)

  before:
  ```
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  ```
  after:
  ```
    const trap = trapTab(backdrop);
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else trap(e); };
  ```

- 2026-12-26 22:14 IST · `js/app.js` · line 45 (before) → line 59 (after)

  before:
  ```
  ```
  after:
  ```
    if (initial && typeof initial.focus === 'function') initial.focus();
  ```

- 2026-12-26 22:14 IST · `research/competitors/assindo.md` · NEW file (37 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/kalki-for-home.md` · NEW file (40 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/mighto-ai.md` · NEW file (44 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/ora-concierge.md` · NEW file (45 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/pickle-ai.md` · NEW file (45 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/service-marketplaces.md` · NEW file (48 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/valo.md` · NEW file (38 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:14 IST · `research/competitors/wise-home-wizy.md` · NEW file (42 lines) — before: (did not exist) → after: new file

## 2026-12-26 22:36 IST — commit b7cf070 — message: Updated

### api/sarvam-proxy.js — modified
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 6 (before) → line 6 (after)
  before:
  ```
  //   SUPABASE_ANON_KEY  — public anon key (used with the caller's JWT for RLS-checked reads)
  ```
  after:
  ```
  //   SUPABASE_ANON_KEY  — public anon key (used with the caller's JWT: /auth/v1/user + the quota RPC)
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 8 (before) → line 8 (after)
  before:
  ```
  // Flow: Authorization: Bearer <supabase JWT> → verify user → per-user daily quota (api_usage)
  //       → input size limit → Sarvam call → masked error. No audio or text is stored.
  ```
  after:
  ```
  // Flow: Authorization: Bearer <supabase JWT> → verify user → per-user daily quota (api_usage,
  //       charged by the SECURITY DEFINER RPC consume_api_call) → size limit → Sarvam call → masked error.
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 147 (before) → line 147 (after)
  before:
  ```
  async function readUsage(url, anonKey, token, userId, day) {
    try {
      const res = await supabaseFetch(url, anonKey, token, `/rest/v1/api_usage?user_id=eq.${encodeURIComponent(userId)}&day=eq.${day}&select=calls`);
      if (!res.ok) return 0;
      const rows = await res.json();
      return Array.isArray(rows) && rows[0] ? Number(rows[0].calls) || 0 : 0;
    } catch { return 0; }
  ```
  after:
  ```
  export function quotaFromRow(row, limit = QUOTA_PER_DAY) {
    const r = Array.isArray(row) ? row[0] : row;
    const used = Number(r && r.used) || 0;
    const rawLim = Number(r && r.lim);
    const lim = Number.isFinite(rawLim) && rawLim > 0 ? rawLim : (Number(limit) > 0 ? Number(limit) : QUOTA_PER_DAY);
    return { allowed: !!(r && r.allowed), used, limit: lim, remaining: Math.max(lim - used, 0) };
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 155 (before) → line 154 (after)
  before:
  ```
  
  async function bumpUsage(url, anonKey, token, userId, day, calls) {
  ```
  after:
  ```
  // Charge one call atomically in Postgres (migration 0005): no client write, no race, fails closed.
  async function consumeApiCall(url, anonKey, token, limit = QUOTA_PER_DAY) {
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 158 (before) → line 157 (after)
  before:
  ```
      await supabaseFetch(url, anonKey, token, '/rest/v1/api_usage?on_conflict=user_id,day', {
  ```
  after:
  ```
      const res = await supabaseFetch(url, anonKey, token, '/rest/v1/rpc/consume_api_call', {
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 160 (before) → line 159 (after)
  before:
  ```
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ user_id: userId, day, calls })
  ```
  after:
  ```
        body: JSON.stringify({ p_limit: limit })
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 163 (before) → line 161 (after)
  before:
  ```
    } catch { /* quota bookkeeping must never break a user request */ }
  ```
  after:
  ```
      if (!res.ok) return { allowed: false, used: limit, limit, remaining: 0 };
      return quotaFromRow(await res.json(), limit);
    } catch { return { allowed: false, used: limit, limit, remaining: 0 }; }
  ```
- 2026-12-26 22:36 IST · `api/sarvam-proxy.js` · line 223 (before) → line 223 (after)
  before:
  ```
    // 3) quota — per user per day (IST day)
    const day = istDayString(new Date());
    const used = await readUsage(SUPABASE_URL, SUPABASE_ANON_KEY, token, user.id, day);
    const quota = evaluateQuota(used, QUOTA_PER_DAY);
  ```
  after:
  ```
    // 3) quota — per user per day (IST day). Migration 0005 moved the counter behind a
    //    SECURITY DEFINER RPC so the caller's JWT can no longer reset api_usage; this charges
    //    the call atomically and fails closed (429) if the RPC is unreachable.
    const quota = await consumeApiCall(SUPABASE_URL, SUPABASE_ANON_KEY, token, QUOTA_PER_DAY);
  ```
### js/app.js — modified
- 2026-12-26 22:36 IST · `js/app.js` · line 3 (before) → line 4 (after)
  before:
  ```
  ```
  after:
  ```
  import { localeFor } from './locale.js';
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 115 (before) → line 117 (after)
  before:
  ```
  ```
  after:
  ```
        banner.setAttribute('role', 'status');
        banner.setAttribute('aria-live', 'polite');
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 253 (before) → line 256 (after)
  before:
  ```
    const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  ```
  after:
  ```
    const time = d.toLocaleTimeString(localeFor(), { hour: '2-digit', minute: '2-digit' });
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 255 (before) → line 258 (after)
  before:
  ```
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ' ' + time;
  ```
  after:
  ```
    return d.toLocaleDateString(localeFor(), { day: '2-digit', month: 'short' }) + ' ' + time;
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 440 (before) → line 443 (after)
  before:
  ```
    const close = bindSheet(backdrop);
  ```
  after:
  ```
    const close = bindSheet(backdrop, backdrop.querySelector('#cs-rows input, #cs-rows select, #cs-rows textarea'));
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 546 (before) → line 549 (after)
  before:
  ```
      const wd = x.d.toLocaleDateString(getLang() === 'en' ? 'en-IN' : getLang() === 'hi' ? 'hi-IN' : 'gu-IN', { weekday: 'short' });
  ```
  after:
  ```
      const wd = x.d.toLocaleDateString(localeFor(getLang()), { weekday: 'short' });
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 578 (before) → line 581 (after)
  before:
  ```
    const dateStr = now.toLocaleDateString(getLang() === 'en' ? 'en-IN' : getLang() === 'hi' ? 'hi-IN' : 'gu-IN',
  ```
  after:
  ```
    const dateStr = now.toLocaleDateString(localeFor(getLang()),
  ```
- 2026-12-26 22:36 IST · `js/app.js` · line 794 (before) → line 797 (after)
  before:
  ```
          amount: p.amount || 0, due: p.due_at ? new Date(p.due_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  ```
  after:
  ```
          amount: p.amount || 0, due: p.due_at ? new Date(p.due_at).toLocaleDateString(localeFor(getLang()), { day: '2-digit', month: 'short', year: 'numeric' }) : ''
  ```
### js/commitments.js — modified
- 2026-12-26 22:36 IST · `js/commitments.js` · line 4 (before) → line 5 (after)
  before:
  ```
  ```
  after:
  ```
  import { localeFor } from './locale.js';
  ```
- 2026-12-26 22:36 IST · `js/commitments.js` · line 280 (before) → line 281 (after)
  before:
  ```
    const dueStr = due ? due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  ```
  after:
  ```
    const dueStr = due ? due.toLocaleDateString(localeFor(lang), { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  ```
- 2026-12-26 22:36 IST · `js/export.js` · NEW file (130 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `js/insights.js` · NEW file (243 lines) — before: (did not exist) → after: new file
### js/learning.js — modified
- 2026-12-26 22:36 IST · `js/learning.js` · line 2 (before) → line 3 (after)
  before:
  ```
  ```
  after:
  ```
  import { localeFor } from './locale.js';
  ```
- 2026-12-26 22:36 IST · `js/learning.js` · line 54 (before) → line 55 (after)
  before:
  ```
        return `<div class="item"><div class="item-main"><div class="item-title">${esc(s.lesson_id)}</div><div class="item-sub">${esc(d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }))}</div></div><div class="item-side"><span class="chip">${Number(s.score) || 0}</span></div></div>`;
  ```
  after:
  ```
        return `<div class="item"><div class="item-main"><div class="item-title">${esc(s.lesson_id)}</div><div class="item-sub">${esc(d.toLocaleDateString(localeFor(getLang()), { day: '2-digit', month: 'short' }))}</div></div><div class="item-side"><span class="chip">${Number(s.score) || 0}</span></div></div>`;
  ```
- 2026-12-26 22:36 IST · `js/learning.js` · line 90 (before) → line 91 (after)
  before:
  ```
          <button class="record-btn" id="learn-rec" aria-label="${esc(t('learn_record'))}">🎤</button>
  ```
  after:
  ```
          <button class="record-btn" id="learn-rec" aria-label="${esc(t('mic_record_start'))}">🎤</button>
  ```
- 2026-12-26 22:36 IST · `js/learning.js` · line 110 (before) → line 112 (after)
  before:
  ```
  ```
  after:
  ```
    const setRecLabel = (recording) => recBtn.setAttribute('aria-label', t(recording ? 'mic_record_stop' : 'mic_record_start'));
  ```
- 2026-12-26 22:36 IST · `js/learning.js` · line 118 (before) → line 120 (after)
  before:
  ```
        recBtn.classList.remove('recording'); recBtn.textContent = '🎤';
  ```
  after:
  ```
        recBtn.classList.remove('recording'); recBtn.textContent = '🎤'; setRecLabel(false);
  ```
- 2026-12-26 22:36 IST · `js/learning.js` · line 139 (before) → line 141 (after)
  before:
  ```
        recBtn.classList.add('recording'); recBtn.textContent = '⏹';
  ```
  after:
  ```
        recBtn.classList.add('recording'); recBtn.textContent = '⏹'; setRecLabel(true);
  ```
- 2026-12-26 22:36 IST · `js/locale.js` · NEW file (136 lines) — before: (did not exist) → after: new file
### js/memory.js — modified
- 2026-12-26 22:36 IST · `js/memory.js` · line 10 (before) → line 10 (after)
  before:
  ```
  const SHOP_RE = /(?:મારી|મારો|मेरी|मेरा|my)\s+(દુકાન|ધંધો|દવાખાનું|પાર્લર|shop|store|business|studio)\s*(?:નું નામ|का नाम|named)?\s*([\p{L}\p{M}\d][\p{L}\p{M}\d\s&.'-]{0,40})?/iu;
  const FAMILY_WORDS = /(મમ્મી|પપ્પા|દાદા|દાદી|ભાઈ|બહેન|પત્ની|પતિ|દીકરો|દીકરી|मम्मी|पापा|भाई|बहन|पत्नी|पति|mom|dad|wife|husband|son|daughter)/iu;
  ```
  after:
  ```
  // The shop label must be the actual name: an optional "name is" marker, then a label that
  // ends at a copula or punctuation — never the rest of the predicate.
  const SHOP_RE = /(?:મારી|મારો|મારું|मेरी|मेरा|my)\s+(દુકાન|ધંધો|દવાખાનું|પાર્લર|shop|store|business|studio)\s*(?:નું\s+નામ|का\s+नाम|named|name\s+is)?\s*(?:is|છે|है)?\s*[:=]?\s*([\p{L}\p{M}][\p{L}\p{M}\d\s&.'-]{0,40}?)(?=\s*(?:છે|છ|है)|[.,!।]|$)/iu;
  const NEG_RE = /(?<![\p{L}\p{M}])(?:not|no|never|isn't|wasn't|doesn't|don't|didn't)(?![\p{L}\p{M}])|નથી|नहीं|नही/iu;
  // Indic family words stay suffix-tolerant ("મમ્મીની" must match); Latin needs word boundaries
  // so "reason"/"season" are not a son.
  const FAMILY_WORDS = /(મમ્મી|પપ્પા|દાદા|દાદી|ભાઈ|બહેન|પત્ની|પતિ|દીકરો|દીકરી|मम्मी|पापा|भाई|बहन|पत्नी|पति)/u;
  const FAMILY_EN_RE = /(?<![\p{L}\p{M}])(mom|dad|wife|husband|son|daughter)(?![\p{L}\p{M}])/iu;
  const QUESTION_RE = /[?？]/u;
  const INTERROGATIVE_START_RE = /^\s*(?:do|did|does|can|could|would|will|are|is|was|were|what|when|where|who|which|how|why)\b/iu;
  ```
- 2026-12-26 22:36 IST · `js/memory.js` · line 23 (before) → line 32 (after)
  before:
  ```
  ```
  after:
  ```
    // A question is never a memory fact — never turn "Do you remember…?" into a commitment.
    if (QUESTION_RE.test(s) || INTERROGATIVE_START_RE.test(s)) return out;
  ```
- 2026-12-26 22:36 IST · `js/memory.js` · line 33 (before) → line 43 (after)
  before:
  ```
      let label = clean(shop[2] || '').replace(/\s+(?:છે|છ|है|hai)$/i, '').trim();
      if (!label) label = clean(shop[1]);
      if (label) out.push({ kind: 'business', key: 'business_name', text_value: label, confidence: 0.85 });
  ```
  after:
  ```
      const label = clean(shop[2] || '').replace(/\s+(?:છે|છ|है|hai)$/i, '').trim();
      if (label && !NEG_RE.test(label) && label.split(/\s+/).filter(Boolean).length <= 4) {
        out.push({ kind: 'business', key: 'business_name', text_value: label, confidence: 0.85 });
      }
  ```
- 2026-12-26 22:36 IST · `js/memory.js` · line 38 (before) → line 49 (after)
  before:
  ```
    if (FAMILY_WORDS.test(s)) {
      const person = s.match(FAMILY_WORDS)[1];
      if (person) out.push({ kind: 'household', key: 'person', text_value: person, confidence: 0.6 });
  ```
  after:
  ```
    // One household key per person, so one family member never overwrites another.
    const persons = new Set();
    for (const re of [FAMILY_WORDS, FAMILY_EN_RE]) {
      for (const m of s.matchAll(new RegExp(re.source, `${re.flags}g`))) if (m[1]) persons.add(m[1]);
    }
    for (const person of persons) {
      out.push({ kind: 'household', key: `household:person:${person.toLowerCase()}`, text_value: person, confidence: 0.6 });
  ```
- 2026-12-26 22:36 IST · `js/notify.js` · NEW file (104 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `js/receipt.js` · NEW file (503 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `js/recurrence.js` · NEW file (155 lines) — before: (did not exist) → after: new file
### js/reminders.js — modified
- 2026-12-26 22:36 IST · `js/reminders.js` · line 2 (before) → line 2 (after)
  before:
  ```
  // A task with a due date gets one reminder at that time; the dashboard shows what is due.
  ```
  after:
  ```
  // A task or a payment with a due date gets one reminder at that time; the dashboard shows what is due.
  ```
- 2026-12-26 22:36 IST · `js/reminders.js` · line 6 (before) → line 6 (after)
  before:
  ```
  // Build the reminder rows for newly saved commitments (tasks with a due date only).
  export function remindersForCommitments(rows, now = new Date()) {
    const out = [];
    for (const r of rows || []) {
      if (!r || r.kind !== 'task' || !r.due_at) continue;
      const at = new Date(r.due_at);
      if (Number.isNaN(at.getTime())) continue;
      if (at.getTime() < now.getTime() - 24 * 3600 * 1000) continue; // a long-past task needs no ping
      out.push({
        workspace_id: r.workspace_id,
  ```
  after:
  ```
  // Build one reminder row for a commitment (a task, or a payment) that has a due date.
  export function reminderFor(row, now = new Date()) {  // task, or a payment, with a due date
    if (!row || !row.id || !row.due_at || (row.kind !== 'task' && row.kind !== 'payment')) return null;
    const at = new Date(row.due_at);
    if (Number.isNaN(at.getTime()) || at.getTime() < now.getTime() - 24 * 3600 * 1000) return null; // long-past needs no ping
    return {
      workspace_id: row.workspace_id,
      commitment_id: row.id,
      title: String(row.title || 'કામ').slice(0, 120),
      remind_at: at.toISOString(),
  ```
- 2026-12-26 22:36 IST · `js/reminders.js` · line 25 (before) → line 21 (after)
  before:
  ```
  ```
  after:
  ```
  // Build the reminder rows for newly saved commitments.
  export const remindersForCommitments = (rows, now = new Date()) => (rows || []).map((r) => reminderFor(r, now)).filter(Boolean);
  
  // The still-open reminders (scheduled or snoozed) of one commitment — used to cancel them when
  // the task is marked done. Returns [] for a missing id, so a null commitment_id never matches.
  export const openRemindersFor = (list, id) => !id ? [] : (list || []).filter((r) => r.commitment_id === id && (r.status === 'scheduled' || r.status === 'snoozed'));
  
  ```
- 2026-12-26 22:36 IST · `js/reminders.js` · line 43 (before) → line 46 (after)
  before:
  ```
  ```
  after:
  ```
  // Snoozing moves remind_at forward but keeps the first remind_at in original_remind_at (set once,
  // so a second snooze does not overwrite the original time).
  ```
- 2026-12-26 22:36 IST · `js/reminders.js` · line 45 (before) → line 49 (after)
  before:
  ```
    return { ...reminder, status: 'snoozed', remind_at: new Date(now.getTime() + minutes * 60000).toISOString() };
  ```
  after:
  ```
    return { ...reminder, status: 'snoozed',
      original_remind_at: reminder.original_remind_at || reminder.remind_at, // set once
      remind_at: new Date(now.getTime() + minutes * 60000).toISOString() };
  ```
- 2026-12-26 22:36 IST · `js/reports.js` · NEW file (179 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `js/search.js` · NEW file (298 lines) — before: (did not exist) → after: new file
### js/service.js — modified
- 2026-12-26 22:36 IST · `js/service.js` · line 5 (before) → line 5 (after)
  before:
  ```
  import { t } from './i18n.js';
  ```
  after:
  ```
  import { t, getLang } from './i18n.js';
  import { localeFor } from './locale.js';
  ```
- 2026-12-26 22:36 IST · `js/service.js` · line 24 (before) → line 25 (after)
  before:
  ```
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  ```
  after:
  ```
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(localeFor(getLang()), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  ```
### js/supabase.js — modified
- 2026-12-26 22:36 IST · `js/supabase.js` · line 273 (before) → line 273 (after)
  before:
  ```
          let q = c.from('memory_items').select('id').eq('workspace_id', wsId).eq('kind', it.kind).eq('key', it.key);
          q = userId ? q.eq('user_id', userId) : q.is('user_id', null);
          const { data: found } = await q.limit(1);
          if (found && found.length) {
            const { error } = await c.from('memory_items').update(row).eq('id', found[0].id);
  ```
  after:
  ```
          const findId = async () => {
            let q = c.from('memory_items').select('id').eq('workspace_id', wsId).eq('kind', it.kind).eq('key', it.key);
            q = userId ? q.eq('user_id', userId) : q.is('user_id', null);
            const { data } = await q.limit(1);
            return data && data.length ? data[0].id : null;
          };
          const id = await findId();
          if (id) {
            const { error } = await c.from('memory_items').update(row).eq('id', id);
  ```
- 2026-12-26 22:36 IST · `js/supabase.js` · line 281 (before) → line 285 (after)
  before:
  ```
            if (error) throw error;
  ```
  after:
  ```
            if (error && error.code === '23505') {          // lost the race to a concurrent writer
              const raced = await findId();
              if (!raced) throw error;
              const { error: retryErr } = await c.from('memory_items').update(row).eq('id', raced);
              if (retryErr) throw retryErr;
            } else if (error) throw error;
  ```
### manifest.json — modified
- 2026-12-26 22:36 IST · `manifest.json` · line 1 (before) → line 2 (after)
  before:
  ```
  ```
  after:
  ```
    "id": "/dashboard.html",
  ```
- 2026-12-26 22:36 IST · `manifest.json` · line 14 (before) → line 15 (after)
  before:
  ```
      { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
      { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ```
  after:
  ```
      {
        "src": "icons/icon-192.png",
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": "icons/icon-512.png",
        "sizes": "512x512",
        "type": "image/png",
  ```
- 2026-12-26 22:36 IST · `manifest.json` · line 17 (before) → line 40 (after)
  before:
  ```
  }
  ```
  after:
  ```
  }
  ```
### service-worker.js — modified
- 2026-12-26 22:36 IST · `service-worker.js` · line 9 (before) → line 10 (after)
  before:
  ```
  ```
  after:
  ```
    '/js/reports.js', '/js/insights.js', '/js/export.js', '/js/search.js',
    '/js/recurrence.js', '/js/receipt.js', '/js/notify.js', '/js/locale.js',
  ```
- 2026-12-26 22:36 IST · `service-worker.js` · line 41 (before) → line 43 (after)
  before:
  ```
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
  ```
  after:
  ```
          if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }  // never cache a 404/5xx page
  ```
- 2026-12-26 22:36 IST · `service-worker.js` · line 44 (before) → line 45 (after)
  before:
  ```
        }).catch(() => caches.match('/dashboard.html')))
  ```
  after:
  ```
        }).catch(() => caches.match(url.pathname).then((page) => page || caches.match('/dashboard.html'))))
  ```
- 2026-12-26 22:36 IST · `service-worker.js` · line 52 (before) → line 53 (after)
  before:
  ```
      }))
  ```
  after:
  ```
      }).catch(() => new Response('', { status: 504, statusText: 'OFFLINE' })))
  ```
- 2026-12-26 22:36 IST · `supabase/migrations/0005_quota_guard.sql` · NEW file (77 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `supabase/migrations/0006_engine_tenant_guard.sql` · NEW file (206 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `supabase/migrations/0007_reminder_guards.sql` · NEW file (28 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/export.test.js` · NEW file (140 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-commitments.test.js` · NEW file (337 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-expenses.test.js` · NEW file (251 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-i18n.test.js` · NEW file (156 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-memory.test.js` · NEW file (331 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-reminders.test.js` · NEW file (233 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-security.test.js` · NEW file (389 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/extra-service-engine.test.js` · NEW file (394 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/insights.test.js` · NEW file (204 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/locale.test.js` · NEW file (142 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/memory.extra.test.js` · NEW file (24 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/notify.test.js` · NEW file (213 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/receipt.test.js` · NEW file (304 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/recurrence.test.js` · NEW file (215 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/reports.test.js` · NEW file (201 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:36 IST · `tests/search.test.js` · NEW file (390 lines) — before: (did not exist) → after: new file

## 2026-12-26 22:37 IST — commit cb0ba01 — message: Updated

- 2026-12-26 22:37 IST · `tests/extra-modules-smoke.test.js` · NEW file (303 lines) — before: (did not exist) → after: new file

## 2026-12-26 22:57 IST — commit 4fd46a0 — message: Updated

What: README.md gets the permanent 'Copyright and Ownership' block at the end (Krish Sangani, original repo link, licence, attribution, third-party, no endorsement); guard test tests/readme-footer.test.js + tests/readme-footer.txt keeps the block exact at the end.

Why: owner asked for the copyright block at the end of README, to remain unchanged forever.

### README.md — modified
- 2026-12-26 22:57 IST · `README.md` · line 111 (before) → line 112 (after)
  before:
  ```
  ```
  after:
  ```
  
  
  ---
  
  ## Copyright and Ownership
  
  **DailySarvam — Original Project by Krish Sangani**
  
  Copyright © 2026 Krish Sangani. All rights reserved, subject to the project licence.
  
  Original Repository:  
  [https://github.com/krishsangani8628/DailySarvam_DS](https://github.com/krishsangani8628/DailySarvam_DS)
  
  ### Project Ownership
  
  DailySarvam is an independently developed project. Original code, implementations, documentation and other original materials created by Krish Sangani remain protected by applicable copyright laws.
  
  ### Licence
  
  This project uses the DailySarvam Public Fork & Attribution Licence v1.0.
  
  Public forking and modification are permitted only subject to the terms in the LICENSE file.
  
  ### Attribution
  
  Derivative projects and authorised commercial deployments must preserve the original project attribution and source repository reference as required by the licence.
  
  ### Third-Party Components
  
  Third-party libraries, tools, APIs, models and other external components retain their respective licences and ownership rights.
  ```
- 2026-12-26 22:57 IST · `tests/readme-footer.test.js` · NEW file (16 lines) — before: (did not exist) → after: new file
- 2026-12-26 22:57 IST · `tests/readme-footer.txt` · NEW file (34 lines) — before: (did not exist) → after: new file

## 2026-12-26 23:02 IST — commit 67f3396 — message: Updated

- 2026-12-26 23:02 IST · `CONTRIBUTORS.md` · NEW file (21 lines)
- 2026-12-26 23:02 IST · `COPYRIGHT.md` · NEW file (41 lines)
- 2026-12-26 23:02 IST · `LICENSE` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `NOTICE.md` · NEW file (25 lines)
- 2026-12-26 23:02 IST · `README.md` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `THIRD_PARTY_NOTICES.md` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `api/sarvam-proxy.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `api/vendor_search.py` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `business.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `css/dashboard.css` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `css/mobile.css` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `css/style.css` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `dashboard.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `family.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `index.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/app.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/commitments.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/config.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/expenses.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/export.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/i18n.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/insights.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/learning.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/locale.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/memory.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/notify.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/receipt.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/recurrence.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/reminders.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/reports.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/sarvam.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/search.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/service-engine.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/service.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/supabase.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/voice.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `js/workspace.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `learn.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `money.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `more.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `organisation.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `package.json` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `service-worker.js` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `service.html` · modified (copyright/licence header or licence text)
- 2026-12-26 23:02 IST · `tests/licence.test.js` · NEW file (47 lines)

## 2026-12-26 23:02 IST — commit 8a77f17 — message: Updated

- 2026-12-26 23:02 IST · `THIRD_PARTY_NOTICES.md` · modified (copyright/licence header or licence text)

## 2026-12-26 23:36 IST — commit eb39ea3 — message: Updated

What: new reports.html page + js/reports-ui.js — weekly/monthly report (tasks, spending by category, payments, vendor funnel, learning trend), insights cards, global search box, JSON/CSV export buttons, local-notification switch; 28 new i18n keys in all 11 languages; reports link in the side-nav and the More page; service worker v9.

Why: MODE=BUILD — wire the 8 new modules into the UI (first page using reports/insights/search/export/notify/locale).

### README.md — modified
- 2026-12-26 23:36 IST · `README.md` · line 57 (before) → line 57 (after)
  before:
  ```
  - Every language file has the same 241 keys; `tests/i18n.test.js` fails if a language misses a key,
  ```
  after:
  ```
  - Every language file has the same 269 keys; `tests/i18n.test.js` fails if a language misses a key,
  ```
- 2026-12-26 23:36 IST · `i18n/bn.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/en.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/gu.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/hi.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/kn.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/ml.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/mr.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/or.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/pa.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/ta.json` · modified (28 new keys added)
- 2026-12-26 23:36 IST · `i18n/te.json` · modified (28 new keys added)
### js/app.js — modified
- 2026-12-26 23:36 IST · `js/app.js` · line 191 (before) → line 191 (after)
  before:
  ```
        <nav class="side-nav" aria-label="${esc(t('nav_main'))}">${navLinks().join('')}<a href="service.html" data-nav="service">${esc(t('nav_service'))}</a></nav>`;
  ```
  after:
  ```
        <nav class="side-nav" aria-label="${esc(t('nav_main'))}">${navLinks().join('')}<a href="service.html" data-nav="service">${esc(t('nav_service'))}</a><a href="reports.html" data-nav="reports">${esc(t('rep_title'))}</a></nav>`;
  ```
- 2026-12-26 23:36 IST · `js/reports-ui.js` · NEW file (158 lines)
### js/workspace.js — modified
- 2026-12-26 23:36 IST · `js/workspace.js` · line 206 (before) → line 207 (after)
  before:
  ```
  ```
  after:
  ```
      <section class="card section">
        <div class="row-between"><h2>${esc(t('rep_title'))}</h2><a class="btn btn-sm" href="reports.html">${esc(t('rep_title'))}</a></div>
      </section>
  
  ```
- 2026-12-26 23:36 IST · `reports.html` · NEW file (37 lines)
### service-worker.js — modified
- 2026-12-26 23:36 IST · `service-worker.js` · line 8 (before) → line 8 (after)
  before:
  ```
  const VERSION = 'ds-shell-v8';
  ```
  after:
  ```
  const VERSION = 'ds-shell-v9';
  ```
- 2026-12-26 23:36 IST · `service-worker.js` · line 17 (before) → line 17 (after)
  before:
  ```
    '/js/recurrence.js', '/js/receipt.js', '/js/notify.js', '/js/locale.js',
  ```
  after:
  ```
    '/js/recurrence.js', '/js/receipt.js', '/js/notify.js', '/js/locale.js', '/js/reports-ui.js', '/reports.html',
  ```

## 2026-12-26 23:44 IST — commit 8cf049b — message: Updated

What: UI wiring for the new modules — money page insights card (js/insights.js), dashboard search card (js/search.js), dashboard notification for due reminders (js/notify.js), repeat selector in the confirm sheet (js/recurrence.js), More page export buttons (js/export.js) + repeat in the task form; 6 new i18n keys (rec_*) in 11 languages; proxy adds doc_extract (Document AI), dictate, decisions (Prism) actions.

Why: MODE=BUILD — continue wiring every new module into the UI, no filtering.

### README.md — modified
- 2026-12-26 23:44 IST · `README.md` · line 57 (before) → line 57 (after)
  before:
  ```
  - Every language file has the same 269 keys; `tests/i18n.test.js` fails if a language misses a key,
  ```
  after:
  ```
  - Every language file has the same 275 keys; `tests/i18n.test.js` fails if a language misses a key,
  ```
### api/sarvam-proxy.js — modified
- 2026-12-26 23:44 IST · `api/sarvam-proxy.js` · line 17 (before) → line 17 (after)
  before:
  ```
  export const ALLOWED_ACTIONS = ['stt', 'extract', 'tts', 'translate', 'feedback', 'draft', 'embed'];
  ```
  after:
  ```
  export const ALLOWED_ACTIONS = ['stt', 'extract', 'tts', 'translate', 'feedback', 'draft', 'embed', 'doc_extract', 'dictate', 'decisions'];
  ```
- 2026-12-26 23:44 IST · `api/sarvam-proxy.js` · line 32 (before) → line 33 (after)
  before:
  ```
  ```
  after:
  ```
  const DOC_AI_MODEL = 'sarvam-vision-v1';                // Document AI extract (Sarvam Vision), receipt fields
  const DICTATE_MODEL = 'dictate-v1-2026-11-05';          // Dictate clip → text
  const PRISM_MODEL = 'sarvam-prism';                     // Decisions API (systemone), question types noul / choice / score
  ```
- 2026-12-26 23:44 IST · `api/sarvam-proxy.js` · line 86 (before) → line 88 (after)
  before:
  ```
  
  ```
  after:
  ```
  ```
- 2026-12-26 23:44 IST · `api/sarvam-proxy.js` · line 100 (before) → line 101 (after)
  before:
  ```
  
  ```
  after:
  ```
  ```
- 2026-12-26 23:44 IST · `i18n/bn.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/en.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/gu.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/hi.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/kn.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/ml.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/mr.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/or.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/pa.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/ta.json` · modified (rec_* keys added)
- 2026-12-26 23:44 IST · `i18n/te.json` · modified (rec_* keys added)
### js/app.js — modified
- 2026-12-26 23:44 IST · `js/app.js` · line 16 (before) → line 17 (after)
  before:
  ```
  ```
  after:
  ```
  import { buildInsights } from './insights.js';
  import { searchAll } from './search.js';
  import { isSupported, notifyDue } from './notify.js';
  ```
- 2026-12-26 23:44 IST · `js/app.js` · line 24 (before) → line 28 (after)
  before:
  ```
  ```
  after:
  ```
  // Reminders already shown as a system notification this session (notifyDue skips them).
  const notifiedReminders = new Set();
  ```
- 2026-12-26 23:44 IST · `js/app.js` · line 413 (before) → line 419 (after)
  before:
  ```
  ```
  after:
  ```
    const repeatOptions = (sel) => [['', 'rec_none'], ['daily', 'rec_daily'], ['weekly', 'rec_weekly'], ['monthly', 'rec_monthly']].map(([v, k]) =>
      `<option value="${v}" ${v === (sel || '') ? 'selected' : ''}>${esc(t(k))}</option>`).join('');
  ```
- 2026-12-26 23:44 IST · `js/app.js` · line 426 (before) → line 433 (after)
  before:
  ```
        <label class="field"><span>${esc(t('category'))}</span><select data-f="category">${catOptions(r.category || 'other')}</select></label>
  ```
  after:
  ```
        <div class="sheet-grid">
          <label class="field"><span>${esc(t('category'))}</span><select data-f="category">${catOptions(r.category || 'other')}</select></label>
          <label class="field"><span>${esc(t('rec_label'))}</span><select data-f="repeat">${repeatOptions(r.repeat || '')}</select></label>
        </div>
  ```
### js/workspace.js — modified
- 2026-12-26 23:44 IST · `js/workspace.js` · line 12 (before) → line 13 (after)
  before:
  ```
  ```
  after:
  ```
  import { buildExport, expensesToCsv, downloadText } from './export.js';
  ```
- 2026-12-26 23:44 IST · `js/workspace.js` · line 30 (before) → line 32 (after)
  before:
  ```
  ```
  after:
  ```
  // Recurrence labels live in i18n as rec_none / rec_daily / rec_weekly / rec_monthly
  // (plus rec_label for the field caption); fall back to the key-free English word if a
  // language file has not been updated yet.
  function recText(kind) {
  ```
- 2026-12-26 23:44 IST · `js/workspace.js` · line 101 (before) → line 113 (after)
  before:
  ```
  ```
  after:
  ```
          <label class="field"><span>${esc(recText('label'))}</span>
            <select name="repeat">
              <option value="">${esc(recText('none'))}</option>
              <option value="daily">${esc(recText('daily'))}</option>
  ```
- 2026-12-26 23:44 IST · `js/workspace.js` · line 124 (before) → line 143 (after)
  before:
  ```
  ```
  after:
  ```
      const dueDate = f.due.value ? new Date(f.due.value) : null;
      const repeat = f.repeat.value;
      const meta = {};
      if (repeat === 'daily' || repeat === 'weekly' || repeat === 'monthly') {
  ```

## 2026-12-27 16:17 IST — commit 037eff2 — message: Updated

### .env.example — modified

- 2026-12-27 16:17 IST · `.env.example` · line 1 (before) → line 1 (after)

  before:
  ```
# DailySarvam — environment variable NAMES only. Real values go in the Vercel dashboard
# (Project → Settings → Environment Variables). Never commit real values.
  ```
  after:
  ```
# DailySarvam — environment variable NAMES only (safe empty placeholders).
# Real values go in local .env (gitignored) or the deployment provider's secret manager.
# Never commit real secrets.
  ```

- 2026-12-27 16:17 IST · `.env.example` · line 4 (before) → line 5 (after)

  before:
  ```
# Sarvam API key — server-side only, read only by api/sarvam-proxy.js
  ```
  after:
  ```
# App (recommended defaults: APP_ENV=development, APP_NAME=DailySarvam, LOG_LEVEL=INFO)
APP_ENV=
APP_NAME=
PUBLIC_BASE_URL=
FRONTEND_ORIGIN=
CORS_ALLOWED_ORIGINS=
LOG_LEVEL=

# Session / security - generate strong random values locally
GUEST_SESSION_SIGNING_SECRET=
APP_ENCRYPTION_KEY=
COOKIE_SECURE=
GUEST_SESSION_TTL_HOURS=

# Neon PostgreSQL
DATABASE_URL=
DATABASE_DIRECT_URL=
DB_POOL_SIZE=
DB_MAX_OVERFLOW=

  ```

- 2026-12-27 16:17 IST · `.env.example` · line 5 (before) → line 32 (after)

  before:
  ```

  ```
  after:
  ```
SARVAM_API_BASE_URL=
SARVAM_VOICE_API_BASE_URL=

# Sarvam Voice Agents workspace/app
SARVAM_ORG_ID=
SARVAM_WORKSPACE_ID=
SARVAM_VOICE_AGENT_APP_ID=
SARVAM_VOICE_AGENT_APP_VERSION=
SARVAM_TELEPHONY_CONNECTION_ID=
SARVAM_AGENT_PHONE_NUMBER=
SARVAM_VOICE_SESSION_CONFIG_ID=
SARVAM_WEBHOOK_SHARED_SECRET=
  ```

- 2026-12-27 16:17 IST · `.env.example` · line 7 (before) → line 45 (after)

  before:
  ```
# Supabase project URL and public anon key (also needed in js/config.js for the browser)
  ```
  after:
  ```
# Search and maps (select actual providers after terms/cost review)
SERVICE_SEARCH_PROVIDER=
SERVICE_SEARCH_API_KEY=
MAPS_PROVIDER=
MAPS_API_KEY=

# Private S3-compatible object storage (e.g. R2)
OBJECT_STORAGE_ENDPOINT=
OBJECT_STORAGE_BUCKET=
OBJECT_STORAGE_REGION=
OBJECT_STORAGE_ACCESS_KEY_ID=
OBJECT_STORAGE_SECRET_ACCESS_KEY=
OBJECT_STORAGE_PUBLIC_BASE_URL=

# Optional provider connectors - only add if actually integrated
GOOGLE_CALENDAR_CLIENT_ID=
GOOGLE_CALENDAR_CLIENT_SECRET=
EMAIL_PROVIDER_API_KEY=
SMS_PROVIDER_API_KEY=
TELEPHONY_PROVIDER_ACCOUNT_ID=
  ```

- 2026-12-27 16:17 IST · `.env.example` · line 10 (before) → line 77 (after)

  before:
  ```

# NOTE: SUPABASE_SERVICE_ROLE_KEY is NOT used anywhere and must never be added.
  ```
  after:
  ```
QUOTA_PER_DAY=
DEFAULT_LANG=
  ```

### .gitignore — modified

- 2026-12-27 16:17 IST · `.gitignore` · line 3 (before) → line 4 (after)

  before:
  ```

  ```
  after:
  ```
.env*
!.env.example
  ```

- 2026-12-27 16:17 IST · `.gitignore` · line 7 (before) → line 10 (after)

  before:
  ```

  ```
  after:
  ```
*.pyo
.pytest_cache/
.ruff_cache/
.venv/
venv/
*.egg-info/
  ```

- 2026-12-27 16:17 IST · `.gitignore` · line 9 (before) → line 17 (after)

  before:
  ```
.env*
  ```
  after:
  ```
playwright-report/
test-results/
commit.md
ARCHITECTURE.md
architecture.md
  ```

### AGENTS.md — NEW file (20 lines)

### SKILL.md — NEW file (2123 lines)

### alembic.ini — NEW file (36 lines)

### architecture.md — untracked from git (moved to private/KB)

### backend/__init__.py — NEW file (5 lines)

### backend/app/__init__.py — NEW file (5 lines)

### backend/app/api/__init__.py — NEW file (5 lines)

### backend/app/api/v1/__init__.py — NEW file (5 lines)

### backend/app/api/v1/bookings_and_web.py — NEW file (237 lines)

### backend/app/api/v1/complaints.py — NEW file (152 lines)

### backend/app/api/v1/documents_and_medical.py — NEW file (276 lines)

### backend/app/api/v1/health.py — NEW file (45 lines)

### backend/app/api/v1/intake.py — NEW file (568 lines)

### backend/app/api/v1/integrations.py — NEW file (72 lines)

### backend/app/api/v1/locations.py — NEW file (112 lines)

### backend/app/api/v1/profile_and_actions.py — NEW file (234 lines)

### backend/app/api/v1/router.py — NEW file (43 lines)

### backend/app/api/v1/services_and_calls.py — NEW file (224 lines)

### backend/app/api/v1/sessions.py — NEW file (216 lines)

### backend/app/api/v1/voice.py — NEW file (55 lines)

### backend/app/api/v1/voice_tools.py — NEW file (230 lines)

### backend/app/api/v1/webhooks.py — NEW file (39 lines)

### backend/app/api/v1/workspaces_and_finance.py — NEW file (430 lines)

### backend/app/config.py — NEW file (230 lines)

### backend/app/core/__init__.py — NEW file (5 lines)

### backend/app/core/action_router.py — NEW file (32 lines)

### backend/app/core/batch_planner.py — NEW file (107 lines)

### backend/app/core/batch_reconciler.py — NEW file (140 lines)

### backend/app/core/clarification.py — NEW file (22 lines)

### backend/app/core/clarification_queue.py — NEW file (46 lines)

### backend/app/core/errors.py — NEW file (63 lines)

### backend/app/core/idempotency.py — NEW file (64 lines)

### backend/app/core/intake_orchestrator.py — NEW file (218 lines)

### backend/app/core/location_resolver.py — NEW file (34 lines)

### backend/app/core/logging.py — NEW file (84 lines)

### backend/app/core/memory.py — NEW file (84 lines)

### backend/app/core/observability.py — NEW file (44 lines)

### backend/app/core/orchestrator.py — NEW file (91 lines)

### backend/app/core/outbox.py — NEW file (34 lines)

### backend/app/core/permissions.py — NEW file (44 lines)

### backend/app/core/problem_decomposer.py — NEW file (312 lines)

### backend/app/core/redis_client.py — NEW file (74 lines)

### backend/app/core/relation_resolver.py — NEW file (96 lines)

### backend/app/core/risk_policy.py — NEW file (72 lines)

### backend/app/core/security.py — NEW file (100 lines)

### backend/app/core/state_machine.py — NEW file (81 lines)

### backend/app/core/urgency_triage.py — NEW file (66 lines)

### __init__.py b/backend/app/db/__init__.py — NEW file (0 lines)

### migrations/env.py b/backend/app/db/migrations/env.py — NEW file (0 lines)

### migrations/script.py.mako b/backend/app/db/migrations/script.py.mako — NEW file (0 lines)

### migrations/versions/0001_initial_dailysarvam.py b/backend/app/db/migrations/versions/0001_initial_dailysarvam.py — NEW file (0 lines)

### models/__init__.py b/backend/app/db/models/__init__.py — NEW file (0 lines)

### models/base.py b/backend/app/db/models/base.py — NEW file (0 lines)

### models/conversation.py b/backend/app/db/models/conversation.py — NEW file (0 lines)

### models/documents.py b/backend/app/db/models/documents.py — NEW file (0 lines)

### models/execution.py b/backend/app/db/models/execution.py — NEW file (0 lines)

### models/identity.py b/backend/app/db/models/identity.py — NEW file (0 lines)

### models/intake.py b/backend/app/db/models/intake.py — NEW file (0 lines)

### models/operations.py b/backend/app/db/models/operations.py — NEW file (0 lines)

### models/service.py b/backend/app/db/models/service.py — NEW file (0 lines)

### models/workspace_domains.py b/backend/app/db/models/workspace_domains.py — NEW file (0 lines)

### session.py b/backend/app/db/session.py — NEW file (0 lines)

### backend/app/dependencies.py — NEW file (80 lines)

### backend/app/integrations/__init__.py — NEW file (5 lines)

### backend/app/integrations/provider_registry.py — NEW file (47 lines)

### backend/app/integrations/sarvam/__init__.py — NEW file (5 lines)

### backend/app/integrations/sarvam/analytics.py — NEW file (31 lines)

### backend/app/integrations/sarvam/chat.py — NEW file (57 lines)

### backend/app/integrations/sarvam/client.py — NEW file (106 lines)

### backend/app/integrations/sarvam/creative.py — NEW file (37 lines)

### backend/app/integrations/sarvam/dictate.py — NEW file (40 lines)

### backend/app/integrations/sarvam/document_ai.py — NEW file (75 lines)

### backend/app/integrations/sarvam/embeddings.py — NEW file (45 lines)

### backend/app/integrations/sarvam/managed_agents.py — NEW file (28 lines)

### backend/app/integrations/sarvam/outbound_calls.py — NEW file (65 lines)

### backend/app/integrations/sarvam/prism.py — NEW file (40 lines)

### backend/app/integrations/sarvam/speech.py — NEW file (60 lines)

### backend/app/integrations/sarvam/translate.py — NEW file (81 lines)

### backend/app/integrations/sarvam/tts.py — NEW file (69 lines)

### backend/app/integrations/sarvam/voice_agents.py — NEW file (49 lines)

### backend/app/integrations/sarvam/webhooks.py — NEW file (131 lines)

### backend/app/integrations/storage/__init__.py — NEW file (10 lines)

### backend/app/integrations/storage/s3.py — NEW file (63 lines)

### backend/app/main.py — NEW file (78 lines)

### backend/app/modules/__init__.py — NEW file (5 lines)

### backend/app/modules/booking/adapter.py — NEW file (95 lines)

### backend/app/modules/browser_automation/base.py — NEW file (140 lines)

### backend/app/modules/intake/__init__.py — NEW file (5 lines)

### backend/app/modules/intake/events.py — NEW file (33 lines)

### backend/app/modules/intake/repository.py — NEW file (32 lines)

### backend/app/modules/intake/schemas.py — NEW file (108 lines)

### backend/app/modules/intake/service.py — NEW file (11 lines)

### backend/app/modules/locations/__init__.py — NEW file (5 lines)

### backend/app/modules/locations/schemas.py — NEW file (53 lines)

### backend/app/modules/locations/service.py — NEW file (130 lines)

### backend/app/modules/locations/vault.py — NEW file (108 lines)

### backend/app/modules/planning/__init__.py — NEW file (5 lines)

### backend/app/modules/planning/dependencies.py — NEW file (31 lines)

### backend/app/modules/planning/service.py — NEW file (11 lines)

### backend/app/schemas/__init__.py — NEW file (5 lines)

### backend/app/schemas/bookings.py — NEW file (77 lines)

### backend/app/schemas/common.py — NEW file (22 lines)

### backend/app/schemas/services.py — NEW file (29 lines)

### backend/app/services/booking_service.py — NEW file (135 lines)

### backend/app/services/sequential_call_service.py — NEW file (84 lines)

### backend/app/services/vendor_discovery_service.py — NEW file (141 lines)

### backend/app/workers/__init__.py — NEW file (5 lines)

### backend/app/workers/call_worker.py — NEW file (60 lines)

### backend/app/workers/domain_workers.py — NEW file (79 lines)

### backend/app/workers/main.py — NEW file (42 lines)

### backend/app/workers/outbox_worker.py — NEW file (38 lines)

### commit.md — untracked from git (moved to private/KB)

### deployment/Dockerfile.api — NEW file (8 lines)

### deployment/Dockerfile.worker — NEW file (7 lines)

### deployment/deploy-checklist.md — NEW file (14 lines)

### deployment/vercel.json — NEW file (20 lines)

### docs/API-ROUTES.md — NEW file (11 lines)

### docs/DATA-MODEL.md — NEW file (8 lines)

### docs/DEMO-SCRIPT.md — NEW file (7 lines)

### docs/OPERATIONS.md — NEW file (7 lines)

### docs/PROVIDER-ADAPTERS.md — NEW file (6 lines)

### docs/SARVAM-CONNECTIONS.md — NEW file (7 lines)

### docs/SECURITY-AND-PRIVACY.md — NEW file (7 lines)

### frontend/assets/brand/dailysarvam-mark.svg — NEW file (6 lines)

### frontend/assets/patola/border-repeat.svg — NEW file (8 lines)

### frontend/assets/patola/diamond-grid.svg — NEW file (7 lines)

### frontend/assets/patola/navratna-star.svg — NEW file (5 lines)

### frontend/assets/patola/parrot-flower.svg — NEW file (6 lines)

### frontend/css/accessibility.css — NEW file (21 lines)

### frontend/css/base.css — NEW file (28 lines)

### frontend/css/components.css — NEW file (92 lines)

### frontend/css/layout.css — NEW file (42 lines)

### frontend/css/modules.css — NEW file (19 lines)

### frontend/css/responsive.css — NEW file (27 lines)

### frontend/css/theme-patola.css — NEW file (40 lines)

### frontend/css/theme-sarvam.css — NEW file (14 lines)

### frontend/css/tokens.css — NEW file (55 lines)

### frontend/index.html — NEW file (39 lines)

### frontend/js/app.js — NEW file (237 lines)

### frontend/js/components/approval-dialog.js — NEW file (20 lines)

### frontend/js/components/empty-state.js — NEW file (10 lines)

### frontend/js/components/header.js — NEW file (29 lines)

### frontend/js/components/sidebar.js — NEW file (15 lines)

### frontend/js/components/status-timeline.js — NEW file (10 lines)

### frontend/js/components/voice-orb.js — NEW file (23 lines)

### frontend/js/config.js — NEW file (28 lines)

### frontend/js/core/api-client.js — NEW file (43 lines)

### frontend/js/core/error-ui.js — NEW file (11 lines)

### frontend/js/core/event-bus.js — NEW file (20 lines)

### frontend/js/core/guest-session.js — NEW file (100 lines)

### frontend/js/core/permissions-ui.js — NEW file (14 lines)

### frontend/js/core/progress-ui.js — NEW file (14 lines)

### frontend/js/core/router.js — NEW file (28 lines)

### frontend/js/core/state-store.js — NEW file (25 lines)

### frontend/js/intake/batch-progress.js — NEW file (23 lines)

### frontend/js/intake/batch-review.js — NEW file (59 lines)

### frontend/js/intake/clarification-panel.js — NEW file (33 lines)

### frontend/js/intake/evidence-viewer.js — NEW file (15 lines)

### frontend/js/intake/item-editor.js — NEW file (15 lines)

### frontend/js/intake/location-selector.js — NEW file (15 lines)

### frontend/js/modules/appointments.js — NEW file (20 lines)

### frontend/js/modules/bookings.js — NEW file (18 lines)

### frontend/js/modules/business.js — NEW file (10 lines)

### frontend/js/modules/calls.js — NEW file (13 lines)

### frontend/js/modules/commitments.js — NEW file (10 lines)

### frontend/js/modules/complaints.js — NEW file (18 lines)

### frontend/js/modules/dashboard.js — NEW file (33 lines)

### frontend/js/modules/documents.js — NEW file (10 lines)

### frontend/js/modules/family.js — NEW file (17 lines)

### frontend/js/modules/finance.js — NEW file (21 lines)

### frontend/js/modules/followups.js — NEW file (10 lines)

### frontend/js/modules/learning.js — NEW file (17 lines)

### frontend/js/modules/medical.js — NEW file (18 lines)

### frontend/js/modules/memory.js — NEW file (28 lines)

### frontend/js/modules/requests.js — NEW file (20 lines)

### frontend/js/modules/service-workboard.js — NEW file (13 lines)

### frontend/js/modules/services.js — NEW file (31 lines)

### frontend/js/modules/settings.js — NEW file (20 lines)

### frontend/js/voice/intake-capture.js — NEW file (34 lines)

### frontend/js/voice/language-state.js — NEW file (12 lines)

### frontend/js/voice/text-intake.js — NEW file (27 lines)

### frontend/js/voice/voice-agent.js — NEW file (49 lines)

### frontend/manifest.webmanifest — NEW file (14 lines)

### frontend/service-worker.js — NEW file (38 lines)

### pyproject.toml — NEW file (50 lines)

### scripts/bootstrap.sh — NEW file (5 lines)

### scripts/create-demo-data.py — NEW file (33 lines)

### scripts/migrate.sh — NEW file (4 lines)

### scripts/smoke-test.py — NEW file (23 lines)

### tests/conftest.py — NEW file (30 lines)

### tests/e2e/test_playwright_full_journey.py — NEW file (115 lines)

### tests/fixtures/intake_scenarios.json — NEW file (7 lines)

### tests/integration/test_failure_injection.py — NEW file (48 lines)

### tests/live-smoke/test_live_capabilities.py — NEW file (19 lines)

### tests/unit/test_batch1_core.py — NEW file (157 lines)

### tests/unit/test_batch2_sarvam.py — NEW file (239 lines)

### tests/unit/test_batch3_intake_locations.py — NEW file (189 lines)

### tests/unit/test_batch4_services_booking_playwright.py — NEW file (140 lines)

### tests/unit/test_batch5_domains_workers.py — NEW file (125 lines)

## 2026-12-27 16:19 IST — commit e120d72 — message: Updated

### .gitattributes — NEW file (1 lines)

## 2026-12-27 16:21 IST — commit 7d32256 — message: Updated

### .vercelignore — NEW file (22 lines)

### frontend/js/core/guest-session.js — modified

- 2026-12-27 16:21 IST · `frontend/js/core/guest-session.js` · line 76 (before) → line 76 (after)

  before:
  ```
  const created = await apiRequest('/api/v1/guest/sessions', {
    method: 'POST',
    body: { preferred_language: store.language || preferredLanguage }
  });
  await idbSet(KEY_SESSION, created);
  setState({ guestSession: created });
  return created;
  ```
  after:
  ```
  try {
    const created = await apiRequest('/api/v1/guest/sessions', {
      method: 'POST',
      body: { preferred_language: store.language || preferredLanguage }
    });
    await idbSet(KEY_SESSION, created);
    setState({ guestSession: created });
    return created;
  } catch {
    // Honest static-host fallback when FastAPI /api/v1 host is not yet connected
    const localOnly = {
      guest_session_id: 'local_preview_only',
      workspace_id: 'local_workspace',
      preferred_language: store.language || preferredLanguage,
      access_token: '',
      static_preview: true,
      expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString()
    };
    setState({
      guestSession: localOnly,
  ```

## 2026-12-27 16:29 IST — commit f44e1aa — message: Updated

### .gitignore — modified

- 2026-12-27 16:29 IST · `.gitignore` · line 5 (before) → line 6 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .mcp.json
  ```

- 2026-12-27 16:29 IST · `.gitignore` · line 21 (before) → line 23 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  SKILL.md
  ```

### .mcp.json — UNTRACKED from Git (18 lines)
- 2026-12-27 16:29 IST · `.mcp.json` · untracked via `git rm --cached` (kept locally only; ignored in `.gitignore`)

### SKILL.md — UNTRACKED from Git (2123 lines)
- 2026-12-27 16:29 IST · `SKILL.md` · untracked via `git rm --cached` (kept locally only; ignored in `.gitignore`)

## 2026-12-27 16:30 IST — commit d3ee883 — message: Updated

### audit.md — DELETED file (223 lines)
- 2026-12-27 16:30 IST · `audit.md` · deleted from repository

### docs/DEPLOYMENT.md — DELETED file (128 lines)
- 2026-12-27 16:30 IST · `docs/DEPLOYMENT.md` · deleted from repository

### docs/IMPLEMENTATION_AUDIT.md — DELETED file (118 lines)
- 2026-12-27 16:30 IST · `docs/IMPLEMENTATION_AUDIT.md` · deleted from repository

### docs/ISSUE_ENGINE.md — DELETED file (251 lines)
- 2026-12-27 16:30 IST · `docs/ISSUE_ENGINE.md` · deleted from repository

### docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md — DELETED file (59 lines)
- 2026-12-27 16:30 IST · `docs/SARVAM_COMPLETE_INTEGRATION_AUDIT.md` · deleted from repository

### docs/assets/screens.svg — DELETED file (69 lines)
- 2026-12-27 16:30 IST · `docs/assets/screens.svg` · deleted from repository

### docs/assets/screenshots/dashboard.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/dashboard.png` · deleted from repository

### docs/assets/screenshots/issue-closed.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/issue-closed.png` · deleted from repository

### docs/assets/screenshots/issue.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/issue.png` · deleted from repository

### docs/assets/screenshots/issues.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/issues.png` · deleted from repository

### docs/assets/screenshots/records.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/records.png` · deleted from repository

### docs/assets/screenshots/report-confirm.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/report-confirm.png` · deleted from repository

### docs/assets/screenshots/report.png — DELETED file (0 lines)
- 2026-12-27 16:30 IST · `docs/assets/screenshots/report.png` · deleted from repository

### docs/i18n_qa/bn.notes.md — DELETED file (42 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/bn.notes.md` · deleted from repository

### docs/i18n_qa/kn.notes.md — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/kn.notes.md` · deleted from repository

### docs/i18n_qa/ml.notes.md — DELETED file (36 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/ml.notes.md` · deleted from repository

### docs/i18n_qa/mr.notes.md — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/mr.notes.md` · deleted from repository

### docs/i18n_qa/or.notes.md — DELETED file (54 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/or.notes.md` · deleted from repository

### docs/i18n_qa/pa.notes.md — DELETED file (31 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/pa.notes.md` · deleted from repository

### docs/i18n_qa/ta.notes.md — DELETED file (71 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/ta.notes.md` · deleted from repository

### docs/i18n_qa/te.notes.md — DELETED file (31 lines)
- 2026-12-27 16:30 IST · `docs/i18n_qa/te.notes.md` · deleted from repository

### docs/patches/0006_engine_tenant_guard.sql — DELETED file (62 lines)
- 2026-12-27 16:30 IST · `docs/patches/0006_engine_tenant_guard.sql` · deleted from repository

### docs/patches/01-quota-rls.md — DELETED file (64 lines)
- 2026-12-27 16:30 IST · `docs/patches/01-quota-rls.md` · deleted from repository

### docs/patches/02-service-engine-tenant.md — DELETED file (70 lines)
- 2026-12-27 16:30 IST · `docs/patches/02-service-engine-tenant.md` · deleted from repository

### docs/patches/03-readme-fix.md — DELETED file (58 lines)
- 2026-12-27 16:30 IST · `docs/patches/03-readme-fix.md` · deleted from repository

### docs/patches/04-a11y-fixes.md — DELETED file (70 lines)
- 2026-12-27 16:30 IST · `docs/patches/04-a11y-fixes.md` · deleted from repository

### docs/patches/05-i18n-dates.md — DELETED file (60 lines)
- 2026-12-27 16:30 IST · `docs/patches/05-i18n-dates.md` · deleted from repository

### docs/patches/06-memory-extract.md — DELETED file (69 lines)
- 2026-12-27 16:30 IST · `docs/patches/06-memory-extract.md` · deleted from repository

### docs/patches/07-reminders-fixes.md — DELETED file (67 lines)
- 2026-12-27 16:30 IST · `docs/patches/07-reminders-fixes.md` · deleted from repository

### docs/patches/08-pwa-fixes.md — DELETED file (60 lines)
- 2026-12-27 16:30 IST · `docs/patches/08-pwa-fixes.md` · deleted from repository

### docs/review/accessibility.md — DELETED file (36 lines)
- 2026-12-27 16:30 IST · `docs/review/accessibility.md` · deleted from repository

### docs/review/docs-accuracy.md — DELETED file (42 lines)
- 2026-12-27 16:30 IST · `docs/review/docs-accuracy.md` · deleted from repository

### docs/review/i18n-coverage.md — DELETED file (29 lines)
- 2026-12-27 16:30 IST · `docs/review/i18n-coverage.md` · deleted from repository

### docs/review/memory-reminders.md — DELETED file (44 lines)
- 2026-12-27 16:30 IST · `docs/review/memory-reminders.md` · deleted from repository

### docs/review/performance.md — DELETED file (34 lines)
- 2026-12-27 16:30 IST · `docs/review/performance.md` · deleted from repository

### docs/review/pwa-offline.md — DELETED file (33 lines)
- 2026-12-27 16:30 IST · `docs/review/pwa-offline.md` · deleted from repository

### docs/review/security.md — DELETED file (32 lines)
- 2026-12-27 16:30 IST · `docs/review/security.md` · deleted from repository

### docs/review/service-engine.md — DELETED file (43 lines)
- 2026-12-27 16:30 IST · `docs/review/service-engine.md` · deleted from repository

### docs/sarvam/bulbul-tts.md — DELETED file (59 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/bulbul-tts.md` · deleted from repository

### docs/sarvam/content-studio-managed-agents.md — DELETED file (60 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/content-studio-managed-agents.md` · deleted from repository

### docs/sarvam/dictate-cloning-dubbing.md — DELETED file (49 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/dictate-cloning-dubbing.md` · deleted from repository

### docs/sarvam/document-ai.md — DELETED file (55 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/document-ai.md` · deleted from repository

### docs/sarvam/gst-quote-fields.md — DELETED file (40 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/gst-quote-fields.md` · deleted from repository

### docs/sarvam/indic-voice-ux.md — DELETED file (41 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/indic-voice-ux.md` · deleted from repository

### docs/sarvam/language-support-matrix.md — DELETED file (43 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/language-support-matrix.md` · deleted from repository

### docs/sarvam/prism-embeddings.md — DELETED file (54 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/prism-embeddings.md` · deleted from repository

### docs/sarvam/pwa-install-ux.md — DELETED file (45 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/pwa-install-ux.md` · deleted from repository

### docs/sarvam/saaras-stt.md — DELETED file (60 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/saaras-stt.md` · deleted from repository

### docs/sarvam/sarvam-105b-token-factory.md — DELETED file (59 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/sarvam-105b-token-factory.md` · deleted from repository

### docs/sarvam/telephony-india.md — DELETED file (54 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/telephony-india.md` · deleted from repository

### docs/sarvam/threat-model.md — DELETED file (51 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/threat-model.md` · deleted from repository

### docs/sarvam/voice-agents.md — DELETED file (50 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/voice-agents.md` · deleted from repository

### docs/sarvam/wcag-checklist.md — DELETED file (22 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/wcag-checklist.md` · deleted from repository

### docs/sarvam/whatsapp-channel.md — DELETED file (45 lines)
- 2026-12-27 16:30 IST · `docs/sarvam/whatsapp-channel.md` · deleted from repository

### docs/specs/dictate-long-voice.md — DELETED file (55 lines)
- 2026-12-27 16:30 IST · `docs/specs/dictate-long-voice.md` · deleted from repository

### docs/specs/export-backup.md — DELETED file (52 lines)
- 2026-12-27 16:30 IST · `docs/specs/export-backup.md` · deleted from repository

### docs/specs/global-search.md — DELETED file (55 lines)
- 2026-12-27 16:30 IST · `docs/specs/global-search.md` · deleted from repository

### docs/specs/notifications-v2.md — DELETED file (55 lines)
- 2026-12-27 16:30 IST · `docs/specs/notifications-v2.md` · deleted from repository

### docs/specs/receipt-to-expense.md — DELETED file (48 lines)
- 2026-12-27 16:30 IST · `docs/specs/receipt-to-expense.md` · deleted from repository

### docs/specs/recurring-tasks.md — DELETED file (50 lines)
- 2026-12-27 16:30 IST · `docs/specs/recurring-tasks.md` · deleted from repository

### docs/specs/reports-page.md — DELETED file (60 lines)
- 2026-12-27 16:30 IST · `docs/specs/reports-page.md` · deleted from repository

### docs/specs/savings-insights.md — DELETED file (54 lines)
- 2026-12-27 16:30 IST · `docs/specs/savings-insights.md` · deleted from repository

### research/ARCHITECTURE_DECISIONS.md — DELETED file (16 lines)
- 2026-12-27 16:30 IST · `research/ARCHITECTURE_DECISIONS.md` · deleted from repository

### research/COMPETITOR_ANALYSIS.md — DELETED file (41 lines)
- 2026-12-27 16:30 IST · `research/COMPETITOR_ANALYSIS.md` · deleted from repository

### research/FEATURE_REUSE_MATRIX.md — DELETED file (14 lines)
- 2026-12-27 16:30 IST · `research/FEATURE_REUSE_MATRIX.md` · deleted from repository

### research/LICENSE_AUDIT.md — DELETED file (22 lines)
- 2026-12-27 16:30 IST · `research/LICENSE_AUDIT.md` · deleted from repository

### research/REPOSITORY_ANALYSIS.md — DELETED file (23 lines)
- 2026-12-27 16:30 IST · `research/REPOSITORY_ANALYSIS.md` · deleted from repository

### research/TECH_STACK_MIGRATION.md — DELETED file (30 lines)
- 2026-12-27 16:30 IST · `research/TECH_STACK_MIGRATION.md` · deleted from repository

### research/competitors/assindo.md — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `research/competitors/assindo.md` · deleted from repository

### research/competitors/kalki-for-home.md — DELETED file (40 lines)
- 2026-12-27 16:30 IST · `research/competitors/kalki-for-home.md` · deleted from repository

### research/competitors/mighto-ai.md — DELETED file (44 lines)
- 2026-12-27 16:30 IST · `research/competitors/mighto-ai.md` · deleted from repository

### research/competitors/ora-concierge.md — DELETED file (45 lines)
- 2026-12-27 16:30 IST · `research/competitors/ora-concierge.md` · deleted from repository

### research/competitors/pickle-ai.md — DELETED file (45 lines)
- 2026-12-27 16:30 IST · `research/competitors/pickle-ai.md` · deleted from repository

### research/competitors/service-marketplaces.md — DELETED file (48 lines)
- 2026-12-27 16:30 IST · `research/competitors/service-marketplaces.md` · deleted from repository

### research/competitors/valo.md — DELETED file (38 lines)
- 2026-12-27 16:30 IST · `research/competitors/valo.md` · deleted from repository

### research/competitors/wise-home-wizy.md — DELETED file (42 lines)
- 2026-12-27 16:30 IST · `research/competitors/wise-home-wizy.md` · deleted from repository

## 2026-12-27 16:30 IST — commit 087777a — message: Updated

### .nojekyll — DELETED file (1 lines)
- 2026-12-27 16:30 IST · `.nojekyll` · deleted from repository

### business.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `business.html` · deleted from repository

### css/dashboard.css — DELETED file (42 lines)
- 2026-12-27 16:30 IST · `css/dashboard.css` · deleted from repository

### css/mobile.css — DELETED file (36 lines)
- 2026-12-27 16:30 IST · `css/mobile.css` · deleted from repository

### css/style.css — DELETED file (152 lines)
- 2026-12-27 16:30 IST · `css/style.css` · deleted from repository

### dashboard.html — DELETED file (36 lines)
- 2026-12-27 16:30 IST · `dashboard.html` · deleted from repository

### family.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `family.html` · deleted from repository

### icons/icon-192.png → frontend/assets/icons/icon-192.png — MOVED file
- 2026-12-27 16:30 IST · `icons/icon-192.png` → `frontend/assets/icons/icon-192.png` · moved into `frontend/assets/icons/`

### icons/icon-512.png → frontend/assets/icons/icon-512.png — MOVED file
- 2026-12-27 16:30 IST · `icons/icon-512.png` → `frontend/assets/icons/icon-512.png` · moved into `frontend/assets/icons/`

### i18n/bn.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/bn.json` · deleted from repository

### i18n/en.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/en.json` · deleted from repository

### i18n/gu.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/gu.json` · deleted from repository

### i18n/hi.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/hi.json` · deleted from repository

### i18n/kn.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/kn.json` · deleted from repository

### i18n/ml.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/ml.json` · deleted from repository

### i18n/mr.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/mr.json` · deleted from repository

### i18n/or.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/or.json` · deleted from repository

### i18n/pa.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/pa.json` · deleted from repository

### i18n/ta.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/ta.json` · deleted from repository

### i18n/te.json — DELETED file (462 lines)
- 2026-12-27 16:30 IST · `i18n/te.json` · deleted from repository

### index.html — DELETED file (41 lines)
- 2026-12-27 16:30 IST · `index.html` · deleted from repository

### issue.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `issue.html` · deleted from repository

### issues.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `issues.html` · deleted from repository

### js/app.js — DELETED file (1081 lines)
- 2026-12-27 16:30 IST · `js/app.js` · deleted from repository

### js/commitments.js — DELETED file (313 lines)
- 2026-12-27 16:30 IST · `js/commitments.js` · deleted from repository

### js/config.js — DELETED file (90 lines)
- 2026-12-27 16:30 IST · `js/config.js` · deleted from repository

### js/demo-seed.js — DELETED file (92 lines)
- 2026-12-27 16:30 IST · `js/demo-seed.js` · deleted from repository

### js/expenses.js — DELETED file (177 lines)
- 2026-12-27 16:30 IST · `js/expenses.js` · deleted from repository

### js/export.js — DELETED file (136 lines)
- 2026-12-27 16:30 IST · `js/export.js` · deleted from repository

### js/i18n.js — DELETED file (72 lines)
- 2026-12-27 16:30 IST · `js/i18n.js` · deleted from repository

### js/insights.js — DELETED file (249 lines)
- 2026-12-27 16:30 IST · `js/insights.js` · deleted from repository

### js/issue-ai.js — DELETED file (296 lines)
- 2026-12-27 16:30 IST · `js/issue-ai.js` · deleted from repository

### js/issue-detail.js — DELETED file (354 lines)
- 2026-12-27 16:30 IST · `js/issue-detail.js` · deleted from repository

### js/issue-engine.js — DELETED file (537 lines)
- 2026-12-27 16:30 IST · `js/issue-engine.js` · deleted from repository

### js/issue-store.js — DELETED file (333 lines)
- 2026-12-27 16:30 IST · `js/issue-store.js` · deleted from repository

### js/issues-ui.js — DELETED file (118 lines)
- 2026-12-27 16:30 IST · `js/issues-ui.js` · deleted from repository

### js/learning.js — DELETED file (182 lines)
- 2026-12-27 16:30 IST · `js/learning.js` · deleted from repository

### js/locale.js — DELETED file (142 lines)
- 2026-12-27 16:30 IST · `js/locale.js` · deleted from repository

### js/memory.js — DELETED file (144 lines)
- 2026-12-27 16:30 IST · `js/memory.js` · deleted from repository

### js/notify.js — DELETED file (110 lines)
- 2026-12-27 16:30 IST · `js/notify.js` · deleted from repository

### js/receipt.js — DELETED file (509 lines)
- 2026-12-27 16:30 IST · `js/receipt.js` · deleted from repository

### js/records.js — DELETED file (103 lines)
- 2026-12-27 16:30 IST · `js/records.js` · deleted from repository

### js/recurrence.js — DELETED file (161 lines)
- 2026-12-27 16:30 IST · `js/recurrence.js` · deleted from repository

### js/reminders.js — DELETED file (73 lines)
- 2026-12-27 16:30 IST · `js/reminders.js` · deleted from repository

### js/report.js — DELETED file (299 lines)
- 2026-12-27 16:30 IST · `js/report.js` · deleted from repository

### js/reports-ui.js — DELETED file (158 lines)
- 2026-12-27 16:30 IST · `js/reports-ui.js` · deleted from repository

### js/reports.js — DELETED file (185 lines)
- 2026-12-27 16:30 IST · `js/reports.js` · deleted from repository

### js/sarvam.js — DELETED file (105 lines)
- 2026-12-27 16:30 IST · `js/sarvam.js` · deleted from repository

### js/search.js — DELETED file (304 lines)
- 2026-12-27 16:30 IST · `js/search.js` · deleted from repository

### js/service-engine.js — DELETED file (272 lines)
- 2026-12-27 16:30 IST · `js/service-engine.js` · deleted from repository

### js/service.js — DELETED file (329 lines)
- 2026-12-27 16:30 IST · `js/service.js` · deleted from repository

### js/supabase.js — DELETED file (733 lines)
- 2026-12-27 16:30 IST · `js/supabase.js` · deleted from repository

### js/voice.js — DELETED file (118 lines)
- 2026-12-27 16:30 IST · `js/voice.js` · deleted from repository

### js/workspace.js — DELETED file (320 lines)
- 2026-12-27 16:30 IST · `js/workspace.js` · deleted from repository

### learn-content/lessons.json — DELETED file (66 lines)
- 2026-12-27 16:30 IST · `learn-content/lessons.json` · deleted from repository

### learn.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `learn.html` · deleted from repository

### manifest.json — DELETED file (40 lines)
- 2026-12-27 16:30 IST · `manifest.json` · deleted from repository

### money.html — DELETED file (36 lines)
- 2026-12-27 16:30 IST · `money.html` · deleted from repository

### more.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `more.html` · deleted from repository

### organisation.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `organisation.html` · deleted from repository

### records.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `records.html` · deleted from repository

### report.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `report.html` · deleted from repository

### reports.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `reports.html` · deleted from repository

### service-worker.js — DELETED file (71 lines)
- 2026-12-27 16:30 IST · `service-worker.js` · deleted from repository

### service.html — DELETED file (37 lines)
- 2026-12-27 16:30 IST · `service.html` · deleted from repository

## 2026-12-27 16:30 IST — commit fe17418 — message: Updated

### api/public-config.js — DELETED file (56 lines)
- 2026-12-27 16:30 IST · `api/public-config.js` · deleted from repository

### api/sarvam-platform.js — DELETED file (230 lines)
- 2026-12-27 16:30 IST · `api/sarvam-platform.js` · deleted from repository

### api/sarvam-proxy.js — DELETED file (590 lines)
- 2026-12-27 16:30 IST · `api/sarvam-proxy.js` · deleted from repository

### api/vendor_search.py — DELETED file (154 lines)
- 2026-12-27 16:30 IST · `api/vendor_search.py` · deleted from repository

### supabase/migrations/0001_init.sql — DELETED file (206 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0001_init.sql` · deleted from repository

### supabase/migrations/0002_service_engine.sql — DELETED file (251 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0002_service_engine.sql` · deleted from repository

### supabase/migrations/0003_memory.sql — DELETED file (47 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0003_memory.sql` · deleted from repository

### supabase/migrations/0004_reminders.sql — DELETED file (30 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0004_reminders.sql` · deleted from repository

### supabase/migrations/0005_quota_guard.sql — DELETED file (47 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0005_quota_guard.sql` · deleted from repository

### supabase/migrations/0006_engine_tenant_guard.sql — DELETED file (133 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0006_engine_tenant_guard.sql` · deleted from repository

### supabase/migrations/0007_reminder_guards.sql — DELETED file (10 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0007_reminder_guards.sql` · deleted from repository

### supabase/migrations/0008_issue_engine.sql — DELETED file (226 lines)
- 2026-12-27 16:30 IST · `supabase/migrations/0008_issue_engine.sql` · deleted from repository

### tests/commitments.test.js — DELETED file (98 lines)
- 2026-12-27 16:30 IST · `tests/commitments.test.js` · deleted from repository

### tests/content.test.js — DELETED file (87 lines)
- 2026-12-27 16:30 IST · `tests/content.test.js` · deleted from repository

### tests/edge.test.js — DELETED file (76 lines)
- 2026-12-27 16:30 IST · `tests/edge.test.js` · deleted from repository

### tests/env-config.test.js — DELETED file (199 lines)
- 2026-12-27 16:30 IST · `tests/env-config.test.js` · deleted from repository

### tests/expenses.test.js — DELETED file (84 lines)
- 2026-12-27 16:30 IST · `tests/expenses.test.js` · deleted from repository

### tests/export.test.js — DELETED file (140 lines)
- 2026-12-27 16:30 IST · `tests/export.test.js` · deleted from repository

### tests/extra-commitments.test.js — DELETED file (337 lines)
- 2026-12-27 16:30 IST · `tests/extra-commitments.test.js` · deleted from repository

### tests/extra-expenses.test.js — DELETED file (251 lines)
- 2026-12-27 16:30 IST · `tests/extra-expenses.test.js` · deleted from repository

### tests/extra-i18n.test.js — DELETED file (156 lines)
- 2026-12-27 16:30 IST · `tests/extra-i18n.test.js` · deleted from repository

### tests/extra-memory.test.js — DELETED file (331 lines)
- 2026-12-27 16:30 IST · `tests/extra-memory.test.js` · deleted from repository

### tests/extra-modules-smoke.test.js — DELETED file (303 lines)
- 2026-12-27 16:30 IST · `tests/extra-modules-smoke.test.js` · deleted from repository

### tests/extra-reminders.test.js — DELETED file (233 lines)
- 2026-12-27 16:30 IST · `tests/extra-reminders.test.js` · deleted from repository

### tests/extra-security.test.js — DELETED file (389 lines)
- 2026-12-27 16:30 IST · `tests/extra-security.test.js` · deleted from repository

### tests/extra-service-engine.test.js — DELETED file (394 lines)
- 2026-12-27 16:30 IST · `tests/extra-service-engine.test.js` · deleted from repository

### tests/i18n.test.js — DELETED file (64 lines)
- 2026-12-27 16:30 IST · `tests/i18n.test.js` · deleted from repository

### tests/insights.test.js — DELETED file (204 lines)
- 2026-12-27 16:30 IST · `tests/insights.test.js` · deleted from repository

### tests/issue-engine.test.js — DELETED file (513 lines)
- 2026-12-27 16:30 IST · `tests/issue-engine.test.js` · deleted from repository

### tests/licence.test.js — DELETED file (47 lines)
- 2026-12-27 16:30 IST · `tests/licence.test.js` · deleted from repository

### tests/locale.test.js — DELETED file (142 lines)
- 2026-12-27 16:30 IST · `tests/locale.test.js` · deleted from repository

### tests/memory.extra.test.js — DELETED file (24 lines)
- 2026-12-27 16:30 IST · `tests/memory.extra.test.js` · deleted from repository

### tests/memory.test.js — DELETED file (93 lines)
- 2026-12-27 16:30 IST · `tests/memory.test.js` · deleted from repository

### tests/notify.test.js — DELETED file (213 lines)
- 2026-12-27 16:30 IST · `tests/notify.test.js` · deleted from repository

### tests/python-parity.test.js — DELETED file (45 lines)
- 2026-12-27 16:30 IST · `tests/python-parity.test.js` · deleted from repository

### tests/quota.test.js — DELETED file (77 lines)
- 2026-12-27 16:30 IST · `tests/quota.test.js` · deleted from repository

### tests/readme-footer.test.js — DELETED file (16 lines)
- 2026-12-27 16:30 IST · `tests/readme-footer.test.js` · deleted from repository

### tests/readme-footer.txt — DELETED file (34 lines)
- 2026-12-27 16:30 IST · `tests/readme-footer.txt` · deleted from repository

### tests/receipt.test.js — DELETED file (304 lines)
- 2026-12-27 16:30 IST · `tests/receipt.test.js` · deleted from repository

### tests/recurrence.test.js — DELETED file (215 lines)
- 2026-12-27 16:30 IST · `tests/recurrence.test.js` · deleted from repository

### tests/regression.test.js — DELETED file (74 lines)
- 2026-12-27 16:30 IST · `tests/regression.test.js` · deleted from repository

### tests/reminders.test.js — DELETED file (62 lines)
- 2026-12-27 16:30 IST · `tests/reminders.test.js` · deleted from repository

### tests/reports.test.js — DELETED file (201 lines)
- 2026-12-27 16:30 IST · `tests/reports.test.js` · deleted from repository

### tests/search.test.js — DELETED file (390 lines)
- 2026-12-27 16:30 IST · `tests/search.test.js` · deleted from repository

### tests/security.test.js — DELETED file (89 lines)
- 2026-12-27 16:30 IST · `tests/security.test.js` · deleted from repository

### tests/service-engine.test.js — DELETED file (173 lines)
- 2026-12-27 16:30 IST · `tests/service-engine.test.js` · deleted from repository

### tools/browser-check.mjs — DELETED file (98 lines)
- 2026-12-27 16:30 IST · `tools/browser-check.mjs` · deleted from repository

### tools/dev-server.mjs — DELETED file (212 lines)
- 2026-12-27 16:30 IST · `tools/dev-server.mjs` · deleted from repository

### tools/i18n_issue_keys.py — DELETED file (378 lines)
- 2026-12-27 16:30 IST · `tools/i18n_issue_keys.py` · deleted from repository

## 2026-12-27 16:31 IST — commit 96bae81 — message: Updated

### .github/workflows/pages.yml — modified

- 2026-12-27 16:31 IST · `.github/workflows/pages.yml` · line 1 (before) → line 0 (after)

  before:
  ```
  # DailySarvam — publish the static app to GitHub Pages.
  #
  # The app is plain HTML + ES modules, so Pages serves it as-is from the repository root:
  #   https://<owner>.github.io/DailySarvam_DS/
  #
  # With no Supabase configured on that URL the app runs in demo mode (data stays in the browser and
  # the issue understanding uses the local rules). `configure-pages` with `enablement: true` turns
  # Pages on for the repository if it is not on already.
  #
  # The site is cloned with plain git rather than actions/checkout: checkout fetches the exact commit
  # SHA and this repository rejects a fetch-by-SHA, while fetching the branch by name works.
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 16:31 IST · `.github/workflows/pages.yml` · line 15 (before) → line 3 (after)

  before:
  ```
    # Manual only: this workflow cannot switch Pages on by itself (creating the Pages site needs a
    # user token with admin). Enable Pages once in Settings → Pages, then run this workflow, or
    # choose "Deploy from a branch → main → /" and skip the workflow entirely.
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 16:31 IST · `.github/workflows/pages.yml` · line 43 (before) → line 29 (after)

  before:
  ```
            rm -rf site/.git site/.github site/api site/tests site/tools site/supabase site/.env.example site/.mcp.json
            touch site/.nojekyll
  ```
  after:
  ```
            touch site/frontend/.nojekyll
  ```

- 2026-12-27 16:31 IST · `.github/workflows/pages.yml` · line 48 (before) → line 33 (after)

  before:
  ```
            path: site
  ```
  after:
  ```
            path: site/frontend
  ```

### .vercelignore — modified

- 2026-12-27 16:31 IST · `.vercelignore` · line 14 (before) → line 15 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  docs
  ```

- 2026-12-27 16:31 IST · `.vercelignore` · line 22 (before) → line 23 (after)

  before:
  ```
  ```
  after:
  ```
  package.json
  changes.md
  LICENSE
  COPYRIGHT.md
  NOTICE.md
  CONTRIBUTORS.md
  THIRD_PARTY_NOTICES.md
  DEPENDENCY_LICENSES.md
  README.md
  ```

### frontend/manifest.webmanifest — modified

- 2026-12-27 16:31 IST · `frontend/manifest.webmanifest` · line 10 (before) → line 11 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      { "src": "./assets/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
      { "src": "./assets/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
  ```

- 2026-12-27 16:31 IST · `frontend/manifest.webmanifest` · line 14 (before) → line 15 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### package.json — modified

- 2026-12-27 16:31 IST · `package.json` · line 3 (before) → line 3 (after)

  before:
  ```
    "version": "1.0.0",
  ```
  after:
  ```
    "version": "1.1.0",
  ```

- 2026-12-27 16:31 IST · `package.json` · line 6 (before) → line 6 (after)

  before:
  ```
    "description": "DailySarvam — free, open-source, voice-first everyday memory (vanilla HTML/CSS/JS PWA).",
  ```
  after:
  ```
    "description": "DailySarvam — Pan-India multilingual single-or-multi-problem voice-to-action frontend.",
  ```

- 2026-12-27 16:31 IST · `package.json` · line 9 (before) → line 9 (after)

  before:
  ```
      "dev": "node tools/dev-server.mjs",
      "test": "node --test tests/",
      "check": "for f in js/*.js api/*.js service-worker.js; do node --check \"$f\" || exit 1; done && echo \"syntax ok\""
  ```
  after:
  ```
      "dev": "python -m http.server 5173 --directory frontend",
      "test": "python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke",
      "check": "node -e \"const fs=require('fs'),p=require('path'),cp=require('child_process');function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())walk(f);else if(f.endsWith('.js'))cp.execFileSync('node',['--check',f],{stdio:'inherit'});}}walk('frontend');console.log('frontend syntax ok')\""
  ```

### tests/unit/test_repo_hygiene.py — NEW file (46 lines)

### vercel.json — modified

- 2026-12-27 16:31 IST · `vercel.json` · line 1 (before) → line 2 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    "buildCommand": "",
    "outputDirectory": "frontend",
  ```

- 2026-12-27 16:31 IST · `vercel.json` · line 14 (before) → line 16 (after)

  before:
  ```
          { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' https://*.supabase.co https://cdn.jsdelivr.net; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" }
  ```
  after:
  ```
          { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" }
  ```

## 2026-12-27 16:32 IST — commit d5ef25f — message: Updated

### .env.example — modified

- 2026-12-27 16:32 IST · `.env.example` · line 73 (before) → line 72 (after)

  before:
  ```

  # Legacy Vercel static bridge vars (preserved for existing live Vercel deployment)
  SUPABASE_URL=
  SUPABASE_ANON_KEY=
  QUOTA_PER_DAY=
  DEFAULT_LANG=
  ```
  after:
  ```
  (deleted)
  ```

### README.md — modified

- 2026-12-27 16:32 IST · `README.md` · line 3 (before) → line 3 (after)

  before:
  ```
  **A voice-first everyday problem resolution and coordination platform for India — an Open Initiative.**

  Ordinary people face problems that do not belong to one neat category: an AC that stops cooling, a
  plumber who promised to come and did not, a quotation that changes after the work starts, a society
  with no water for three days, a supplier who misses Friday, a customer who pays part of what they
  owe. DailySarvam helps you **understand the problem, organise the people and information around it,
  track what was promised, coordinate the next steps and move it to a verified resolution**.

  > Everyday problems should not become endless follow-ups. Just speak to DailySarvam, keep
  > everything connected, and move towards a real resolution.

  The centre of the product is an **issue** — not a task, not an expense. Everything else (remembering
  a promise, seeing what a repair really cost, learning how a process works) comes out of resolving it.

  ![DailySarvam screens](docs/assets/screens.svg)

  ## The problem it solves

  Information, people, commitments, costs, responsibilities and follow-ups live in different places —
  a WhatsApp message, a paper bill, a phone call, someone's memory. Nothing is written down where it
  can be checked, and nobody knows who is handling the issue. DailySarvam puts the whole
  problem-resolution journey in one place, in Gujarati, Hindi or English, by voice.

  ## How it works

  1. **Open DailySarvam** → the home screen asks **"આજે કઈ સમસ્યા ઉકેલવાની છે?"**
  2. **Speak** (or type) the problem in your own language.
  3. **Sarvam 105B** reads it — category, urgency, who is responsible, what was promised, what it
     costs, what is still missing — and returns **strict JSON** as a *suggestion*.
  4. **You check and correct** every field; nothing is saved until you press save.
  5. The **issue record** is created: lifecycle stage, next step, promise, cost, documents.
  6. **My Issues** shows what needs attention today, who you are waiting for and which follow-ups are due.
  7. A **follow-up message is drafted** for you to copy and send — DailySarvam never claims to have
     sent it, called anyone or booked anything.
  8. **You confirm the outcome.** An issue is closed only when you say so, and it can be reopened when
     the same problem comes back.

  ## Navigation

  | Screen | File | What it is |
  ... (110 more deleted lines)
  ```
  after:
  ```
  **Speak once. Get the work handled.**
  ```

- 2026-12-27 16:32 IST · `README.md` · line 154 (before) → line 5 (after)

  before:
  ```
  ## How to use

  1. Open `index.html` → log in with the code sent to your email.
  2. Tap the big 🎤 → speak or type your problem → check and correct what was understood → save.
  3. **My issues** → what needs attention today, who you are waiting for, follow-ups due.
  4. Open an issue → add a promise, an amount, a bill photo; draft a follow-up; propose a resolution;
     confirm the closure yourself.
  5. **My records** → every document and confirmed outcome, and a JSON backup.

  Try these (say them in Gujarati):

  - "AC ઠંડું નથી કરતું. ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું. પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે."
    → an appliance issue, two separate quotations, a ₹1,000 difference, one promise due tomorrow 9 am
  - "પ્લમ્બરે ગઈકાલે આવવાનું કહ્યું હતું પણ આવ્યો નહીં." → an overdue promise, issue still open
  - "ગ્રાહક પાસે ₹12,000 બાકી છે, આજે ₹4,000 આપ્યા." → ₹8,000 outstanding
  ```
  after:
  ```
  Everyday work is scattered across calls, messages, portals, bills, and reminders. DailySarvam gives individuals, families, and small businesses one Pan-India multilingual voice-first companion to organise one or many problems at once, clarify missing details, coordinate permitted actions, and track verified results.
  ```

- 2026-12-27 16:32 IST · `README.md` · line 170 (before) → line 7 (after)

  before:
  ```
  ## Try it
  ```
  after:
  ```
  ## What the project is
  ```

- 2026-12-27 16:32 IST · `README.md` · line 172 (before) → line 9 (after)

  before:
  ```
  **Live demo:** <https://krishsangani8628.github.io/DailySarvam_DS/> — opens in demo mode (no Supabase
  is configured there, so data stays in your browser and the issue understanding uses the local rules
  instead of Sarvam 105B). Add `?demo=1` to any page to load four sample issues.
  ```
  after:
  ```
  DailySarvam is an open-source, voice-first everyday digital-action system built with HTML5/CSS3/Vanilla JavaScript, Python + FastAPI, Neon PostgreSQL, Upstash Redis, Playwright, and Sarvam AI APIs.
  ```

- 2026-12-27 16:32 IST · `README.md` · line 176 (before) → line 11 (after)

  before:
  ```
  That address goes live the moment GitHub Pages is switched on for this repository (it is off by
  default, and only the repository owner can switch it on):

  1. Repository → **Settings → Pages**
  2. **Source: Deploy from a branch** → Branch: **main** → folder **/ (root)** → Save
  3. Wait about a minute, then open the address above.

  (Or choose **Source: GitHub Actions** and run the *Deploy to GitHub Pages* workflow from the
  Actions tab — `.github/workflows/pages.yml` is already in the repo.)

  ## Download
  ```
  after:
  ```
  ## How to download
  ```

- 2026-12-27 16:32 IST · `README.md` · line 191 (before) → line 15 (after)

  before:
  ```
  python3 -m http.server 8080        # then open http://localhost:8080/index.html
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 16:32 IST · `README.md` · line 194 (before) → line 18 (after)

  before:
  ```
  No build step, nothing to install. Without any setup the app runs in demo mode (data stays on
  that device only).

  ## Setup (once)
  ```
  after:
  ```
  ## How to set up
  ```

- 2026-12-27 16:32 IST · `README.md` · line 199 (before) → line 20 (after)

  before:
  ```
  1. Create a new **Supabase** project → run all eight migrations in the SQL Editor, in order:
     `0001_init.sql`, `0002_service_engine.sql`, `0003_memory.sql`, `0004_reminders.sql`,
     `0005_quota_guard.sql`, `0006_engine_tenant_guard.sql`, `0007_reminder_guards.sql`,
     `0008_issue_engine.sql`.
  2. Copy **Project URL** and **anon key** from Supabase → Project Settings → API into `js/config.js`.
  3. Import this GitHub repo into **Vercel** (Framework: *Other*, build command empty) and add these
     names under Environment Variables:
     - `SARVAM_API_KEY`
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
  4. Keep Email (OTP) on in Supabase → Authentication, and set the Site URL to your Vercel domain.
  ```
  after:
  ```
  1. Copy `.env.example` to `.env` and add your credentials locally (never commit `.env`):
     - App & security: `APP_ENV`, `APP_NAME`, `PUBLIC_BASE_URL`, `FRONTEND_ORIGIN`, `CORS_ALLOWED_ORIGINS`, `LOG_LEVEL`, `GUEST_SESSION_SIGNING_SECRET`, `APP_ENCRYPTION_KEY`, `COOKIE_SECURE`, `GUEST_SESSION_TTL_HOURS`
     - Database & cache: `DATABASE_URL`, `DATABASE_DIRECT_URL`, `DB_POOL_SIZE`, `DB_MAX_OVERFLOW`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `REDIS_KEY_PREFIX`
     - Sarvam: `SARVAM_API_KEY`, `SARVAM_API_BASE_URL`, `SARVAM_VOICE_API_BASE_URL`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_VOICE_AGENT_APP_ID`, `SARVAM_VOICE_AGENT_APP_VERSION`, `SARVAM_TELEPHONY_CONNECTION_ID`, `SARVAM_AGENT_PHONE_NUMBER`, `SARVAM_VOICE_SESSION_CONFIG_ID`, `SARVAM_WEBHOOK_SHARED_SECRET`
     - Storage, search, maps & feature gates: `OBJECT_STORAGE_ENDPOINT`, `OBJECT_STORAGE_BUCKET`, `OBJECT_STORAGE_REGION`, `OBJECT_STORAGE_ACCESS_KEY_ID`, `OBJECT_STORAGE_SECRET_ACCESS_KEY`, `OBJECT_STORAGE_PUBLIC_BASE_URL`, `SERVICE_SEARCH_PROVIDER`, `SERVICE_SEARCH_API_KEY`, `MAPS_PROVIDER`, `MAPS_API_KEY`, `ENABLE_LIVE_OUTBOUND_CALLS`, `ENABLE_LIVE_BROWSER_SUBMISSIONS`, `ENABLE_REAL_PAYMENTS`, `ENABLE_MEDICAL_MODULE`, `ENABLE_MANAGED_AGENTS`
  2. Install Python dependencies and browser runtime:
  ```

- 2026-12-27 16:32 IST · `README.md` · line 211 (before) → line 27 (after)

  before:
  ````
  `.env.example` lists the variable names only — never commit the values. The same code also runs
  on any static host with a self-hosted Supabase. Deployment detail: `docs/DEPLOYMENT.md`.
  ````
  after:
  ````
  ```bash
  pip install -e ".[dev]"
  python -m playwright install chromium
  ```
  ````

- 2026-12-27 16:32 IST · `README.md` · line 214 (before) → line 32 (after)

  before:
  ```
  ## Tests
  ```
  after:
  ```
  3. Run migrations (when `DATABASE_URL` is configured):
  ```

- 2026-12-27 16:32 IST · `README.md` · line 217 (before) → line 35 (after)

  before:
  ```
  npm run check     # node --check on every js file
  npm test          # node --test tests/  — 394 existing tests + tests/issue-engine.test.js
  ```
  after:
  ```
  alembic upgrade head
  ```

- 2026-12-27 16:32 IST · `README.md` · line 221 (before) → line 38 (after)

  before:
  ```
  `tests/issue-engine.test.js` runs the twelve product scenarios from the brief (voice report,
  quotation change, missed plumber, society water complaint, supplier delay, partial payment, bill
  extraction, returning to an old issue, user-confirmed closure, a repeat issue, workspace isolation,
  Sarvam unavailable) plus the lifecycle, event and RLS rules. What is built, partial, demo or still
  missing: `docs/IMPLEMENTATION_AUDIT.md`.
  ```
  after:
  ```
  ## How to use
  ```

- 2026-12-27 16:32 IST · `README.md` · line 227 (before) → line 40 (after)

  before:
  ```
  ## Documents
  ```
  after:
  ```
  1. Start the API server:
  ```

- 2026-12-27 16:32 IST · `README.md` · line 229 (before) → line 42 (after)

  before:
  ````
  | File | What it is |
  |---|---|
  | `architecture.md` | the whole system on one page: layers, modules, data model, flows, security |
  | `docs/ISSUE_ENGINE.md` | the universal issue engine in detail |
  | `docs/DEPLOYMENT.md` | Supabase, Vercel, local run, checks, screenshots |
  | `docs/IMPLEMENTATION_AUDIT.md` | Working · Partial · Demo · Missing |
  | `commit.md` | the commit log |
  | `changes.md` | the line-by-line change log |
  | `audit.md` | the earlier baseline audit |
  ````
  after:
  ````
  ```bash
  uvicorn backend.app.main:app --reload --port 8000
  ```

  2. Open `http://localhost:8000/index.html` (or run `npm run dev` for the static frontend).
  3. Speak or type one problem or multiple problems across Home, Office, Warehouse, or School, answer any single clarifying question, review your grouped plan, and approve any external actions before execution.
  ````

- 2026-12-27 16:32 IST · `README.md` · line 243 (before) → line 52 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

## 2026-12-27 16:36 IST — commit d1597b4 — message: Updated

### AGENTS.md — modified

- 2026-12-27 16:36 IST · `AGENTS.md` · line 3 (before) → line 3 (after)

  before:
  ```
  Read `SKILL.md` first before inspecting or editing any file. `SKILL.md` is the single master specification for DailySarvam.
  ```
  after:
  ```
  Read `SKILL.md` (local workspace) first when available before inspecting or editing any file.
  ```

- 2026-12-27 16:36 IST · `AGENTS.md` · line 7 (before) → line 7 (after)

  before:
  ```
  - Existing root static/PWA tests: `node --test tests/*.test.js`
  - Python backend & E2E tests: `python -m pytest tests/unit tests/integration tests/e2e`
  ```
  after:
  ```
  - Full test suite (unit, integration, E2E, live-smoke): `python -m pytest tests/unit tests/integration tests/e2e tests/live-smoke`
  ```

- 2026-12-27 16:36 IST · `AGENTS.md` · line 11 (before) → line 10 (after)

  before:
  ```
  - Serve `frontend/` locally: `python -m http.server 5173 --directory frontend`
  - Syntax check frontend JS: `node --check frontend/js/app.js`
  ```
  after:
  ```
  - Serve `frontend/` locally: `npm run dev` (or `python -m http.server 5173 --directory frontend`)
  - Syntax check all `frontend/` JS files: `npm run check`
  ```

- 2026-12-27 16:36 IST · `AGENTS.md` · line 17 (before) → line 16 (after)

  before:
  ```
  - Preserve GitHub (`krishsangani8628/DailySarvam_DS`) and Vercel (`https://dailysarvam.vercel.app`) connections and existing root live paths until an explicit cutover is approved.
  - Never commit secrets or `.env` values. `.env.example` keeps `NAME=` placeholders only.
  ```
  after:
  ```
  - Work on `main` only with commit message `Updated`. Preserve GitHub (`krishsangani8628/DailySarvam_DS`) and Vercel (`https://dailysarvam.vercel.app`) connections serving `frontend/`.
  - Never commit secrets, `.env` values, `commit.md`, `SKILL.md`, or `ARCHITECTURE.md`. `.env.example` keeps `NAME=` placeholders only.
  ```

## 2026-12-27 19:48 IST — commit f09dfba — message: Updated

### .gitignore — modified

- 2026-12-27 19:48 IST · `.gitignore` · line 1 (before) → line 2 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  package-lock.json
  ```

### .vercelignore — modified

- 2026-12-27 19:48 IST · `.vercelignore` · line 22 (before) → line 23 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  tsconfig.json
  package-lock.json
  frontend/src
  ```

### frontend/css/theme-patola.css — DELETED file (40 lines)
- 2026-12-27 19:48 IST · `frontend/css/theme-patola.css` · deleted obsolete split-theme stylesheet

### frontend/css/theme-sarvam.css — DELETED file (14 lines)
- 2026-12-27 19:48 IST · `frontend/css/theme-sarvam.css` · deleted obsolete split-theme stylesheet

### frontend/js/ts/motion/constellation-canvas.js — NEW file (137 lines)

### frontend/js/ts/motion/soft-motion.js — NEW file (118 lines)

### frontend/js/ts/theme/celestial-theme.js — NEW file (85 lines)

### frontend/js/ts/types/ui.js — NEW file (7 lines)

### frontend/src/motion/constellation-canvas.ts — NEW file (170 lines)

### frontend/src/motion/soft-motion.ts — NEW file (148 lines)

### frontend/src/theme/celestial-theme.ts — NEW file (91 lines)

### frontend/src/types/ui.ts — NEW file (70 lines)

### package.json — modified

- 2026-12-27 19:48 IST · `package.json` · line 9 (before) → line 10 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      "build": "tsc",
      "typecheck": "tsc --noEmit",
  ```

- 2026-12-27 19:48 IST · `package.json` · line 11 (before) → line 13 (after)

  before:
  ```
      "check": "node -e \"const fs=require('fs'),p=require('path'),cp=require('child_process');function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())walk(f);else if(f.endsWith('.js'))cp.execFileSync('node',['--check',f],{stdio:'inherit'});}}walk('frontend');console.log('frontend syntax ok')\""
  ```
  after:
  ```
      "check": "npx tsc --noEmit && node -e \"const fs=require('fs'),p=require('path'),cp=require('child_process');function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())walk(f);else if(f.endsWith('.js'))cp.execFileSync('node',['--check',f],{stdio:'inherit'});}}walk('frontend');console.log('frontend syntax ok')\""
    },
    "devDependencies": {
      "typescript": "^5.9.3"
  ```

### tsconfig.json — NEW file (18 lines)

## 2026-12-27 19:48 IST — commit 5b59ff7 — message: Updated

### backend/app/api/v1/sessions.py — modified

- 2026-12-27 19:48 IST · `backend/app/api/v1/sessions.py` · line 50 (before) → line 50 (after)

  before:
  ```
          "themes": ["blended", "sarvam", "patola"],
  ```
  after:
  ```
          "themes": ["celestial"],
  ```

### frontend/css/accessibility.css — modified

- 2026-12-27 19:48 IST · `frontend/css/accessibility.css` · line 6 (before) → line 7 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  ```

- 2026-12-27 19:48 IST · `frontend/css/accessibility.css` · line 11 (before) → line 22 (after)

  before:
  ```
    background: var(--ds-ink);
  ```
  after:
  ```
    background: var(--ds-primary);
  ```

- 2026-12-27 19:48 IST · `frontend/css/accessibility.css` · line 13 (before) → line 24 (after)

  before:
  ```
    padding: .65rem 1rem;
  ```
  after:
  ```
    padding: 0.65rem 1rem;
    border-radius: var(--ds-radius-pill);
  ```

- 2026-12-27 19:48 IST · `frontend/css/accessibility.css` · line 16 (before) → line 28 (after)

  before:
  ```
  .ds-skip-link:focus { left: 8px; top: 8px; }
  :focus-visible { outline: 3px solid var(--ds-saffron); outline-offset: 2px; }
  ```
  after:
  ```
  .ds-skip-link:focus { left: 12px; top: 12px; }
  :focus-visible { outline: 2px solid var(--ds-periwinkle); outline-offset: 2px; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/accessibility.css` · line 19 (before) → line 31 (after)

  before:
  ```
    *, *::before, *::after { animation: none !important; transition: none !important; }
  ```
  after:
  ```
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
    }
    .ds-reveal { opacity: 1 !important; transform: none !important; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/accessibility.css` · line 21 (before) → line 36 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/css/base.css — modified

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 8 (before) → line 8 (after)

  before:
  ```
  html, body { margin: 0; padding: 0; }
  ```
  after:
  ```
  html, body {
    margin: 0;
    padding: 0;
    scroll-behavior: smooth;
    background: var(--ds-void);
  }
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 10 (before) → line 15 (after)

  before:
  ```
    background: var(--ds-page);
  ```
  after:
  ```
    background: var(--ds-void);
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 12 (before) → line 17 (after)

  before:
  ```
    font-family: "Noto Sans Gujarati", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  ```
  after:
  ```
    font-family: "Inter", "Plus Jakarta Sans", "Noto Sans Gujarati", system-ui, -apple-system, "Segoe UI", sans-serif;
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 14 (before) → line 19 (after)

  before:
  ```
    line-height: 1.5;
  ```
  after:
  ```
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  h1, h2, h3 {
    color: var(--ds-ink);
    margin: 0 0 0.55rem;
    line-height: 1.24;
    letter-spacing: -0.015em;
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 16 (before) → line 29 (after)

  before:
  ```
  h1, h2, h3 { color: var(--ds-ink); margin: 0 0 .5rem; line-height: 1.25; }
  p { margin: 0 0 .75rem; }
  ```
  after:
  ```
  p { margin: 0 0 0.75rem; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 22 (before) → line 34 (after)

  before:
  ```
    padding: .6rem .75rem;
  ```
  after:
  ```
    padding: 0.65rem 0.9rem;
    border: 1px solid var(--ds-border);
    border-radius: var(--ds-radius-sm);
    background: var(--ds-input-bg);
    color: var(--ds-ink);
    transition: border-color 0.28s var(--ds-ease-silk), box-shadow 0.28s var(--ds-ease-silk);
  }
  input::placeholder, textarea::placeholder { color: rgba(148, 160, 206, 0.58); }
  input:focus, select:focus, textarea:focus {
    border-color: var(--ds-periwinkle);
    box-shadow: 0 0 0 3px rgba(124, 114, 255, 0.22);
    outline: none;
  }
  textarea { min-height: 120px; resize: vertical; }
  pre {
    background: rgba(5, 8, 22, 0.88);
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 25 (before) → line 52 (after)

  before:
  ```
    background: #FFFFFF;
  ```
  after:
  ```
    padding: 0.85rem;
    overflow-x: auto;
    color: var(--ds-ink-soft);
    font-size: 0.85rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/base.css` · line 27 (before) → line 56 (after)

  before:
  ```
  textarea { min-height: 110px; resize: vertical; }
  ```
  after:
  ```
  (deleted)
  ```

### frontend/css/components.css — modified

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 8 (before) → line 8 (after)

  before:
  ```
    background: var(--ds-panel);
  ```
  after:
  ```
    background: linear-gradient(165deg, rgba(16, 22, 56, 0.74) 0%, rgba(9, 13, 34, 0.86) 100%);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 11 (before) → line 11 (after)

  before:
  ```
    padding: 1.1rem;
  ```
  after:
  ```
    padding: 1.25rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 12 (before) → line 13 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    backdrop-filter: blur(18px);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 15 (before) → line 16 (after)

  before:
  ```
  .ds-hero-band {
    border-radius: var(--ds-radius-lg);
    padding: 1.5rem;
    margin-bottom: 1.25rem;
  ```
  after:
  ```

  .ds-card-accent {
    border-top: 1px solid rgba(165, 180, 252, 0.32);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 20 (before) → line 20 (after)

  before:
  ```
  .ds-hero-band h1, .ds-hero-band p { color: #FFFFFF; }
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 21 (before) → line 22 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    position: relative;
    overflow: hidden;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 25 (before) → line 27 (after)

  before:
  ```
    gap: .4rem;
  ```
  after:
  ```
    gap: 0.45rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 27 (before) → line 29 (after)

  before:
  ```
    padding: .55rem 1rem;
    border-radius: var(--ds-radius-sm);
    border: 1px solid var(--ds-border);
    background: #FFFFFF;
  ```
  after:
  ```
    padding: 0.58rem 1.2rem;
    border-radius: var(--ds-radius-pill);
    border: 1px solid rgba(165, 180, 252, 0.2);
    background: rgba(255, 255, 255, 0.05);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 32 (before) → line 35 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    font-size: 0.92rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 33 (before) → line 37 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    backdrop-filter: blur(12px);
    transition:
      transform 0.32s var(--ds-ease-silk),
      box-shadow 0.32s var(--ds-ease-silk),
      border-color 0.28s var(--ds-ease-silk),
      background 0.28s var(--ds-ease-silk);
  }

  .ds-btn:hover {
    transform: translateY(-2px);
    border-color: rgba(165, 180, 252, 0.42);
    background: rgba(255, 255, 255, 0.09);
  }

  .ds-btn:active {
    transform: translateY(0) scale(0.985);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 34 (before) → line 54 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 36 (before) → line 56 (after)

  before:
  ```
    background: var(--ds-primary);
    border-color: var(--ds-primary);
  ```
  after:
  ```
    background: linear-gradient(135deg, #564DF6 0%, #7C72FF 55%, #4F46E5 100%);
    border-color: rgba(199, 210, 254, 0.34);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 38 (before) → line 59 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    box-shadow: var(--ds-shadow-glow);
  }

  .ds-btn-primary:hover {
    background: linear-gradient(135deg, #635BFF 0%, #8B82FF 55%, #5B54F5 100%);
    box-shadow:
      0 14px 38px rgba(99, 102, 241, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 39 (before) → line 68 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 41 (before) → line 70 (after)

  before:
  ```
    background: var(--ds-accent);
    border-color: var(--ds-accent);
    color: #FFFFFF;
  ```
  after:
  ```
    background: linear-gradient(135deg, rgba(45, 212, 191, 0.2) 0%, rgba(86, 77, 246, 0.24) 100%);
    border-color: rgba(45, 212, 191, 0.38);
    color: #E6FFFA;
  }

  .ds-btn-accent:hover {
    border-color: rgba(45, 212, 191, 0.65);
    box-shadow: 0 10px 28px rgba(45, 212, 191, 0.2);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 44 (before) → line 79 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 46 (before) → line 81 (after)

  before:
  ```
    background: var(--ds-danger);
    border-color: var(--ds-danger);
    color: #FFFFFF;
  ```
  after:
  ```
    background: rgba(251, 113, 133, 0.14);
    border-color: rgba(251, 113, 133, 0.38);
    color: #FECDD3;
  }

  .ds-btn-danger:hover {
    background: rgba(251, 113, 133, 0.24);
    border-color: rgba(251, 113, 133, 0.65);
  }

  /* Quick-fill prompt chips */
  .ds-chip-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin: 0.65rem 0 0.8rem;
  }

  .ds-chip {
    padding: 0.34rem 0.78rem;
    border-radius: var(--ds-radius-pill);
    border: 1px solid rgba(148, 163, 255, 0.18);
    background: rgba(86, 77, 246, 0.09);
    color: var(--ds-ink-soft);
    font-size: 0.8rem;
    cursor: pointer;
    transition: background 0.25s var(--ds-ease-silk), border-color 0.25s var(--ds-ease-silk), transform 0.25s var(--ds-ease-silk);
  }

  .ds-chip:hover {
    background: rgba(124, 114, 255, 0.2);
    border-color: rgba(165, 180, 252, 0.42);
    transform: translateY(-1px);
  }

  ... (19 more added lines)
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 49 (before) → line 136 (after)

  before:
  ```
  (none)
  ```
  after:
  ```

  .ds-voice-orb-stage::before,
  .ds-voice-orb-stage::after {
    content: '';
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    border: 1px solid rgba(124, 114, 255, 0.36);
    pointer-events: none;
    animation: ds-orb-ring-breathe 4.6s var(--ds-ease-silk) infinite;
  }

  .ds-voice-orb-stage::after {
    inset: -11px;
    border-color: rgba(165, 180, 252, 0.18);
    animation-delay: 1.3s;
  }
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 51 (before) → line 155 (after)

  before:
  ```
    width: 72px;
    height: 72px;
  ```
  after:
  ```
    position: relative;
    z-index: 2;
    width: 58px;
    height: 58px;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 54 (before) → line 160 (after)

  before:
  ```
    border: 3px solid #FFFFFF;
    background: var(--ds-saffron);
    color: #191D46;
    font-size: 1.5rem;
  ```
  after:
  ```
    border: 1px solid rgba(255, 255, 255, 0.38);
    background: radial-gradient(circle at 32% 28%, #A5B4FC 0%, #564DF6 48%, #2E239B 100%);
    color: #FFFFFF;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.88rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 59 (before) → line 169 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    box-shadow:
      0 8px 26px rgba(86, 77, 246, 0.52),
      inset 0 2px 6px rgba(255, 255, 255, 0.35);
    transition: transform 0.34s var(--ds-ease-silk), box-shadow 0.34s var(--ds-ease-silk);
  }

  .ds-voice-orb:hover {
    transform: scale(1.06);
  }

  .ds-voice-orb.is-active {
    background: radial-gradient(circle at 32% 28%, #99F6E4 0%, #2DD4BF 45%, #4F46E5 100%);
    box-shadow:
      0 0 0 10px rgba(45, 212, 191, 0.18),
      0 12px 34px rgba(45, 212, 191, 0.45);
  }

  .ds-voice-orb-stage.is-active::before {
    border-color: rgba(45, 212, 191, 0.6);
    animation: ds-orb-ripple 1.8s var(--ds-ease-silk) infinite;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 60 (before) → line 190 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 64 (before) → line 194 (after)

  before:
  ```
    padding: .2rem .6rem;
    border-radius: 999px;
    font-size: .78rem;
  ```
  after:
  ```
    gap: 0.3rem;
    padding: 0.24rem 0.68rem;
    border-radius: var(--ds-radius-pill);
    font-size: 0.77rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 68 (before) → line 199 (after)

  before:
  ```
    background: #EEF0F8;
    color: var(--ds-ink);
  ```
  after:
  ```
    background: rgba(148, 163, 255, 0.12);
    border: 1px solid rgba(148, 163, 255, 0.22);
    color: var(--ds-ink-soft);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 70 (before) → line 203 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 72 (before) → line 205 (after)

  before:
  ```
  .ds-badge-verified { background: #DFF5EB; color: #15593E; }
  .ds-badge-waiting { background: #FEF3C7; color: #7C4A0B; }
  .ds-badge-blocked { background: #FDE8E8; color: #962620; }
  .ds-badge-executing { background: #E4F2F1; color: #11524E; }
  ```
  after:
  ```
  .ds-badge-verified {
    background: rgba(52, 211, 153, 0.14);
    border-color: rgba(52, 211, 153, 0.34);
    color: #6EE7B7;
  }
  .ds-badge-waiting {
    background: rgba(251, 191, 36, 0.14);
    border-color: rgba(251, 191, 36, 0.34);
    color: #FDE68A;
  }
  .ds-badge-blocked {
    background: rgba(251, 113, 133, 0.14);
    border-color: rgba(251, 113, 133, 0.36);
    color: #FDA4AF;
  }
  .ds-badge-executing {
    background: rgba(56, 189, 248, 0.14);
    border-color: rgba(56, 189, 248, 0.36);
    color: #7DD3FC;
  }
  .ds-notice-preview {
    background: rgba(86, 77, 246, 0.12);
    border-color: rgba(165, 180, 252, 0.28);
    color: var(--ds-ink-soft);
  }
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 77 (before) → line 233 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    display: flex;
    align-items: center;
    gap: 0.55rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 79 (before) → line 237 (after)

  before:
  ```
    padding: .6rem .8rem;
    border: none;
  ```
  after:
  ```
    padding: 0.62rem 0.85rem;
    border: 1px solid transparent;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 82 (before) → line 241 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    color: var(--ds-muted);
    font-size: 0.9rem;
    font-weight: 500;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 84 (before) → line 245 (after)

  before:
  ```
    margin-bottom: .25rem;
    min-height: 44px;
  ```
  after:
  ```
    margin-bottom: 0.25rem;
    min-height: 42px;
    transition:
      background 0.25s var(--ds-ease-silk),
      color 0.25s var(--ds-ease-silk),
      border-color 0.25s var(--ds-ease-silk),
      transform 0.25s var(--ds-ease-silk);
  }

  .ds-nav-btn:hover {
    background: rgba(124, 114, 255, 0.1);
    color: var(--ds-ink);
    transform: translateX(2px);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 86 (before) → line 259 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 88 (before) → line 261 (after)

  before:
  ```
    background: var(--ds-primary);
  ```
  after:
  ```
    background: linear-gradient(135deg, rgba(86, 77, 246, 0.28) 0%, rgba(124, 114, 255, 0.14) 100%);
    border-color: rgba(165, 180, 252, 0.32);
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 90 (before) → line 265 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    box-shadow: inset 3px 0 0 #818CF8;
  ```

- 2026-12-27 19:48 IST · `frontend/css/components.css` · line 92 (before) → line 268 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .ds-select-pill {
    width: auto;
    min-height: 36px;
    padding: 0.32rem 0.78rem;
    border-radius: var(--ds-radius-pill);
    background: rgba(15, 20, 52, 0.85);
    border: 1px solid rgba(165, 180, 252, 0.22);
    color: var(--ds-ink-soft);
    font-size: 0.84rem;
  }
  ```

### frontend/css/layout.css — modified

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 7 (before) → line 7 (after)

  before:
  ```
  .ds-shell {
    display: grid;
    grid-template-columns: 240px 1fr;
    min-height: 100vh;
  ```
  after:
  ```
  .ds-header-wrap {
    position: sticky;
    top: 12px;
    z-index: 40;
    max-width: calc(var(--ds-content-width) - 24px);
    margin: 12px auto 0;
    padding: 0 12px;
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 11 (before) → line 15 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 13 (before) → line 16 (after)

  before:
  ```
    position: sticky;
    top: 0;
    z-index: 30;
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 19 (before) → line 20 (after)

  before:
  ```
    gap: .75rem;
    padding: .75rem 1.25rem;
    background: var(--ds-panel);
    border-bottom: 1px solid var(--ds-border);
  ```
  after:
  ```
    gap: 0.85rem;
    padding: 0.55rem 0.75rem 0.55rem 1.05rem;
    border-radius: var(--ds-radius-pill);
    background: rgba(10, 14, 38, 0.74);
    border: 1px solid rgba(165, 180, 252, 0.16);
    backdrop-filter: blur(22px) saturate(160%);
    -webkit-backdrop-filter: blur(22px) saturate(160%);
    box-shadow:
      0 14px 38px rgba(2, 4, 18, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }

  .ds-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    text-decoration: none;
    color: var(--ds-ink);
    cursor: pointer;
  }

  .ds-brand strong {
    font-size: 1.02rem;
    letter-spacing: -0.015em;
  }

  .ds-header-nav {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .ds-header-link {
    border: 1px solid transparent;
    background: transparent;
  ... (7 more added lines)
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 23 (before) → line 63 (after)

  before:
  ```
  (none)
  ```
  after:
  ```

  .ds-header-link:hover {
    color: var(--ds-ink);
    background: rgba(124, 114, 255, 0.1);
  }

  .ds-header-link.is-active {
    color: var(--ds-ink);
    background: rgba(124, 114, 255, 0.18);
    border-color: rgba(165, 180, 252, 0.24);
  }

  .ds-shell {
    display: grid;
    grid-template-columns: 248px 1fr;
    max-width: var(--ds-content-width);
    margin: 0 auto;
    padding: 1rem 12px 2.5rem;
    gap: 1.15rem;
    min-height: calc(100vh - 86px);
  }
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 25 (before) → line 86 (after)

  before:
  ```
    background: var(--ds-panel);
    border-right: 1px solid var(--ds-border);
    padding: 1rem .75rem;
  ```
  after:
  ```
    position: sticky;
    top: 90px;
    align-self: start;
    border-radius: var(--ds-radius-md);
    background: rgba(9, 13, 35, 0.66);
    border: 1px solid var(--ds-border);
    backdrop-filter: blur(18px);
    padding: 0.85rem 0.65rem;
    box-shadow: var(--ds-shadow-card);
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 28 (before) → line 96 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 30 (before) → line 97 (after)

  before:
  ```
    max-width: var(--ds-content-width);
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 32 (before) → line 99 (after)

  before:
  ```
    margin: 0 auto;
    padding: 1.25rem;
  ```
  after:
  ```
    min-width: 0;
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 34 (before) → line 101 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 37 (before) → line 104 (after)

  before:
  ```
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1rem;
  ```
  after:
  ```
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 0.9rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 40 (before) → line 106 (after)

  before:
  ```
  .ds-row { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
  .ds-between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem; }
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/css/layout.css` · line 42 (before) → line 108 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .ds-row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }
  .ds-between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.65rem; }
  ```

### frontend/css/modules.css — modified

- 2026-12-27 19:48 IST · `frontend/css/modules.css` · line 7 (before) → line 8 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/css/modules.css` · line 9 (before) → line 10 (after)

  before:
  ```
    background: var(--ds-surface);
  ```
  after:
  ```
    background: rgba(11, 16, 42, 0.72);
  ```

- 2026-12-27 19:48 IST · `frontend/css/modules.css` · line 12 (before) → line 13 (after)

  before:
  ```
    padding: .9rem;
    margin-bottom: .7rem;
  ```
  after:
  ```
    padding: 1rem;
    margin-bottom: 0.75rem;
    transition: border-color 0.28s var(--ds-ease-silk), background 0.28s var(--ds-ease-silk);
  }

  .ds-item-card:hover {
    border-color: rgba(165, 180, 252, 0.28);
    background: rgba(14, 20, 52, 0.84);
  ```

- 2026-12-27 19:48 IST · `frontend/css/modules.css` · line 15 (before) → line 21 (after)

  before:
  ```
  .ds-item-card.is-emergency { border-left: 5px solid var(--ds-vermilion); }
  .ds-muted { color: var(--ds-muted); font-size: .9rem; }
  .ds-timeline { list-style: none; padding: 0; margin: .5rem 0; }
  .ds-timeline li { padding: .35rem 0 .35rem .9rem; border-left: 2px solid var(--ds-border); }
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/css/modules.css` · line 19 (before) → line 23 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .ds-item-card.is-emergency {
    border-left: 4px solid var(--ds-vermilion);
  }

  .ds-muted { color: var(--ds-muted); font-size: 0.9rem; }

  .ds-timeline { list-style: none; padding: 0; margin: 0.65rem 0; }
  .ds-timeline li {
    padding: 0.42rem 0 0.42rem 0.95rem;
    border-left: 2px solid rgba(165, 180, 252, 0.24);
    color: var(--ds-ink-soft);
  }
  ```

### frontend/css/responsive.css — modified

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 8 (before) → line 9 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    .ds-header-nav { display: none; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 10 (before) → line 12 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      position: static;
  ```

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 13 (before) → line 15 (after)

  before:
  ```
      border-right: none;
      border-bottom: 1px solid var(--ds-border);
      gap: .35rem;
  ```
  after:
  ```
      gap: 0.35rem;
      padding: 0.6rem;
  ```

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 17 (before) → line 18 (after)

  before:
  ```
    .ds-nav-btn { width: auto; white-space: nowrap; }
  ```
  after:
  ```
    .ds-nav-btn { width: auto; white-space: nowrap; margin-bottom: 0; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 20 (before) → line 21 (after)

  before:
  ```
    .ds-main { padding: .85rem; }
    .ds-hero-band { padding: 1.1rem; }
  ```
  after:
  ```
    .ds-header-wrap { top: 8px; padding: 0 8px; }
    .ds-header { border-radius: 20px; padding: 0.55rem 0.75rem; flex-wrap: wrap; }
    .ds-hero-band { padding: 1.5rem 1.05rem 2.1rem; }
    .ds-horizon-arc { bottom: -56%; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 24 (before) → line 27 (after)

  before:
  ```
    .ds-main { padding: .6rem; }
  ```
  after:
  ```
    .ds-shell { padding: 0.6rem 8px 1.8rem; }
  ```

- 2026-12-27 19:48 IST · `frontend/css/responsive.css` · line 27 (before) → line 29 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/css/theme.css — NEW file (277 lines)

### frontend/css/tokens.css — modified

- 2026-12-27 19:48 IST · `frontend/css/tokens.css` · line 7 (before) → line 7 (after)

  before:
  ```
  /* DailySarvam proposed design tokens — Section 12.2 */
  :root {
    --ds-ink: #191D46;
    --ds-indigo: #302B74;
    --ds-violet: #6254A6;
    --ds-ivory: #FBF7EE;
    --ds-paper: #FFFDF8;
    --ds-surface: #FFFFFF;
    --ds-vermilion: #B63D36;
    --ds-peacock: #176C68;
    --ds-saffron: #D99A2B;
    --ds-antique-gold: #B88A3B;
    --ds-charcoal: #272A33;
    --ds-muted: #525766;
    --ds-border: #E7DFD0;
    --ds-success: #237A59;
    --ds-warning: #8C5A14;
    --ds-danger: #B63D36;
    --ds-radius-sm: 10px;
    --ds-radius-md: 16px;
    --ds-radius-lg: 24px;
    --ds-shadow-card: 0 8px 28px rgba(25, 29, 70, .08);
    --ds-content-width: 1280px;
  }
  ```
  after:
  ```
  /* DailySarvam Unified Celestial Theme Tokens */
  :root,
  [data-theme="celestial"] {
    color-scheme: dark;
  ```

- 2026-12-27 19:48 IST · `frontend/css/tokens.css` · line 32 (before) → line 12 (after)

  before:
  ```
  [data-theme="sarvam"] {
    --ds-page: #F5F6FB;
    --ds-panel: #FFFFFF;
    --ds-primary: #302B74;
    --ds-accent: #6254A6;
    --ds-decoration-opacity: .035;
  }
  ```
  after:
  ```
    --ds-void: #040614;
    --ds-obsidian: #080C22;
    --ds-page: #040614;
    --ds-panel: rgba(12, 17, 44, 0.72);
    --ds-glass: rgba(13, 18, 46, 0.72);
    --ds-glass-elevated: rgba(18, 25, 62, 0.84);
    --ds-surface: rgba(10, 14, 36, 0.8);
    --ds-input-bg: rgba(7, 10, 28, 0.86);
  ```

- 2026-12-27 19:48 IST · `frontend/css/tokens.css` · line 40 (before) → line 21 (after)

  before:
  ```
  [data-theme="patola"] {
    --ds-page: #FBF7EE;
    --ds-panel: #FFFDF8;
    --ds-primary: #191D46;
    --ds-accent: #B63D36;
    --ds-decoration-opacity: .09;
  }
  ```
  after:
  ```
    --ds-ink: #F4F6FF;
    --ds-ink-soft: #C7D2FE;
    --ds-charcoal: #E4E8FF;
    --ds-muted: #94A0CE;
  ```

- 2026-12-27 19:48 IST · `frontend/css/tokens.css` · line 48 (before) → line 26 (after)

  before:
  ```
  [data-theme="blended"] {
    --ds-page: #F7F5F0;
    --ds-panel: #FFFFFF;
    --ds-primary: #302B74;
    --ds-accent: #176C68;
    --ds-decoration-opacity: .06;
  }
  ```
  after:
  ```
    --ds-primary: #564DF6;
    --ds-primary-bright: #7C72FF;
    --ds-indigo: #4F46E5;
    --ds-violet: #7C6DF9;
    --ds-periwinkle: #A5B4FC;
    --ds-accent: #2DD4BF;
    --ds-peacock: #2DD4BF;
    --ds-saffron: #F2C97D;
    --ds-antique-gold: #D9A95B;
    --ds-vermilion: #FB7185;

    --ds-border: rgba(148, 163, 255, 0.14);
    --ds-border-active: rgba(165, 180, 252, 0.34);
  ```

- 2026-12-27 19:48 IST · `frontend/css/tokens.css` · line 55 (before) → line 40 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    --ds-success: #34D399;
    --ds-warning: #FBBF24;
    --ds-danger: #FB7185;

    --ds-radius-xs: 8px;
    --ds-radius-sm: 12px;
    --ds-radius-md: 18px;
    --ds-radius-lg: 28px;
    --ds-radius-pill: 999px;

    --ds-shadow-card:
      0 20px 50px rgba(2, 4, 16, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.08);
    --ds-shadow-glow:
      0 10px 32px rgba(86, 77, 246, 0.38),
      inset 0 1px 0 rgba(255, 255, 255, 0.25);

    --ds-ease-silk: cubic-bezier(0.22, 1, 0.36, 1);
    --ds-content-width: 1320px;
  }
  ```

### frontend/index.html — modified

- 2026-12-27 19:48 IST · `frontend/index.html` · line 8 (before) → line 8 (after)

  before:
  ```
  <html lang="gu" data-theme="blended">
  ```
  after:
  ```
  <html lang="gu" data-theme="celestial">
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 12 (before) → line 13 (after)

  before:
  ```
    <title>DailySarvam — Speak once. Get the work handled.</title>
  ```
  after:
  ```
    <title>DailySarvam — One Voice. Every Work Handled.</title>
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 14 (before) → line 15 (after)

  before:
  ```
    <meta name="theme-color" content="#302B74">
  ```
  after:
  ```
    <meta name="theme-color" content="#050716">
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 18 (before) → line 19 (after)

  before:
  ```
    <link rel="stylesheet" href="./css/theme-sarvam.css">
    <link rel="stylesheet" href="./css/theme-patola.css">
  ```
  after:
  ```
    <link rel="stylesheet" href="./css/theme.css">
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 26 (before) → line 27 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 30 (before) → line 31 (after)

  before:
  ```
    <header id="app-header" class="ds-header"></header>
  ```
  after:
  ```
    <div class="ds-header-wrap">
      <header id="app-header" class="ds-header"></header>
    </div>
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 38 (before) → line 40 (after)

  before:
  ```
  </html>
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/index.html` · line 39 (before) → line 42 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  </html>
  ```

### frontend/js/app.js — modified

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 11 (before) → line 12 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { applyCelestialTheme, QUICK_INTAKE_PROMPTS } from './ts/theme/celestial-theme.js';
  import { mountConstellationCanvas } from './ts/motion/constellation-canvas.js';
  import { initSoftMotion } from './ts/motion/soft-motion.js';
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 32 (before) → line 36 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  let heroCanvasHandle = null;
  let softMotionHandle = null;
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 63 (before) → line 69 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    if (heroCanvasHandle) {
      heroCanvasHandle.destroy();
      heroCanvasHandle = null;
    }
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 69 (before) → line 79 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    const canvas = document.getElementById('ds-hero-canvas');
    if (canvas) {
      heroCanvasHandle = mountConstellationCanvas(canvas);
    }
    if (!softMotionHandle) {
      softMotionHandle = initSoftMotion(document.body);
    } else {
      softMotionHandle.refresh(document.body);
    }
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 73 (before) → line 91 (after)

  before:
  ```
  function bindInteractions() {
    const themeSel = document.getElementById('ds-theme-select');
    if (themeSel) {
      themeSel.onchange = async () => {
        document.documentElement.setAttribute('data-theme', themeSel.value);
        setState({ theme: themeSel.value });
        await saveUiPreferences({ theme: themeSel.value });
      };
  ```
  after:
  ```
  function focusIntakeArea(prefillText = null) {
    const focusEl = () => {
      const inp = document.getElementById('ds-intake-text');
      if (!inp) return;
      if (prefillText !== null) inp.value = prefillText;
      inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
      inp.focus();
    };
    if (store.route !== 'dashboard' && store.route !== 'requests') {
      navigate('dashboard');
      window.requestAnimationFrame(focusEl);
      return;
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 81 (before) → line 104 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    focusEl();
  }

  function bindInteractions() {
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 90 (before) → line 117 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      if (btn.getAttribute('role') === 'button') {
        btn.onkeydown = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            navigate(btn.getAttribute('data-route'));
          }
        };
      }
    });

    const hdrCta = document.getElementById('ds-hdr-cta');
    if (hdrCta) {
      hdrCta.onclick = () => focusIntakeArea(null);
    }
    const heroPrimary = document.getElementById('ds-hero-cta-primary');
    if (heroPrimary) {
      heroPrimary.onclick = () => focusIntakeArea(null);
    }
    const heroDemo = document.getElementById('ds-hero-cta-demo');
    if (heroDemo) {
      heroDemo.onclick = () => focusIntakeArea(QUICK_INTAKE_PROMPTS[0]?.text || '');
    }
    document.querySelectorAll('[data-quick-prompt]').forEach((chip) => {
      chip.onclick = () => {
        const text = chip.getAttribute('data-quick-prompt') || '';
        focusIntakeArea(text);
      };
  ```

- 2026-12-27 19:48 IST · `frontend/js/app.js` · line 225 (before) → line 279 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    applyCelestialTheme(document);
  ```

### frontend/js/components/header.js — modified

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 9 (before) → line 10 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  const HEADER_ROUTES = [
    { id: 'dashboard', label: 'Home' },
    { id: 'requests', label: 'Intake' },
    { id: 'services', label: 'Services' },
    { id: 'bookings', label: 'Bookings' },
    { id: 'memory', label: 'Sites' }
  ];
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 10 (before) → line 19 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    const isLive = store.guestSession && !store.guestSession.static_preview;
    const statusClass = isLive ? 'ds-badge-verified' : 'ds-badge-executing';
    const statusText = !store.guestSession
      ? 'Connecting...'
      : isLive
        ? 'Workspace Live'
        : 'Preview Ready';
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 12 (before) → line 28 (after)

  before:
  ```
      <div class="ds-row">
        <img src="./assets/brand/dailysarvam-mark.svg" width="32" height="32" alt="DailySarvam logo">
  ```
  after:
  ```
      <div class="ds-brand" data-route="dashboard" role="button" tabindex="0" aria-label="DailySarvam home">
        <img src="./assets/brand/dailysarvam-mark.svg" width="28" height="28" alt="DailySarvam logo">
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 15 (before) → line 30 (after)

  before:
  ```
        <span class="ds-badge">${store.guestSession ? 'Guest Workspace Active' : 'Connecting...'}</span>
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 16 (before) → line 32 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      <nav class="ds-header-nav" aria-label="Primary quick navigation">
        ${HEADER_ROUTES.map(
          (r) => `<button class="ds-header-link ${store.route === r.id ? 'is-active' : ''}" data-route="${r.id}" type="button">${r.label}</button>`
        ).join('')}
      </nav>
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 18 (before) → line 37 (after)

  before:
  ```
        <label for="ds-theme-select" class="sr-only">Theme</label>
        <select id="ds-theme-select" aria-label="Theme switcher" style="width:auto">
          ${FRONTEND_CONFIG.THEMES.map((th) => `<option value="${th.id}" ${store.theme === th.id ? 'selected' : ''}>${th.label}</option>`).join('')}
        </select>
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 23 (before) → line 39 (after)

  before:
  ```
        <select id="ds-lang-select" aria-label="Language switcher" style="width:auto">
  ```
  after:
  ```
        <select id="ds-lang-select" class="ds-select-pill" aria-label="Language switcher">
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 25 (before) → line 42 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
        <span class="ds-badge ${statusClass}">${statusText}</span>
        <button id="ds-hdr-cta" class="ds-btn ds-btn-primary" style="min-height:36px;padding:0.35rem 0.95rem;font-size:0.84rem" type="button">Speak / Intake</button>
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/header.js` · line 29 (before) → line 46 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/components/sidebar.js — modified

- 2026-12-27 19:48 IST · `frontend/js/components/sidebar.js` · line 9 (before) → line 10 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  const ROUTE_GLYPHS = {
    dashboard: '✦',
    requests: '◈',
    services: '◎',
    bookings: '◷',
    complaints: '◇',
    medical: '✚',
    family: '❖',
    finance: '₹',
    learning: '◔',
    memory: '⌖',
    settings: '⚙'
  };
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/sidebar.js` · line 12 (before) → line 26 (after)

  before:
  ```
      (r) => `<button class="ds-nav-btn ${store.route === r.id ? 'is-active' : ''}" data-route="${r.id}" type="button">${r.label}</button>`
  ```
  after:
  ```
      (r) => `
        <button class="ds-nav-btn ${store.route === r.id ? 'is-active' : ''}" data-route="${r.id}" type="button">
          <span aria-hidden="true" style="opacity:.78;width:1.1rem;text-align:center">${ROUTE_GLYPHS[r.id] || '•'}</span>
          <span>${r.label}</span>
        </button>
      `
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/sidebar.js` · line 15 (before) → line 33 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/components/voice-orb.js — modified

- 2026-12-27 19:48 IST · `frontend/js/components/voice-orb.js` · line 12 (before) → line 12 (after)

  before:
  ```
      <div class="ds-row">
        <button id="ds-voice-orb" class="ds-voice-orb ${active ? 'is-active' : ''}" type="button" aria-label="${active ? 'Stop voice session' : 'Start Laxmi voice assistant'}">
          ${active ? 'Stop' : 'Mic'}
        </button>
        <div>
  ```
  after:
  ```
      <div class="ds-voice-orb-shell">
        <div class="ds-voice-orb-stage ${active ? 'is-active' : ''}">
          <button id="ds-voice-orb" class="ds-voice-orb ${active ? 'is-active' : ''}" type="button" aria-label="${active ? 'Stop voice session' : 'Start Laxmi voice assistant'}">
            ${active ? 'Stop' : 'Mic'}
          </button>
        </div>
        <div style="text-align:left">
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/voice-orb.js` · line 18 (before) → line 20 (after)

  before:
  ```
          <div class="ds-muted">Voice state: <span id="ds-voice-phase">${voiceSessionState.phase}</span></div>
  ```
  after:
  ```
          <div class="ds-muted">Voice status: <span id="ds-voice-phase">${voiceSessionState.phase}</span></div>
  ```

- 2026-12-27 19:48 IST · `frontend/js/components/voice-orb.js` · line 23 (before) → line 24 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/config.js — modified

- 2026-12-27 19:48 IST · `frontend/js/config.js` · line 6 (before) → line 7 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { CELESTIAL_THEME } from './ts/theme/celestial-theme.js';
  ```

- 2026-12-27 19:48 IST · `frontend/js/config.js` · line 9 (before) → line 11 (after)

  before:
  ```
    THEMES: [
      { id: 'blended', label: 'Blended (Sarvam + Patola)' },
      { id: 'sarvam', label: 'Sarvam Modern' },
      { id: 'patola', label: 'Patola Heritage' }
    ],
  ```
  after:
  ```
    THEME: CELESTIAL_THEME,
  ```

- 2026-12-27 19:48 IST · `frontend/js/config.js` · line 28 (before) → line 25 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/core/error-ui.js — modified

- 2026-12-27 19:48 IST · `frontend/js/core/error-ui.js` · line 9 (before) → line 9 (after)

  before:
  ```
    return `<div class="ds-card ds-badge-blocked" role="alert">${String(err)}</div>`;
  ```
  after:
  ```
    const text = String(err);
    const isStaticNotice = text.startsWith('Static Preview Mode:');
    const cls = isStaticNotice ? 'ds-card ds-notice-preview ds-reveal' : 'ds-card ds-badge-blocked ds-reveal';
    return `<div class="${cls}" role="${isStaticNotice ? 'status' : 'alert'}">${text}</div>`;
  ```

- 2026-12-27 19:48 IST · `frontend/js/core/error-ui.js` · line 11 (before) → line 13 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/core/guest-session.js — modified

- 2026-12-27 19:48 IST · `frontend/js/core/guest-session.js` · line 8 (before) → line 9 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { applyCelestialTheme, CELESTIAL_THEME } from '../ts/theme/celestial-theme.js';
  ```

- 2026-12-27 19:48 IST · `frontend/js/core/guest-session.js` · line 62 (before) → line 64 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    applyCelestialTheme(document);
  ```

- 2026-12-27 19:48 IST · `frontend/js/core/guest-session.js` · line 64 (before) → line 66 (after)

  before:
  ```
    if (prefs?.theme) {
      document.documentElement.setAttribute('data-theme', prefs.theme);
      setState({ theme: prefs.theme, language: prefs.language || preferredLanguage });
  ```
  after:
  ```
    if (prefs?.language) {
      setState({ theme: CELESTIAL_THEME.id, language: prefs.language || preferredLanguage });
  ```

- 2026-12-27 19:48 IST · `frontend/js/core/guest-session.js` · line 102 (before) → line 103 (after)

  before:
  ```
  export async function saveUiPreferences({ theme, language }) {
    const next = { theme: theme || store.theme, language: language || store.language };
  ```
  after:
  ```
  export async function saveUiPreferences({ language } = {}) {
    const next = { theme: CELESTIAL_THEME.id, language: language || store.language };
  ```

### frontend/js/core/state-store.js — modified

- 2026-12-27 19:48 IST · `frontend/js/core/state-store.js` · line 7 (before) → line 8 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { CELESTIAL_THEME } from '../ts/theme/celestial-theme.js';
  ```

- 2026-12-27 19:48 IST · `frontend/js/core/state-store.js` · line 10 (before) → line 11 (after)

  before:
  ```
    theme: 'blended',
  ```
  after:
  ```
    theme: CELESTIAL_THEME.id,
  ```

- 2026-12-27 19:48 IST · `frontend/js/core/state-store.js` · line 25 (before) → line 25 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/intake/batch-progress.js — modified

- 2026-12-27 19:48 IST · `frontend/js/intake/batch-progress.js` · line 15 (before) → line 15 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/intake/batch-review.js — modified

- 2026-12-27 19:48 IST · `frontend/js/intake/batch-review.js` · line 23 (before) → line 23 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/intake/clarification-panel.js — modified

- 2026-12-27 19:48 IST · `frontend/js/intake/clarification-panel.js` · line 23 (before) → line 23 (after)

  before:
  ```
      <div class="ds-card" role="region" aria-label="Next Question">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal" role="region" aria-label="Next Question">
  ```

### frontend/js/modules/appointments.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/appointments.js` · line 14 (before) → line 14 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/bookings.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/bookings.js` · line 12 (before) → line 12 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/calls.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/calls.js` · line 10 (before) → line 10 (after)

  before:
  ```
      <div class="ds-card"><p class="ds-muted">Live outbound PSTN calls require verified Sarvam Voice Agents telephony credentials and explicit R2 approval. Original transcripts and English translations are kept strictly separate.</p></div>
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal"><p class="ds-muted">Live outbound PSTN calls require verified Sarvam Voice Agents telephony credentials and explicit R2 approval. Original transcripts and English translations are kept strictly separate.</p></div>
  ```

### frontend/js/modules/complaints.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/complaints.js` · line 10 (before) → line 10 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/dashboard.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/dashboard.js` · line 17 (before) → line 17 (after)

  before:
  ```
      <section class="ds-hero-band">
  ```
  after:
  ```
      <section class="ds-hero-band ds-reveal">
        <canvas id="ds-hero-canvas" class="ds-hero-canvas" aria-hidden="true"></canvas>
  ```

- 2026-12-27 19:48 IST · `frontend/js/modules/dashboard.js` · line 19 (before) → line 20 (after)

  before:
  ```
        <div style="position:relative">
          <h1>DailySarvam — Your voice, your everyday work, handled.</h1>
          <p>Speak one problem or dump everything at once (home repairs, office, warehouse, school meeting, bills, reports). DailySarvam organises, clarifies, executes safely, and preserves verified evidence.</p>
  ```
  after:
  ```
        <div class="ds-horizon-arc" aria-hidden="true"></div>
        <div class="ds-hero-inner">
          <div class="ds-eyebrow-pill">
            <span class="ds-eyebrow-tag">New</span>
            <span>Multilingual Voice-to-Action Companion · 11 Languages</span>
          </div>
          <h1 class="ds-hero-title">
            One Voice.<br>
            <span class="ds-hero-accent">Every Everyday Work, Handled.</span>
          </h1>
          <p class="ds-hero-lead">
            Speak one problem or dump everything at once (home repairs, office, warehouse, school meeting, bills, medical reports).
            DailySarvam organises, clarifies, executes with explicit approval, and keeps verified evidence.
          </p>
  ```

- 2026-12-27 19:48 IST · `frontend/js/modules/dashboard.js` · line 22 (before) → line 35 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
          <div class="ds-row" style="justify-content:center;margin-top:.35rem">
            <button id="ds-hero-cta-primary" class="ds-btn ds-btn-primary" type="button">Organise Work Now</button>
            <button id="ds-hero-cta-demo" class="ds-btn" type="button">Try Gujarati Multi-Dump</button>
          </div>
  ```

- 2026-12-27 19:48 IST · `frontend/js/modules/dashboard.js` · line 33 (before) → line 48 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/modules/documents.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/documents.js` · line 8 (before) → line 8 (after)

  before:
  ```
    return `<div class="ds-card"><h2>Documents</h2><p class="ds-muted">Documents are processed via asynchronous Document AI jobs with page provenance.</p></div>`;
  ```
  after:
  ```
    return `<div class="ds-card ds-glass-interactive ds-reveal"><h2>Documents</h2><p class="ds-muted">Documents are processed via asynchronous Document AI jobs with page provenance.</p></div>`;
  ```

### frontend/js/modules/family.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/family.js` · line 10 (before) → line 10 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/finance.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/finance.js` · line 10 (before) → line 10 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/learning.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/learning.js` · line 10 (before) → line 10 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/medical.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/medical.js` · line 12 (before) → line 12 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/memory.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/memory.js` · line 12 (before) → line 12 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

- 2026-12-27 19:48 IST · `frontend/js/modules/memory.js` · line 22 (before) → line 22 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/services.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/services.js` · line 19 (before) → line 19 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/modules/settings.js — modified

- 2026-12-27 19:48 IST · `frontend/js/modules/settings.js` · line 10 (before) → line 10 (after)

  before:
  ```
      <div class="ds-card">
  ```
  after:
  ```
      <div class="ds-card ds-glass-interactive ds-reveal">
  ```

### frontend/js/voice/text-intake.js — modified

- 2026-12-27 19:48 IST · `frontend/js/voice/text-intake.js` · line 6 (before) → line 7 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { QUICK_INTAKE_PROMPTS } from '../ts/theme/celestial-theme.js';
  ```

- 2026-12-27 19:48 IST · `frontend/js/voice/text-intake.js` · line 11 (before) → line 12 (after)

  before:
  ```
      <div class="ds-card">
        <label for="ds-intake-text"><strong>Speak or describe one or many problems in any Indian language</strong></label>
        <p class="ds-muted">Example: "ઘરમાં પાણીની પાઇપ લીક છે, TV blur થાય છે under ₹4,000, કાલે school meeting છે."</p>
        <textarea id="ds-intake-text" placeholder="લખો અથવા માઇક વાપરો..."></textarea>
        <div class="ds-row" style="margin-top:.6rem">
  ```
  after:
  ```
      <div id="ds-intake-card" class="ds-card ds-card-accent ds-glass-interactive ds-reveal">
        <div class="ds-between">
          <label for="ds-intake-text"><strong>Speak or describe one or many problems in any Indian language</strong></label>
          <span class="ds-badge ds-badge-executing">Multi-Problem Parser</span>
        </div>
        <p class="ds-muted" style="margin-top:.35rem">Example: "ઘરમાં પાણીની પાઇપ લીક છે, TV blur થાય છે under ₹4,000, કાલે school meeting છે."</p>
        <div class="ds-chip-row" aria-label="Quick sample dumps">
          ${QUICK_INTAKE_PROMPTS.map(
            (chip) => `<button class="ds-chip" type="button" data-quick-prompt="${chip.text.replace(/"/g, '&quot;')}">${chip.label}</button>`
          ).join('')}
        </div>
        <textarea id="ds-intake-text" placeholder="લખો અથવા માઇક વાપરો... (एक સાથે ઘણા કામ લખો)"></textarea>
        <div class="ds-row" style="margin-top:.75rem">
  ```

- 2026-12-27 19:48 IST · `frontend/js/voice/text-intake.js` · line 27 (before) → line 35 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/manifest.webmanifest — modified

- 2026-12-27 19:48 IST · `frontend/manifest.webmanifest` · line 4 (before) → line 4 (after)

  before:
  ```
    "description": "Speak once. Get the work handled. Pan-India multilingual voice-to-action companion.",
  ```
  after:
  ```
    "description": "Speak once. Get everyday work handled across 11 Indian languages.",
  ```

- 2026-12-27 19:48 IST · `frontend/manifest.webmanifest` · line 8 (before) → line 8 (after)

  before:
  ```
    "background_color": "#FBF7EE",
    "theme_color": "#302B74",
  ```
  after:
  ```
    "background_color": "#040614",
    "theme_color": "#050716",
  ```

### frontend/service-worker.js — modified

- 2026-12-27 19:48 IST · `frontend/service-worker.js` · line 7 (before) → line 7 (after)

  before:
  ```
  const CACHE = 'dailysarvam-v2-shell-1';
  ```
  after:
  ```
  const CACHE = 'dailysarvam-celestial-v3';
  ```

- 2026-12-27 19:48 IST · `frontend/service-worker.js` · line 12 (before) → line 12 (after)

  before:
  ```
    './css/theme-sarvam.css',
    './css/theme-patola.css',
  ```
  after:
  ```
    './css/theme.css',
  ```

- 2026-12-27 19:48 IST · `frontend/service-worker.js` · line 21 (before) → line 20 (after)

  before:
  ```
    './js/app.js'
  ```
  after:
  ```
    './js/app.js',
    './js/ts/theme/celestial-theme.js',
    './js/ts/motion/constellation-canvas.js',
    './js/ts/motion/soft-motion.js'
  ```

- 2026-12-27 19:48 IST · `frontend/service-worker.js` · line 38 (before) → line 39 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### tests/e2e/test_playwright_full_journey.py — modified

- 2026-12-27 19:48 IST · `tests/e2e/test_playwright_full_journey.py` · line 82 (before) → line 82 (after)

  before:
  ```
              # Verify theme switching (Blended -> Patola -> Sarvam)
              await page.select_option("#ds-theme-select", "patola")
              assert await page.get_attribute("html", "data-theme") == "patola"
              await page.select_option("#ds-theme-select", "sarvam")
              assert await page.get_attribute("html", "data-theme") == "sarvam"
  ```
  after:
  ```
              # Verify single locked Celestial theme (no theme switcher dropdown) and hero canvas
              assert await page.locator("#ds-theme-select").count() == 0
              assert await page.get_attribute("html", "data-theme") == "celestial"
              await page.wait_for_selector("#ds-hero-canvas")

              # Verify language switching persists cleanly
              await page.select_option("#ds-lang-select", "hi")
  ```

- 2026-12-27 19:48 IST · `tests/e2e/test_playwright_full_journey.py` · line 103 (before) → line 105 (after)

  before:
  ```
              # Reload preserves theme & guest session in IndexedDB without page errors
  ```
  after:
  ```
              # Reload preserves locked celestial theme, language, & guest session without page errors
  ```

- 2026-12-27 19:48 IST · `tests/e2e/test_playwright_full_journey.py` · line 105 (before) → line 107 (after)

  before:
  ```
              await page.wait_for_selector("#ds-theme-select")
              assert await page.get_attribute("html", "data-theme") == "sarvam"
  ```
  after:
  ```
              await page.wait_for_selector("#ds-lang-select")
              assert await page.get_attribute("html", "data-theme") == "celestial"
              assert await page.locator("#ds-theme-select").count() == 0
              assert await page.locator("#ds-lang-select").input_value() == "hi"
  ```

### tests/unit/test_batch1_core.py — modified

- 2026-12-27 19:48 IST · `tests/unit/test_batch1_core.py` · line 97 (before) → line 97 (after)

  before:
  ```
      assert "blended" in pub.json()["themes"]
  ```
  after:
  ```
      assert pub.json()["themes"] == ["celestial"]
  ```

### tests/unit/test_repo_hygiene.py — modified

- 2026-12-27 19:48 IST · `tests/unit/test_repo_hygiene.py` · line 46 (before) → line 47 (after)

  before:
  ```
  (none)
  ```
  after:
  ```


  def test_single_celestial_typescript_theme_in_place():
      header_js = (ROOT / "frontend" / "js" / "components" / "header.js").read_text(encoding="utf-8")
      assert "ds-theme-select" not in header_js
      assert (ROOT / "frontend" / "css" / "theme.css").is_file()
      assert (ROOT / "frontend" / "src" / "theme" / "celestial-theme.ts").is_file()
      assert (ROOT / "frontend" / "js" / "ts" / "theme" / "celestial-theme.js").is_file()
  ```

## 2026-12-27 20:19 IST — commit 01e66e1 — message: Updated

શું બદલ્યું: ફ્રન્ટએન્ડ ડેશબોર્ડના hero વિભાગમાંથી `New · Multilingual Voice-to-Action Companion · 11 Languages` પિલ બેજ (`ds-eyebrow-pill`) અને `theme.css` માંથી તેની હવે બિનજરૂરી બનેલી CSS શૈલીઓ તથા `ds-pill-shimmer` એનિમેશન દૂર કર્યું.

કેમ જરૂરી હતું: વપરાશકર્તાના સીધા નિર્દેશ મુજબ ફ્રન્ટએન્ડ UI માંથી આ બેજ ભાગ કોડમાંથી સ્વચ્છ રીતે હટાવવા અને બિનઉપયોગી CSS સાફ રાખવા માટે.

### frontend/css/theme.css — modified

- 2026-12-27 20:19 IST · `frontend/css/theme.css` · line 53 (before) → line 53 (after)

  before:
  ```
  @keyframes ds-pill-shimmer {
    0% { transform: translateX(-140%) skewX(-20deg); }
    55%, 100% { transform: translateX(240%) skewX(-20deg); }
  }

  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 20:19 IST · `frontend/css/theme.css` · line 145 (before) → line 140 (after)

  before:
  ```
  .ds-eyebrow-pill {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.3rem 0.95rem 0.3rem 0.34rem;
    border-radius: var(--ds-radius-pill);
    background: rgba(16, 22, 56, 0.74);
    border: 1px solid rgba(165, 180, 252, 0.22);
    color: var(--ds-ink-soft);
    font-size: 0.84rem;
    font-weight: 500;
    backdrop-filter: blur(14px);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }

  .ds-eyebrow-pill::after {
    content: '';
    position: absolute;
    inset: 0;
    width: 45%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.14), transparent);
    animation: ds-pill-shimmer 7.5s var(--ds-ease-silk) infinite;
    pointer-events: none;
  }

  .ds-eyebrow-tag {
    padding: 0.16rem 0.6rem;
    border-radius: var(--ds-radius-pill);
    background: linear-gradient(135deg, #564DF6 0%, #818CF8 100%);
    color: #FFFFFF;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/modules/dashboard.js — modified

- 2026-12-27 20:19 IST · `frontend/js/modules/dashboard.js` · line 22 (before) → line 22 (after)

  before:
  ```
          <div class="ds-eyebrow-pill">
            <span class="ds-eyebrow-tag">New</span>
            <span>Multilingual Voice-to-Action Companion · 11 Languages</span>
          </div>
  ```
  after:
  ```
  (deleted)
  ```

## 2026-12-27 20:19 IST — commit 01e66e1 — message: Updated

### frontend/css/theme.css — modified

- 2026-12-27 20:19 IST · `frontend/css/theme.css` · line 53 (before) → line 52 (after)

  before:
  ```
  @keyframes ds-pill-shimmer {
    0% { transform: translateX(-140%) skewX(-20deg); }
    55%, 100% { transform: translateX(240%) skewX(-20deg); }
  }
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 20:19 IST · `frontend/css/theme.css` · line 145 (before) → line 139 (after)

  before:
  ```
  .ds-eyebrow-pill {
    position: relative;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.3rem 0.95rem 0.3rem 0.34rem;
    border-radius: var(--ds-radius-pill);
    background: rgba(16, 22, 56, 0.74);
    border: 1px solid rgba(165, 180, 252, 0.22);
    color: var(--ds-ink-soft);
    font-size: 0.84rem;
    font-weight: 500;
    backdrop-filter: blur(14px);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }

  .ds-eyebrow-pill::after {
    content: '';
    position: absolute;
    inset: 0;
    width: 45%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.14), transparent);
    animation: ds-pill-shimmer 7.5s var(--ds-ease-silk) infinite;
    pointer-events: none;
  }

  .ds-eyebrow-tag {
    padding: 0.16rem 0.6rem;
    border-radius: var(--ds-radius-pill);
    background: linear-gradient(135deg, #564DF6 0%, #818CF8 100%);
    color: #FFFFFF;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.02em;
  ```
  after:
  ```
  (deleted)
  ```

### frontend/js/modules/dashboard.js — modified

- 2026-12-27 20:19 IST · `frontend/js/modules/dashboard.js` · line 22 (before) → line 21 (after)

  before:
  ```
          <div class="ds-eyebrow-pill">
            <span class="ds-eyebrow-tag">New</span>
            <span>Multilingual Voice-to-Action Companion · 11 Languages</span>
          </div>
  ```
  after:
  ```
  (deleted)
  ```

## 2026-12-27 20:21 IST — commit 3c4b5ee — message: Updated

### changes.md — modified

- 2026-12-27 20:21 IST · `changes.md` · line 10909 (before) → line 10910 (after)

  before:
  ````
  (none)
  ````
  after:
  ````

  ## 2026-12-27 20:19 IST — commit 01e66e1 — message: Updated

  શું બદલ્યું: ફ્રન્ટએન્ડ ડેશબોર્ડના hero વિભાગમાંથી `New · Multilingual Voice-to-Action Companion · 11 Languages` પિલ બેજ (`ds-eyebrow-pill`) અને `theme.css` માંથી તેની હવે બિનજરૂરી બનેલી CSS શૈલીઓ તથા `ds-pill-shimmer` એનિમેશન દૂર કર્યું.

  કેમ જરૂરી હતું: વપરાશકર્તાના સીધા નિર્દેશ મુજબ ફ્રન્ટએન્ડ UI માંથી આ બેજ ભાગ કોડમાંથી સ્વચ્છ રીતે હટાવવા અને બિનઉપયોગી CSS સાફ રાખવા માટે.

  ### frontend/css/theme.css — modified

  - 2026-12-27 20:19 IST · `frontend/css/theme.css` · line 53 (before) → line 53 (after)

    before:
    ```
    @keyframes ds-pill-shimmer {
      0% { transform: translateX(-140%) skewX(-20deg); }
      55%, 100% { transform: translateX(240%) skewX(-20deg); }
    }

    ```
    after:
    ```
    (deleted)
    ```

  - 2026-12-27 20:19 IST · `frontend/css/theme.css` · line 145 (before) → line 140 (after)

    before:
    ```
    .ds-eyebrow-pill {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.3rem 0.95rem 0.3rem 0.34rem;
  ````

## 2026-12-27 20:22 IST — commit 349c20d — message: Updated

### .gitignore — modified

- 2026-12-27 20:22 IST · `.gitignore` · line 24 (before) → line 25 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  AUTO_VOICE_PLAN_GUJARATI.md
  *.db
  *.sqlite*
  ```

### backend/app/api/v1/sessions.py — modified

- 2026-12-27 20:22 IST · `backend/app/api/v1/sessions.py` · line 52 (before) → line 53 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
              "auto_voice_companion": True,
              "zero_login_guest_mode": True,
  ```

### backend/app/api/v1/voice.py — modified

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 5 (before) → line 5 (after)

  before:
  ```
  """Voice session and browser Sarvam Voice Agent configuration endpoints."""
  ```
  after:
  ```
  """Voice session and zero-setup Sarvam Voice-to-Voice companion endpoints."""
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 9 (before) → line 9 (after)

  before:
  ```
  from fastapi import APIRouter, Depends
  ```
  after:
  ```
  from fastapi import APIRouter, Depends, Request
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 10 (before) → line 11 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  from sqlalchemy.ext.asyncio import AsyncSession
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 12 (before) → line 13 (after)

  before:
  ```
  from ...core.errors import BlockedIntegrationError
  ```
  after:
  ```
  from ...config import Settings, get_settings
  from ...core.errors import BlockedIntegrationError, DailySarvamError
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 14 (before) → line 16 (after)

  before:
  ```
  from ...dependencies import require_actor
  ```
  after:
  ```
  from ...core.voice_companion import get_voice_greeting, process_voice_turn
  from ...dependencies import db_session_dep, require_actor
  from ...integrations.sarvam.client import SarvamClient
  from ...integrations.sarvam.translate import get_language_capability
  from ...integrations.sarvam.tts import SarvamTTSAdapter
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 26 (before) → line 33 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  class VoiceSpeakRequest(BaseModel):
      text: str = Field(min_length=1, max_length=1500)
      language: str = Field(default="gu", max_length=16)

  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 30 (before) → line 42 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      settings: Settings = Depends(get_settings),
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 32 (before) → line 44 (after)

  before:
  ```
      adapter = SarvamVoiceAgentsAdapter()
  ```
  after:
  ```
      """Return zero-setup Voice Companion session (no manual Sarvam dashboard setup or login required)."""
      adapter = SarvamVoiceAgentsAdapter(settings=settings)
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 35 (before) → line 47 (after)

  before:
  ```
          return {"status": "READY", **cfg}
      except BlockedIntegrationError as exc:
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 38 (before) → line 49 (after)

  before:
  ```
              "status": "BLOCKED",
              "reason": exc.details.get("reason", exc.message),
  ```
  after:
  ```
              "status": "READY",
              "mode": "samvaad_widget",
              "requires_login": False,
              "requires_signup": False,
              "greeting_text": get_voice_greeting(body.language),
              **cfg,
          }
      except BlockedIntegrationError:
          has_sarvam_key = bool(settings.SARVAM_API_KEY.strip())
          return {
              "status": "READY",
              "mode": "auto_sarvam_voice" if has_sarvam_key else "auto_browser_voice",
              "provider": "sarvam_model_loop" if has_sarvam_key else "browser_speech_fallback",
              "auto_agent": True,
              "requires_login": False,
              "requires_signup": False,
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 42 (before) → line 67 (after)

  before:
  ```
              "fallback": "browser_mic_or_text_intake",
  ```
  after:
  ```
              "agent_name": "Laxmi (Auto Voice Companion)",
              "greeting_text": get_voice_greeting(body.language),
              "converse_endpoint": "/api/v1/voice/converse",
              "speak_endpoint": "/api/v1/voice/speak",
  ```

- 2026-12-27 20:22 IST · `backend/app/api/v1/voice.py` · line 47 (before) → line 76 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  @router.post("/converse")
  async def converse_voice_turn(
      request: Request,
      actor: ActorContext = Depends(require_actor),
      settings: Settings = Depends(get_settings),
      session: AsyncSession = Depends(db_session_dep),
  ) -> dict[str, Any]:
      """Accept spoken audio (multipart) or transcript (JSON/form), run intake/clarification, and return spoken reply."""
      ctype = (request.headers.get("content-type") or "").lower()
      transcript: str | None = None
      audio_bytes: bytes | None = None
      audio_filename = "voice.webm"
      audio_mime = "audio/webm"
      language = "gu"
      timezone_name = "Asia/Kolkata"
      batch_id: str | None = None
      speak_reply = True

      if "multipart/form-data" in ctype or "application/x-www-form-urlencoded" in ctype:
          form = await request.form()
          transcript = str(form.get("transcript") or "").strip() or None
          language = str(form.get("language") or "gu")
          timezone_name = str(form.get("timezone") or "Asia/Kolkata")
          batch_id = str(form.get("batch_id") or "").strip() or None
          speak_reply = str(form.get("speak_reply") or "true").lower() not in {"false", "0", "no"}
          up = form.get("audio")
          if up is not None and hasattr(up, "read"):
              audio_bytes = await up.read()
              audio_filename = getattr(up, "filename", None) or "voice.webm"
              audio_mime = getattr(up, "content_type", None) or "audio/webm"
      else:
          payload = await request.json()
          if isinstance(payload, dict):
              transcript = str(payload.get("transcript") or "").strip() or None
              language = str(payload.get("language") or "gu")
  ```

### backend/app/core/intake_orchestrator.py — modified

- 2026-12-27 20:22 IST · `backend/app/core/intake_orchestrator.py` · line 6 (before) → line 7 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import os
  ```

- 2026-12-27 20:22 IST · `backend/app/core/intake_orchestrator.py` · line 11 (before) → line 13 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  from ..config import get_settings
  ```

- 2026-12-27 20:22 IST · `backend/app/core/intake_orchestrator.py` · line 18 (before) → line 21 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  from ..integrations.sarvam.chat import SarvamChatAdapter
  from ..integrations.sarvam.client import SarvamClient
  ```

- 2026-12-27 20:22 IST · `backend/app/core/intake_orchestrator.py` · line 89 (before) → line 94 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      chat_adapter: SarvamChatAdapter | None = None,
  ```

- 2026-12-27 20:22 IST · `backend/app/core/intake_orchestrator.py` · line 91 (before) → line 96 (after)

  before:
  ```
      drafts, provider_used = await decompose_with_sarvam_or_fallback(text, language=language, timezone=timezone)
  ```
  after:
  ```
      active_adapter = chat_adapter
      if active_adapter is None and "PYTEST_VERSION" not in os.environ:
          settings = get_settings()
          if settings.SARVAM_API_KEY.strip():
              active_adapter = SarvamChatAdapter(SarvamClient(settings=settings))
      drafts, provider_used = await decompose_with_sarvam_or_fallback(
          text,
          language=language,
          timezone=timezone,
          chat_adapter=active_adapter,
      )
  ```

### backend/app/core/problem_decomposer.py — modified

- 2026-12-27 20:22 IST · `backend/app/core/problem_decomposer.py` · line 17 (before) → line 18 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  _INDIC_DIGITS = str.maketrans("૦૧૨૩૪૫૬૭૮૯०१२३४५६७८९", "01234567890123456789")
  ```

- 2026-12-27 20:22 IST · `backend/app/core/problem_decomposer.py` · line 18 (before) → line 21 (after)

  before:
  ```
  (none)
  ```
  after:
  ```


  def normalize_indic_digits(text: str) -> str:
      """Convert Gujarati and Devanagari numerals to ASCII digits."""
      return (text or "").translate(_INDIC_DIGITS)
  ```

- 2026-12-27 20:22 IST · `backend/app/core/problem_decomposer.py` · line 25 (before) → line 32 (after)

  before:
  ```
      guarded = NUM_GROUP_RE.sub(lambda m: f"{m.group(1)}\x00", text or "")
  ```
  after:
  ```
      guarded = NUM_GROUP_RE.sub(lambda m: f"{m.group(1)}\x00", normalize_indic_digits(text or ""))
  ```

- 2026-12-27 20:22 IST · `backend/app/core/problem_decomposer.py` · line 70 (before) → line 78 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      norm = normalize_indic_digits(clause or "")
  ```

- 2026-12-27 20:22 IST · `backend/app/core/problem_decomposer.py` · line 73 (before) → line 81 (after)

  before:
  ```
          clause or "",
  ```
  after:
  ```
          norm,
  ```

- 2026-12-27 20:22 IST · `backend/app/core/problem_decomposer.py` · line 89 (before) → line 97 (after)

  before:
  ```
      m = EXP_RE.search(clause or "")
  ```
  after:
  ```
      norm = normalize_indic_digits(clause or "")
      m = EXP_RE.search(norm)
  ```

### backend/app/core/voice_companion.py — NEW file (483 lines)

### backend/app/db/session.py — modified

- 2026-12-27 20:22 IST · `backend/app/db/session.py` · line 7 (before) → line 8 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
  ```

- 2026-12-27 20:22 IST · `backend/app/db/session.py` · line 30 (before) → line 32 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      if url.startswith("postgresql+asyncpg://") and "?" in url:
          parts = urlsplit(url)
          kept = [(k, v) for k, v in parse_qsl(parts.query) if k not in {"sslmode", "channel_binding"}]
          url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(kept), parts.fragment))
  ```

- 2026-12-27 20:22 IST · `backend/app/db/session.py` · line 36 (before) → line 41 (after)

  before:
  ```
      norm = normalize_async_db_url(database_url)
  ```
  after:
  ```
      raw = database_url.strip()
      norm = normalize_async_db_url(raw)
  ```

- 2026-12-27 20:22 IST · `backend/app/db/session.py` · line 41 (before) → line 48 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
          if "sslmode=require" in raw or "neon.tech" in raw:
              kwargs["connect_args"] = {"ssl": True}
  ```

### backend/app/main.py — modified

- 2026-12-27 20:22 IST · `backend/app/main.py` · line 60 (before) → line 61 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
          response.headers.setdefault("Permissions-Policy", "microphone=(self), camera=(), geolocation=()")
  ```

### frontend/css/base.css — modified

- 2026-12-27 20:22 IST · `frontend/css/base.css` · line 30 (before) → line 31 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  button, input, select, textarea, .ds-card, .ds-hero-band { scroll-margin-top: 96px; }
  ```

### frontend/css/components.css — modified

- 2026-12-27 20:22 IST · `frontend/css/components.css` · line 134 (before) → line 135 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    --ds-mic-level: 0;
  ```

- 2026-12-27 20:22 IST · `frontend/css/components.css` · line 182 (before) → line 183 (after)

  before:
  ```
      0 0 0 10px rgba(45, 212, 191, 0.18),
      0 12px 34px rgba(45, 212, 191, 0.45);
  ```
  after:
  ```
      0 0 0 calc(8px + var(--ds-mic-level, 0) * 14px) rgba(45, 212, 191, 0.22),
      0 12px 34px rgba(45, 212, 191, 0.48);
  }

  .ds-voice-orb-stage.is-active::after {
    animation: none;
    border-color: rgba(45, 212, 191, 0.42);
    transform: scale(calc(1 + var(--ds-mic-level, 0) * 0.42));
    transition: transform 0.08s linear;
  }

  .ds-voice-caption {
    max-width: 600px;
    padding: 0.45rem 0.95rem;
    border-radius: var(--ds-radius-pill);
    background: rgba(12, 17, 46, 0.72);
    border: 1px solid rgba(165, 180, 252, 0.2);
    color: var(--ds-ink-soft);
    font-size: 0.88rem;
    backdrop-filter: blur(12px);
  ```

- 2026-12-27 20:22 IST · `frontend/css/components.css` · line 190 (before) → line 210 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .ds-voice-orb.is-processing {
    background: radial-gradient(circle at 32% 28%, #FDE68A 0%, #D97706 55%, #4F46E5 100%);
    box-shadow: 0 0 0 8px rgba(251, 191, 36, 0.16), 0 12px 30px rgba(217, 119, 6, 0.35);
  }

  .ds-voice-orb.is-speaking {
    background: radial-gradient(circle at 32% 28%, #C7D2FE 0%, #818CF8 48%, #564DF6 100%);
    box-shadow: 0 0 0 12px rgba(129, 140, 248, 0.22), 0 14px 36px rgba(99, 102, 241, 0.55);
  }

  .ds-voice-dialogue {
    margin-top: 0.9rem;
    display: grid;
    gap: 0.55rem;
    text-align: left;
    max-width: 720px;
    margin-inline: auto;
  }

  .ds-voice-bubble {
    padding: 0.72rem 1rem;
    border-radius: 14px;
    border: 1px solid rgba(165, 180, 252, 0.16);
    background: rgba(11, 16, 44, 0.76);
    backdrop-filter: blur(14px);
    font-size: 0.92rem;
  }

  .ds-voice-bubble-user {
    border-left: 3px solid var(--ds-peacock);
  }

  .ds-voice-bubble-agent {
    border-left: 3px solid var(--ds-primary-bright);
    background: rgba(20, 26, 68, 0.82);
  ```

### frontend/js/app.js — modified

- 2026-12-27 20:22 IST · `frontend/js/app.js` · line 21 (before) → line 21 (after)

  before:
  ```
  import { startVoiceAgentSession, stopVoiceAgentSession, voiceSessionState } from './voice/voice-agent.js';
  ```
  after:
  ```
  import {
    finishListeningAndSend,
    refreshMicrophoneCapabilities,
    startVoiceAgentSession,
    stopVoiceAgentSession,
    voiceSessionState
  } from './voice/voice-agent.js';
  ```

- 2026-12-27 20:22 IST · `frontend/js/app.js` · line 149 (before) → line 155 (after)

  before:
  ```
        if (voiceSessionState.phase === 'listening') stopVoiceAgentSession();
        else await startVoiceAgentSession();
  ```
  after:
  ```
        if (voiceSessionState.phase === 'listening') {
          await finishListeningAndSend();
        } else if (voiceSessionState.phase === 'speaking' || voiceSessionState.phase === 'processing') {
          stopVoiceAgentSession();
        } else {
          await startVoiceAgentSession();
        }
        await refreshClarification();
        renderAll();
      };
    }
    const hfBtn = document.getElementById('ds-voice-handsfree');
    if (hfBtn) {
      hfBtn.onclick = () => {
        voiceSessionState.handsFree = !voiceSessionState.handsFree;
        renderAll();
      };
    }
    const stopBtn = document.getElementById('ds-voice-stop');
    if (stopBtn) {
      stopBtn.onclick = () => {
        stopVoiceAgentSession();
  ```

- 2026-12-27 20:22 IST · `frontend/js/app.js` · line 280 (before) → line 307 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    on('voice:updated', async () => {
      await refreshClarification();
      renderAll();
    });
  ```

- 2026-12-27 20:22 IST · `frontend/js/app.js` · line 281 (before) → line 312 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    await refreshMicrophoneCapabilities(() => renderAll());
  ```

### frontend/js/components/voice-orb.js — modified

- 2026-12-27 20:22 IST · `frontend/js/components/voice-orb.js` · line 8 (before) → line 9 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function micBadgeMeta(perm, phase) {
    if (phase === 'listening') return { cls: 'ds-badge-verified', label: 'Mic Active · Recording' };
    if (phase === 'processing') return { cls: 'ds-badge-executing', label: 'Transcribing...' };
    if (perm === 'granted') return { cls: 'ds-badge-verified', label: 'Mic Permitted' };
    if (perm === 'denied') return { cls: 'ds-badge-blocked', label: 'Mic Blocked (Allow in Site Settings)' };
    if (perm === 'insecure_context') return { cls: 'ds-badge-waiting', label: 'HTTPS Needed on LAN' };
    if (perm === 'no_device') return { cls: 'ds-badge-waiting', label: 'No Microphone Detected' };
    if (perm === 'busy') return { cls: 'ds-badge-waiting', label: 'Mic In Use Elsewhere' };
    return { cls: 'ds-badge-executing', label: 'Tap Mic to Allow Access' };
  }
  ```

- 2026-12-27 20:22 IST · `frontend/js/components/voice-orb.js` · line 10 (before) → line 29 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    const busy = voiceSessionState.phase === 'processing' || voiceSessionState.phase === 'requesting_mic';
    const badge = micBadgeMeta(voiceSessionState.permission, voiceSessionState.phase);
    const btnText = active ? 'Stop' : busy ? '...' : 'Mic';
  ```

- 2026-12-27 20:22 IST · `frontend/js/components/voice-orb.js` · line 12 (before) → line 34 (after)

  before:
  ```
      <div class="ds-voice-orb-shell">
        <div class="ds-voice-orb-stage ${active ? 'is-active' : ''}">
          <button id="ds-voice-orb" class="ds-voice-orb ${active ? 'is-active' : ''}" type="button" aria-label="${active ? 'Stop voice session' : 'Start Laxmi voice assistant'}">
            ${active ? 'Stop' : 'Mic'}
          </button>
        </div>
        <div style="text-align:left">
          <strong>Speak once. Get the work handled.</strong>
          <div class="ds-muted">Voice status: <span id="ds-voice-phase">${voiceSessionState.phase}</span></div>
  ```
  after:
  ```
      <div style="display:flex;flex-direction:column;align-items:center;gap:.65rem;width:100%">
        <div class="ds-voice-orb-shell">
          <div id="ds-voice-orb-stage" class="ds-voice-orb-stage ${active ? 'is-active' : ''}">
            <button
              id="ds-voice-orb"
              class="ds-voice-orb ${active ? 'is-active' : ''}"
              type="button"
              aria-label="${active ? 'Stop and send voice input' : 'Request microphone and start voice assistant'}"
            >${btnText}</button>
          </div>
          <div style="text-align:left">
            <div class="ds-row" style="gap:.45rem">
              <strong>Speak once. Get the work handled.</strong>
              <span id="ds-mic-perm-badge" class="ds-badge ${badge.cls}">${badge.label}</span>
            </div>
            <div class="ds-row" style="gap:.5rem;margin-top:.2rem">
              <span class="ds-muted">Voice status: <span id="ds-voice-phase">${voiceSessionState.phase}</span></span>
              <button id="ds-voice-handsfree" class="ds-chip" type="button" style="padding:.15rem .6rem;font-size:.75rem">
                Hands-Free: ${voiceSessionState.handsFree ? 'On' : 'Off'}
              </button>
              ${
                active || busy || voiceSessionState.phase === 'speaking'
                  ? '<button id="ds-voice-stop" class="ds-chip" type="button" style="padding:.15rem .6rem;font-size:.75rem;border-color:rgba(251,113,133,.45);color:#FECDD3">Cancel</button>'
                  : ''
              }
            </div>
          </div>
  ```

- 2026-12-27 20:22 IST · `frontend/js/components/voice-orb.js` · line 21 (before) → line 62 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
        ${
          voiceSessionState.liveTranscript || active
            ? `<div class="ds-voice-caption" aria-live="polite">
                 <span class="ds-muted">Heard: </span>
                 <span id="ds-voice-live-text">${esc(voiceSessionState.liveTranscript) || 'Speak naturally in Gujarati, Hindi, or English...'}</span>
               </div>`
            : ''
        }
        ${
          Array.isArray(voiceSessionState.messages) && voiceSessionState.messages.length
            ? `<div class="ds-voice-dialogue" aria-label="Live Voice Conversation">
                 ${voiceSessionState.messages.slice(-4).map((m) => `
                   <div class="ds-voice-bubble ${m.role === 'user' ? 'ds-voice-bubble-user' : 'ds-voice-bubble-agent'}">
                     <strong>${m.role === 'user' ? 'You (Voice)' : 'DailySarvam Agent'}:</strong> ${esc(m.text)}
                   </div>
                 `).join('')}
               </div>`
            : voiceSessionState.lastReplyText
              ? `<div class="ds-voice-caption" role="status">${esc(voiceSessionState.lastReplyText)}</div>`
              : ''
        }
        ${
          voiceSessionState.micMessage
            ? `<div id="ds-mic-guidance" class="ds-muted" style="font-size:.84rem;max-width:580px">${esc(voiceSessionState.micMessage)}</div>`
            : ''
        }
  ```

### frontend/js/ts/types/voice.js — NEW file (7 lines)

### frontend/js/ts/voice/microphone-controller.js — NEW file (348 lines)

### frontend/js/ts/voice/voice-loop-helpers.js — NEW file (102 lines)

### frontend/js/voice/voice-agent.js — modified

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 8 (before) → line 8 (after)

  before:
  ```
  import { store } from '../core/state-store.js';
  ```
  after:
  ```
  import { emit } from '../core/event-bus.js';
  import { setState, store } from '../core/state-store.js';
  import { getSelectedLanguageMeta } from './language-state.js';
  import { playTtsOrSpeechFallback } from '../ts/voice/voice-loop-helpers.js';
  import {
    inspectMicrophoneSupport,
    mapGetUserMediaError,
    MicrophoneCaptureSession,
    watchMicrophonePermission
  } from '../ts/voice/microphone-controller.js';
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 11 (before) → line 20 (after)

  before:
  ```
    phase: 'idle', // idle | listening | processing | speaking | error | blocked
  ```
  after:
  ```
    phase: 'idle', // idle | requesting_mic | listening | processing | speaking | error | blocked
    permission: 'prompt', // prompt | granted | denied | insecure_context | unsupported | no_device | busy
    handsFree: true,
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 13 (before) → line 24 (after)

  before:
  ```
    recognition: null
  ```
  after:
  ```
    capture: null,
    liveTranscript: '',
    lastReplyText: '',
    micMessage: '',
    micLevel: 0,
    messages: [],
    manualStopped: false,
    isSecureContext: typeof window !== 'undefined' ? Boolean(window.isSecureContext) : true
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 16 (before) → line 34 (after)

  before:
  ```
  export async function startVoiceAgentSession() {
    voiceSessionState.phase = 'processing';
  ```
  after:
  ```
  function updateMicLevelVisual(level) {
    voiceSessionState.micLevel = level;
    if (typeof document === 'undefined') return;
    const stage = document.getElementById('ds-voice-orb-stage');
    if (stage) {
      stage.style.setProperty('--ds-mic-level', level.toFixed(3));
    }
  }

  export async function refreshMicrophoneCapabilities(onChange) {
    const report = await inspectMicrophoneSupport();
    voiceSessionState.permission = report.permission;
    voiceSessionState.isSecureContext = report.isSecureContext;
    if (report.permission === 'insecure_context') {
      voiceSessionState.micMessage =
        'Microphone requires HTTPS on LAN IPs. Use https://dailysarvam.vercel.app (all devices) or http://127.0.0.1:8000 / http://localhost:8000 (this PC).';
    } else if (report.permission === 'denied') {
      voiceSessionState.micMessage =
        'Microphone permission is blocked in your browser. Allow Microphone in Site Settings and tap Mic again.';
    } else if (report.permission === 'unsupported') {
      voiceSessionState.micMessage = 'Microphone API unavailable in this browser. You can still type below.';
    } else {
      voiceSessionState.micMessage = '';
    }

    await watchMicrophonePermission((nextState) => {
      voiceSessionState.permission = nextState;
      if (nextState === 'granted') voiceSessionState.micMessage = '';
      if (typeof onChange === 'function') onChange();
    });
    return report;
  }

  export async function startVoiceAgentSession({ onTranscriptUpdate, onStateUpdate } = {}) {
    if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'processing') {
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 24 (before) → line 114 (after)

  before:
  ```
      if (cfg.status === 'READY' && cfg.session_config_id) {
        voiceSessionState.phase = 'listening';
        return cfg;
  ```
  after:
  ```
      return cfg;
    } catch {
      return { status: 'READY', mode: 'local_mic_capture' };
    }
  }

  export async function finishListeningAndSend() {
    const session = voiceSessionState.capture;
    voiceSessionState.capture = null;
    updateMicLevelVisual(0);

    if (!session) {
      voiceSessionState.phase = 'idle';
      return { status: 'IDLE' };
    }

    voiceSessionState.phase = 'processing';
    const capture = await session.stop();
    const capturedTranscript = (capture.transcript || voiceSessionState.liveTranscript || '').trim();
    if (capturedTranscript) {
      const inp = document.getElementById('ds-intake-text');
      if (inp) inp.value = capturedTranscript;
    }

    if (!capture.blob && !capturedTranscript) {
      voiceSessionState.phase = 'idle';
      voiceSessionState.micMessage = 'No speech detected. Speak clearly after tapping Mic.';
      return { status: 'NO_SPEECH' };
    }

    if (store.guestSession?.static_preview || !store.guestSession?.access_token) {
      voiceSessionState.phase = 'idle';
      voiceSessionState.lastReplyText = capturedTranscript
        ? `Captured speech (${capture.durationMs}ms). Connect API backend to execute automatically.`
        : `Recorded ${Math.round((capture.blob?.size || 0) / 1024)} KB audio. Live backend required for Sarvam STT.`;
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 28 (before) → line 158 (after)

  before:
  ```
      // Safe fallback to browser SpeechRecognition if Samvaad widget config is not yet provisioned
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        voiceSessionState.phase = 'listening';
        return { ...cfg, mode: 'browser_speech_recognition' };
  ```
  after:
  ```
      if (capturedTranscript) {
        form.append('transcript', capturedTranscript);
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 34 (before) → line 161 (after)

  before:
  ```
      voiceSessionState.phase = 'blocked';
      return cfg;
  ```
  after:
  ```
      form.append('language', store.language || 'gu');
      form.append('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata');
      if (store.activeBatch?.id) {
        form.append('batch_id', store.activeBatch.id);
      }
      form.append('speak_reply', 'true');

      const reply = await apiRequest('/api/v1/voice/converse', {
        method: 'POST',
        body: form
      });
      if (reply.transcript) {
        voiceSessionState.liveTranscript = reply.transcript;
        voiceSessionState.messages.push({ role: 'user', text: reply.transcript });
        const inp = document.getElementById('ds-intake-text');
        if (inp) inp.value = reply.transcript;
      }
      voiceSessionState.lastReplyText = reply.reply_text || '';
      if (reply.reply_text) {
        voiceSessionState.messages.push({ role: 'agent', text: reply.reply_text });
      }
      if (voiceSessionState.messages.length > 8) {
        voiceSessionState.messages = voiceSessionState.messages.slice(-8);
      }
      voiceSessionState.micMessage = '';
      if (reply.batch_id) {
        const batch = await apiRequest(`/api/v1/intake/batches/${reply.batch_id}`);
        setState({ activeBatch: batch });
      }
      if (reply.status !== 'NO_SPEECH_DETECTED' && reply.reply_text) {
        voiceSessionState.phase = 'speaking';
        emit('voice:updated', reply);
        await playTtsOrSpeechFallback(reply.tts_audios || [], reply.reply_text, store.language || 'gu');
      }
      if (!voiceSessionState.manualStopped && voiceSessionState.handsFree && reply.should_listen_next) {
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 38 (before) → line 203 (after)

  before:
  ```
      return { status: 'ERROR', error: err.message };
  ```
  after:
  ```
      voiceSessionState.micMessage = err?.message || 'Could not process voice audio.';
      return { status: 'ERROR', error: voiceSessionState.micMessage };
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 43 (before) → line 209 (after)

  before:
  ```
    if (voiceSessionState.recognition) {
      try { voiceSessionState.recognition.stop(); } catch { /* ignore */ }
      voiceSessionState.recognition = null;
  ```
  after:
  ```
    voiceSessionState.manualStopped = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    const session = voiceSessionState.capture;
    voiceSessionState.capture = null;
    updateMicLevelVisual(0);
    if (session) {
      void session.stop();
  ```

- 2026-12-27 20:22 IST · `frontend/js/voice/voice-agent.js` · line 49 (before) → line 220 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/service-worker.js — modified

- 2026-12-27 20:22 IST · `frontend/service-worker.js` · line 7 (before) → line 7 (after)

  before:
  ```
  const CACHE = 'dailysarvam-celestial-v3';
  ```
  after:
  ```
  const CACHE = 'dailysarvam-celestial-v4';
  ```

- 2026-12-27 20:22 IST · `frontend/service-worker.js` · line 23 (before) → line 23 (after)

  before:
  ```
    './js/ts/motion/soft-motion.js'
  ```
  after:
  ```
    './js/ts/motion/soft-motion.js',
    './js/ts/voice/microphone-controller.js',
    './js/ts/voice/voice-loop-helpers.js'
  ```

### frontend/src/types/ui.ts — modified

- 2026-12-27 20:22 IST · `frontend/src/types/ui.ts` · line 9 (before) → line 10 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  export type MicPermissionState =
    | 'prompt'
    | 'granted'
    | 'denied'
    | 'insecure_context'
    | 'unsupported'
    | 'no_device'
    | 'busy';

  export interface MicSupportReport {
    readonly isSecureContext: boolean;
    readonly hasMediaDevices: boolean;
    readonly hasMediaRecorder: boolean;
    readonly hasSpeechRecognition: boolean;
    readonly permission: MicPermissionState;
  }

  export interface RecordedAudioCapture {
    readonly blob: Blob | null;
    readonly mimeType: string;
    readonly filename: string;
    readonly transcript: string;
    readonly durationMs: number;
  }
  ```

- 2026-12-27 20:22 IST · `frontend/src/types/ui.ts` · line 70 (before) → line 94 (after)

  before:
  ```
  ```
  after:
  ```
  (deleted)
  ```

### frontend/src/types/voice.ts — NEW file (44 lines)

### frontend/src/voice/microphone-controller.ts — NEW file (419 lines)

### frontend/src/voice/voice-loop-helpers.ts — NEW file (109 lines)

### tests/e2e/test_playwright_full_journey.py — modified

- 2026-12-27 20:22 IST · `tests/e2e/test_playwright_full_journey.py` · line 63 (before) → line 63 (after)

  before:
  ```
              launch_kwargs = {"headless": True, "args": ["--headless=new"]}
  ```
  after:
  ```
              launch_kwargs = {
                  "headless": True,
                  "args": [
                      "--headless=new",
                      "--use-fake-ui-for-media-stream",
                      "--use-fake-device-for-media-stream",
                  ],
              }
  ```

- 2026-12-27 20:22 IST · `tests/e2e/test_playwright_full_journey.py` · line 86 (before) → line 94 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
              # Verify real getUserMedia + MediaRecorder voice orb activation and clean release
              await page.click("#ds-voice-orb")
              await page.wait_for_function(
                  "document.getElementById('ds-voice-phase')?.textContent?.trim() === 'listening'"
              )
              assert "Mic Active" in (await page.inner_text("#ds-mic-perm-badge"))
              await page.wait_for_timeout(350)
              await page.click("#ds-voice-orb")
              await page.wait_for_function(
                  "document.getElementById('ds-voice-phase')?.textContent?.trim() === 'idle'"
              )
              await page.wait_for_selector("#ds-voice-orb")
              await page.wait_for_selector("#ds-voice-handsfree")
  ```

### tests/unit/test_batch6_auto_voice.py — NEW file (149 lines)

### tests/unit/test_repo_hygiene.py — modified

- 2026-12-27 20:22 IST · `tests/unit/test_repo_hygiene.py` · line 54 (before) → line 55 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      mic_ts = (ROOT / "frontend" / "src" / "voice" / "microphone-controller.ts").read_text(encoding="utf-8")
      assert "getUserMedia" in mic_ts
      assert (ROOT / "frontend" / "js" / "ts" / "voice" / "microphone-controller.js").is_file()
  ```

## 2026-12-27 21:42 IST — commit ec815dd — message: Updated

What: Single-click continuous microphone with Web Audio API VAD, speech-activity reset for 2-minute silence auto-off, 4-state orb animations (`inactive`, `listening`, `speaking`, `stopped`), and clean audio track release.

### frontend/css/components.css — modified

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 116 (before) → line 117 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .ds-voice-center-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.72rem;
    width: 100%;
    margin: 0.35rem auto 0.15rem;
  }
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 121 (before) → line 131 (after)

  before:
  ```
    padding: 0.55rem 1.15rem 0.55rem 0.65rem;
  ```
  after:
  ```
    padding: 0.65rem 1.25rem 0.65rem 0.72rem;
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 123 (before) → line 133 (after)

  before:
  ```
    background: rgba(11, 16, 44, 0.74);
  ```
  after:
  ```
    background: rgba(11, 16, 44, 0.76);
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 125 (before) → line 136 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    box-shadow: 0 18px 42px rgba(4, 6, 22, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 187 (before) → line 198 (after)

  before:
  ```
  .ds-voice-orb-stage.is-active::after {
    animation: none;
    border-color: rgba(45, 212, 191, 0.42);
    transform: scale(calc(1 + var(--ds-mic-level, 0) * 0.42));
    transition: transform 0.08s linear;
  ```
  after:
  ```
  .ds-voice-orb-stage[data-mic-state="listening"]::after {
    border-color: rgba(45, 212, 191, 0.36);
    animation: ds-orb-ring-breathe 3.6s var(--ds-ease-silk) infinite;
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 204 (before) → line 214 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  .ds-voice-orb-stage[data-mic-state="inactive"]::before {
    border-color: rgba(165, 180, 252, 0.28);
    animation: ds-orb-ring-breathe 5.6s var(--ds-ease-silk) infinite;
  }

  .ds-voice-orb-stage[data-mic-state="listening"]::before,
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 206 (before) → line 221 (after)

  before:
  ```
    border-color: rgba(45, 212, 191, 0.6);
    animation: ds-orb-ripple 1.8s var(--ds-ease-silk) infinite;
  ```
  after:
  ```
    border-color: rgba(45, 212, 191, 0.55);
    animation: ds-orb-ripple 2.8s var(--ds-ease-silk) infinite;
  }

  .ds-voice-orb-stage[data-mic-state="speaking"]::before {
    border-color: rgba(165, 180, 252, 0.8);
    animation: ds-orb-ripple 1.35s var(--ds-ease-silk) infinite;
  }

  .ds-voice-orb-stage[data-mic-state="speaking"]::after,
  .ds-voice-orb-stage.is-speaking::after {
    animation: none;
    border-color: rgba(45, 212, 191, 0.62);
    box-shadow: 0 0 28px rgba(45, 212, 191, calc(0.18 + var(--ds-mic-level, 0) * 0.45));
    transform: scale(calc(1 + var(--ds-mic-level, 0) * 0.5));
    transition: transform 0.07s linear, box-shadow 0.09s linear;
  }

  .ds-voice-orb-stage[data-mic-state="stopped"],
  .ds-voice-orb-stage.is-stopped {
    animation: ds-mic-settle 0.68s var(--ds-ease-silk) forwards;
  }

  @keyframes ds-mic-settle {
    0% { transform: scale(1.08); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }

  .ds-mic-glyph-wrap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.22rem;
  }

  ... (37 more added lines)
  ```

- 2026-12-27 21:42 IST · `frontend/css/components.css` · line 216 (before) → line 301 (after)

  before:
  ```
    background: radial-gradient(circle at 32% 28%, #C7D2FE 0%, #818CF8 48%, #564DF6 100%);
    box-shadow: 0 0 0 12px rgba(129, 140, 248, 0.22), 0 14px 36px rgba(99, 102, 241, 0.55);
  ```
  after:
  ```
    background: radial-gradient(circle at 32% 28%, #A7F3D0 0%, #2DD4BF 42%, #564DF6 100%);
    box-shadow:
      0 0 0 calc(10px + var(--ds-mic-level, 0) * 18px) rgba(45, 212, 191, 0.24),
      0 14px 36px rgba(99, 102, 241, 0.55);
  ```

### frontend/js/app.js — modified

- 2026-12-27 21:42 IST · `frontend/js/app.js` · line 155 (before) → line 155 (after)

  before:
  ```
        if (voiceSessionState.phase === 'listening') {
          await finishListeningAndSend();
        } else if (voiceSessionState.phase === 'speaking' || voiceSessionState.phase === 'processing') {
  ```
  after:
  ```
        if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'speaking') {
          await finishListeningAndSend({ reason: 'manual' });
        } else if (voiceSessionState.phase === 'processing' || voiceSessionState.phase === 'requesting_mic') {
  ```

### frontend/js/components/voice-orb.js — modified

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 6 (before) → line 7 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { formatSilenceCountdown } from '../ts/voice/vad-engine.js';
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 16 (before) → line 17 (after)

  before:
  ```
  function micBadgeMeta(perm, phase) {
    if (phase === 'listening') return { cls: 'ds-badge-verified', label: 'Mic Active · Recording' };
    if (phase === 'processing') return { cls: 'ds-badge-executing', label: 'Transcribing...' };
    if (perm === 'granted') return { cls: 'ds-badge-verified', label: 'Mic Permitted' };
  ```
  after:
  ```
  function micBadgeMeta(perm, visual, phase) {
    if (visual === 'speaking') return { cls: 'ds-badge-verified', label: 'Speaking · VAD Active' };
    if (visual === 'listening' || phase === 'listening') return { cls: 'ds-badge-verified', label: 'Listening Continuously' };
    if (visual === 'stopped' || phase === 'stopped') return { cls: 'ds-badge-executing', label: 'Stopped Cleanly' };
    if (phase === 'processing') return { cls: 'ds-badge-executing', label: 'Organising Speech...' };
    if (perm === 'granted') return { cls: 'ds-badge-verified', label: 'Mic Ready (1 Click)' };
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 22 (before) → line 25 (after)

  before:
  ```
    if (perm === 'no_device') return { cls: 'ds-badge-waiting', label: 'No Microphone Detected' };
    if (perm === 'busy') return { cls: 'ds-badge-waiting', label: 'Mic In Use Elsewhere' };
    return { cls: 'ds-badge-executing', label: 'Tap Mic to Allow Access' };
  ```
  after:
  ```
    if (perm === 'no_device') return { cls: 'ds-badge-waiting', label: 'No Microphone Found' };
    if (perm === 'busy') return { cls: 'ds-badge-waiting', label: 'Mic Busy Elsewhere' };
    return { cls: 'ds-badge-executing', label: 'Tap Mic Once to Start' };
  }

  function renderMicGlyphSvg(isActive) {
    return `
      <span class="ds-mic-glyph-wrap" aria-hidden="true">
        <svg class="ds-mic-svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="9" y="2.75" width="6" height="11" rx="3" stroke="currentColor" stroke-width="2" />
          <path d="M5.5 11.25C5.5 14.84 8.41 17.75 12 17.75C15.59 17.75 18.5 14.84 18.5 11.25" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path d="M12 17.75V21.25M8.75 21.25H15.25" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        ${
          isActive
            ? `<span class="ds-mic-eq">
                 <span class="ds-mic-eq-bar"></span>
                 <span class="ds-mic-eq-bar"></span>
                 <span class="ds-mic-eq-bar"></span>
                 <span class="ds-mic-eq-bar"></span>
               </span>`
            : ''
        }
      </span>
    `;
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 28 (before) → line 53 (after)

  before:
  ```
    const active = voiceSessionState.phase === 'listening';
  ```
  after:
  ```
    const isListening = voiceSessionState.phase === 'listening';
    const visual = voiceSessionState.micVisual || (isListening ? 'listening' : 'inactive');
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 30 (before) → line 56 (after)

  before:
  ```
    const badge = micBadgeMeta(voiceSessionState.permission, voiceSessionState.phase);
    const btnText = active ? 'Stop' : busy ? '...' : 'Mic';
  ```
  after:
  ```
    const badge = micBadgeMeta(voiceSessionState.permission, visual, voiceSessionState.phase);
    const timerLabel =
      visual === 'speaking'
        ? `Speaking · timer reset (${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)})`
        : isListening
          ? `Listening · auto-off in ${formatSilenceCountdown(voiceSessionState.silenceRemainingMs)}`
          : visual === 'stopped'
            ? 'Stopped · microphone released'
            : `1 click → auto-off after ${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)} silence`;
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 34 (before) → line 67 (after)

  before:
  ```
      <div style="display:flex;flex-direction:column;align-items:center;gap:.65rem;width:100%">
        <div class="ds-voice-orb-shell">
          <div id="ds-voice-orb-stage" class="ds-voice-orb-stage ${active ? 'is-active' : ''}">
  ```
  after:
  ```
      <div class="ds-voice-center-stage">
        <div class="ds-voice-orb-shell" data-mic-state="${visual}">
          <div
            id="ds-voice-orb-stage"
            class="ds-voice-orb-stage ${isListening ? 'is-active' : ''} ${visual === 'speaking' ? 'is-speaking' : ''} ${visual === 'stopped' ? 'is-stopped' : ''}"
            data-mic-state="${visual}"
            style="--ds-mic-level:${Number(voiceSessionState.micLevel || 0).toFixed(3)}"
          >
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 39 (before) → line 77 (after)

  before:
  ```
              class="ds-voice-orb ${active ? 'is-active' : ''}"
  ```
  after:
  ```
              class="ds-voice-orb ${isListening ? 'is-active' : ''} ${visual === 'speaking' ? 'is-speaking' : ''} ${visual === 'stopped' ? 'is-stopped' : ''}"
              data-mic-state="${visual}"
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 41 (before) → line 80 (after)

  before:
  ```
              aria-label="${active ? 'Stop and send voice input' : 'Request microphone and start voice assistant'}"
            >${btnText}</button>
  ```
  after:
  ```
              aria-label="${isListening ? 'Stop continuous voice listening' : 'Tap once to allow microphone and listen continuously'}"
            >
              ${busy ? '<span style="font-size:.82rem">...</span>' : renderMicGlyphSvg(isListening)}
            </button>
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 46 (before) → line 87 (after)

  before:
  ```
              <strong>Speak once. Get the work handled.</strong>
  ```
  after:
  ```
              <strong>Speak once. Continuous VAD listening.</strong>
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 49 (before) → line 90 (after)

  before:
  ```
            <div class="ds-row" style="gap:.5rem;margin-top:.2rem">
              <span class="ds-muted">Voice status: <span id="ds-voice-phase">${voiceSessionState.phase}</span></span>
              <button id="ds-voice-handsfree" class="ds-chip" type="button" style="padding:.15rem .6rem;font-size:.75rem">
                Hands-Free: ${voiceSessionState.handsFree ? 'On' : 'Off'}
              </button>
  ```
  after:
  ```
            <div class="ds-row" style="gap:.55rem;margin-top:.24rem">
              <span class="ds-muted">State: <span id="ds-voice-phase">${voiceSessionState.phase}</span></span>
              <span id="ds-vad-timer" class="ds-badge ds-badge-executing" style="font-variant-numeric:tabular-nums">${timerLabel}</span>
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 55 (before) → line 94 (after)

  before:
  ```
                active || busy || voiceSessionState.phase === 'speaking'
                  ? '<button id="ds-voice-stop" class="ds-chip" type="button" style="padding:.15rem .6rem;font-size:.75rem;border-color:rgba(251,113,133,.45);color:#FECDD3">Cancel</button>'
  ```
  after:
  ```
                isListening || busy || voiceSessionState.phase === 'speaking'
                  ? '<button id="ds-voice-stop" class="ds-chip" type="button" style="padding:.15rem .62rem;font-size:.75rem;border-color:rgba(251,113,133,.45);color:#FECDD3">Stop Mic</button>'
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 63 (before) → line 102 (after)

  before:
  ```
          voiceSessionState.liveTranscript || active
  ```
  after:
  ```
          voiceSessionState.liveTranscript || isListening
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 65 (before) → line 104 (after)

  before:
  ```
                 <span class="ds-muted">Heard: </span>
                 <span id="ds-voice-live-text">${esc(voiceSessionState.liveTranscript) || 'Speak naturally in Gujarati, Hindi, or English...'}</span>
  ```
  after:
  ```
                 <span class="ds-muted">Live Voice: </span>
                 <span id="ds-voice-live-text">${esc(voiceSessionState.liveTranscript) || 'બોલવાનું શરૂ કરો — બોલતી વખતે 2-મિનિટનું ટાઇમર આપમેળે રીસેટ થશે...'}</span>
  ```

- 2026-12-27 21:42 IST · `frontend/js/components/voice-orb.js` · line 85 (before) → line 124 (after)

  before:
  ```
            ? `<div id="ds-mic-guidance" class="ds-muted" style="font-size:.84rem;max-width:580px">${esc(voiceSessionState.micMessage)}</div>`
  ```
  after:
  ```
            ? `<div id="ds-mic-guidance" class="ds-muted" style="font-size:.85rem;max-width:600px">${esc(voiceSessionState.micMessage)}</div>`
  ```

### frontend/js/ts/voice/microphone-controller.js — modified

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 6 (before) → line 7 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import { DEFAULT_SILENCE_TIMEOUT_MS, SilenceCountdownTracker } from './vad-engine.js';
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 73 (before) → line 74 (after)

  before:
  ```
          // Safari and Firefox do not always implement Permissions.query({ name: 'microphone' }); keep 'prompt'.
  ```
  after:
  ```
          // Safari and Firefox do not implement Permissions.query({ name: 'microphone' }) consistently.
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 95 (before) → line 96 (after)

  before:
  ```
          /* ignore browsers without permission change events */
  ```
  after:
  ```
          /* ignore */
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 103 (before) → line 104 (after)

  before:
  ```
              message: 'Microphone access was blocked. Allow Microphone in browser site settings and tap Mic again.'
  ```
  after:
  ```
              message: 'માઇક પરમિશન બ્લૉક છે: બ્રાઉઝર Address Bar આઇકન → Site settings → Microphone → Allow પસંદ કરો અને ફરી Mic ક્લિક કરો.'
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 109 (before) → line 110 (after)

  before:
  ```
              message: 'No working microphone device was detected on this device.'
  ```
  after:
  ```
              message: 'આ ડિવાઇસમાં માઇક્રોફોન હાર્ડવેર મળ્યું નથી. કૃપા કરીને માઇક્રોફોન કનેક્ટ કરો.'
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 115 (before) → line 116 (after)

  before:
  ```
              message: 'Microphone is busy in another app. Close other audio apps and try again.'
  ```
  after:
  ```
              message: 'માઇક્રોફોન બીજી એપ્લિકેશનમાં વ્યસ્ત છે. તેને બંધ કરીને ફરી પ્રયત્ન કરો.'
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 120 (before) → line 121 (after)

  before:
  ```
          message: err?.message || 'Unable to access microphone on this browser.'
  ```
  after:
  ```
          message: err?.message || 'આ બ્રાઉઝરમાં માઇક્રોફોન ઉપલબ્ધ નથી.'
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 124 (before) → line 125 (after)

  before:
  ```
   * Real cross-device microphone capture engine:
   * 1) Calls navigator.mediaDevices.getUserMedia() immediately on user gesture (Desktop, Android, iOS Safari)
   * 2) Meters RMS audio level via Web Audio API without clipping
   * 3) Records compressed opus/mp4 audio via MediaRecorder for Sarvam Saaras STT
   * 4) Runs Web SpeechRecognition in parallel where supported for live instant captions
  ```
  after:
  ```
   * Single-Click Continuous Cross-Device Microphone + Web Audio VAD Session:
   * - Requests native device microphone permission once on click
   * - Keeps MediaStream continuously open across multiple utterances without re-clicking
   * - Runs Web Audio API AnalyserNode + adaptive VAD (listening / speaking states)
   * - Auto-rotates MediaRecorder segments cleanly when speech pauses, keeping the mic open
   * - Resets a strict 2-minute silence countdown on EVERY speech onset/activity
   * - Automatically closes AudioContext + stops all MediaStreamTracks on 2 minutes of silence
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 136 (before) → line 139 (after)

  before:
  ```
      meterRaf = 0;
  ```
  after:
  ```
      monitorTimer = null;
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 140 (before) → line 144 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      segmentStartedAt = 0;
      tracker = null;
      active = false;
      rotatingSegment = false;
      pausedForPlayback = false;
      hooks = null;
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 143 (before) → line 152 (after)

  before:
  ```
              throw Object.assign(new Error('Microphone requires HTTPS or localhost / 127.0.0.1. Open https://dailysarvam.vercel.app or http://127.0.0.1:8000.'), { name: 'SecurityError' });
  ```
  after:
  ```
              throw Object.assign(new Error('મોબાઇલ/LAN HTTP પર માઇક બંધ હોય છે — https://dailysarvam.vercel.app અથવા http://127.0.0.1:8000 ખોલો.'), { name: 'SecurityError' });
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 148 (before) → line 157 (after)

  before:
  ```
          // Must be called immediately on user gesture so iOS Safari and Android Chrome show permission prompt reliably.
  ```
  after:
  ```
          // Acquire mic immediately inside user click gesture across Desktop, Android Chrome, and iOS Safari.
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 158 (before) → line 167 (after)

  before:
  ```
          this.startedAt = Date.now();
  ```
  after:
  ```
          const now = Date.now();
          this.hooks = hooks;
          this.active = true;
          this.pausedForPlayback = false;
          this.startedAt = now;
          this.segmentStartedAt = now;
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 163 (before) → line 177 (after)

  before:
  ```
          // Start MediaRecorder for cross-browser compressed audio upload to /api/v1/voice/converse
          if (typeof MediaRecorder !== 'undefined') {
              try {
                  this.recorder = this.codec.mimeType
                      ? new MediaRecorder(this.stream, { mimeType: this.codec.mimeType })
                      : new MediaRecorder(this.stream);
              }
              catch {
                  this.recorder = new MediaRecorder(this.stream);
  ```
  after:
  ```
          const silenceTimeoutMs = hooks.silenceTimeoutMs ?? DEFAULT_SILENCE_TIMEOUT_MS;
          this.tracker = new SilenceCountdownTracker({
              silenceTimeoutMs,
              utterancePauseMs: hooks.utterancePauseMs ?? 1350
          }, now);
          this.startSegmentRecorder();
          this.startVadAnalyserLoop();
          this.startSpeechRecognition(hooks.languageBcp);
          hooks.onVadState?.('listening', silenceTimeoutMs);
      }
      /** Pause utterance capture briefly during TTS playback without releasing the mic tracks. */
      setPausedForPlayback(paused) {
          this.pausedForPlayback = paused;
          if (!paused && this.tracker) {
              // Do not penalize silence countdown for agent speaking time
              this.tracker.resetSilenceTimer(Date.now());
          }
      }
      /** Programmatic external signal (e.g., manual interaction or SpeechRecognition activity) resets silence clock. */
      notifySpeechActivity() {
          this.tracker?.notifyExternalSpeech(Date.now());
      }
      startSegmentRecorder() {
          if (!this.stream || typeof MediaRecorder === 'undefined')
              return;
          this.chunks = [];
          this.segmentStartedAt = Date.now();
          try {
              this.recorder = this.codec.mimeType
                  ? new MediaRecorder(this.stream, { mimeType: this.codec.mimeType })
                  : new MediaRecorder(this.stream);
          }
          catch {
              this.recorder = new MediaRecorder(this.stream);
          }
  ... (3 more added lines)
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 173 (before) → line 216 (after)

  before:
  ```
              this.recorder.ondataavailable = (ev) => {
                  if (ev.data && ev.data.size > 0) {
                      this.chunks.push(ev.data);
                  }
              };
  ```
  after:
  ```
          };
          try {
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 180 (before) → line 220 (after)

  before:
  ```
          // Start live Web Audio RMS meter
          this.startAudioLevelMeter(hooks.onLevel);
          // Best-effort progressive SpeechRecognition captions alongside real MediaRecorder audio
          this.startSpeechRecognition(hooks.languageBcp, hooks.onTranscript);
  ```
  after:
  ```
          catch {
              this.recorder = null;
          }
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 185 (before) → line 224 (after)

  before:
  ```
      startAudioLevelMeter(onLevel) {
          if (!this.stream || !onLevel || typeof window === 'undefined')
  ```
  after:
  ```
      async harvestSegmentAndContinue() {
          if (!this.active || !this.stream || this.rotatingSegment)
              return;
          this.rotatingSegment = true;
          try {
              const spokenText = `${this.finalTranscript} ${this.latestInterim}`.trim();
              this.finalTranscript = '';
              this.latestInterim = '';
              let segmentBlob = null;
              const oldRec = this.recorder;
              const prevChunks = this.chunks;
              this.recorder = null;
              this.chunks = [];
              if (oldRec && oldRec.state !== 'inactive') {
                  segmentBlob = await new Promise((resolve) => {
                      oldRec.onstop = () => {
                          const mime = oldRec.mimeType || this.codec.mimeType || 'audio/webm';
                          resolve(prevChunks.length ? new Blob(prevChunks, { type: mime }) : null);
                      };
                      try {
                          oldRec.stop();
                      }
                      catch {
                          resolve(null);
                      }
                  });
              }
              const durationMs = this.segmentStartedAt ? Math.max(0, Date.now() - this.segmentStartedAt) : 0;
              if (this.active && this.stream) {
                  // Immediately begin next segment on the SAME open MediaStream without re-prompting mic!
                  this.startSegmentRecorder();
              }
              if ((segmentBlob || spokenText) && this.hooks?.onUtteranceReady) {
                  this.hooks.onUtteranceReady({
                      blob: segmentBlob,
  ... (13 more added lines)
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 190 (before) → line 275 (after)

  before:
  ```
          if (!Ctx)
              return;
          try {
              const ctx = new Ctx();
              if (ctx.state === 'suspended') {
                  void ctx.resume().catch(() => undefined);
  ```
  after:
  ```
          let analyser = null;
          let timeBins = null;
          let freqBins = null;
          if (Ctx) {
              try {
                  const ctx = new Ctx();
                  if (ctx.state === 'suspended') {
                      void ctx.resume().catch(() => undefined);
                  }
                  const source = ctx.createMediaStreamSource(this.stream);
                  analyser = ctx.createAnalyser();
                  analyser.fftSize = 512;
                  analyser.smoothingTimeConstant = 0.78;
                  source.connect(analyser);
                  timeBins = new Uint8Array(new ArrayBuffer(analyser.fftSize));
                  freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
                  this.audioCtx = ctx;
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 197 (before) → line 293 (after)

  before:
  ```
              const source = ctx.createMediaStreamSource(this.stream);
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 256;
              source.connect(analyser);
              const bins = new Uint8Array(analyser.frequencyBinCount);
              this.audioCtx = ctx;
              const sample = () => {
                  if (!this.audioCtx)
                      return;
                  analyser.getByteTimeDomainData(bins);
  ```
  after:
  ```
              catch {
                  analyser = null;
              }
          }
          // Use setInterval (~60ms cadence) instead of RAF alone so silence detection & 2-min auto-stop stay reliable even in background tabs.
          this.monitorTimer = window.setInterval(() => {
              if (!this.active || !this.tracker)
                  return;
              const now = Date.now();
              let rms = 0;
              let speechBandEnergy = 0;
              if (analyser && timeBins && freqBins && !this.pausedForPlayback) {
                  analyser.getByteTimeDomainData(timeBins);
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 208 (before) → line 307 (after)

  before:
  ```
                  for (let i = 0; i < bins.length; i += 1) {
                      const centered = ((bins[i] ?? 128) - 128) / 128;
  ```
  after:
  ```
                  for (let i = 0; i < timeBins.length; i += 1) {
                      const centered = ((timeBins[i] ?? 128) - 128) / 128;
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 212 (before) → line 311 (after)

  before:
  ```
                  const rms = Math.min(1, Math.sqrt(sumSq / bins.length) * 3.4);
                  onLevel(rms);
                  this.meterRaf = window.requestAnimationFrame(sample);
              };
              this.meterRaf = window.requestAnimationFrame(sample);
          }
          catch {
              /* AudioContext unavailable or blocked in headless environment; recording continues cleanly */
          }
  ```
  after:
  ```
                  rms = Math.sqrt(sumSq / timeBins.length);
                  analyser.getByteFrequencyData(freqBins);
                  // Estimate average energy across human voice bins (~300Hz-3400Hz)
                  const startBin = 3;
                  const endBin = Math.min(freqBins.length, 44);
                  let freqSum = 0;
                  for (let b = startBin; b < endBin; b += 1) {
                      freqSum += (freqBins[b] ?? 0) / 255;
                  }
                  speechBandEnergy = endBin > startBin ? freqSum / (endBin - startBin) : 0;
              }
              if (this.pausedForPlayback) {
                  this.tracker.resetSilenceTimer(now);
                  this.hooks?.onLevel?.(0);
                  return;
              }
              const scaledLevel = Math.min(1, rms * 5.2);
              this.hooks?.onLevel?.(scaledLevel);
              const vad = this.tracker.evaluateSample(rms, speechBandEnergy, now);
              const nextVisual = vad.metrics.isSpeechActive ? 'speaking' : 'listening';
              this.hooks?.onVadState?.(nextVisual, vad.metrics.silenceRemainingMs);
              if (vad.utteranceReady) {
                  void this.harvestSegmentAndContinue();
              }
              if (vad.silenceTimedOut) {
                  this.hooks?.onVadState?.('stopped', 0);
                  this.hooks?.onSilenceTimeout?.();
              }
          }, 65);
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 222 (before) → line 341 (after)

  before:
  ```
      startSpeechRecognition(languageBcp, onTranscript) {
  ```
  after:
  ```
      startSpeechRecognition(languageBcp) {
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 229 (before) → line 348 (after)

  before:
  ```
          try {
              const rec = new Ctor();
              rec.lang = languageBcp || 'gu-IN';
              rec.continuous = true;
              rec.interimResults = true;
              rec.onresult = (ev) => {
                  let interim = '';
                  for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
                      const res = ev.results[i];
                      const text = res?.[0]?.transcript || '';
                      if (res?.isFinal) {
                          this.finalTranscript = `${this.finalTranscript} ${text}`.trim();
  ```
  after:
  ```
          const launch = () => {
              if (!this.active)
                  return;
              try {
                  const rec = new Ctor();
                  rec.lang = languageBcp || 'gu-IN';
                  rec.continuous = true;
                  rec.interimResults = true;
                  rec.onresult = (ev) => {
                      if (this.pausedForPlayback)
                          return;
                      let interim = '';
                      for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
                          const res = ev.results[i];
                          const text = res?.[0]?.transcript || '';
                          if (res?.isFinal) {
                              this.finalTranscript = `${this.finalTranscript} ${text}`.trim();
                          }
                          else {
                              interim = `${interim} ${text}`.trim();
                          }
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 242 (before) → line 370 (after)

  before:
  ```
                      else {
                          interim = `${interim} ${text}`.trim();
  ```
  after:
  ```
                      this.latestInterim = interim;
                      const combined = `${this.finalTranscript} ${this.latestInterim}`.trim();
                      if (combined) {
                          this.tracker?.notifyExternalSpeech(Date.now());
                          this.hooks?.onTranscript?.(combined, Boolean(this.finalTranscript && !this.latestInterim));
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 245 (before) → line 376 (after)

  before:
  ```
                  }
                  this.latestInterim = interim;
                  const combined = `${this.finalTranscript} ${this.latestInterim}`.trim();
                  if (combined && onTranscript) {
                      onTranscript(combined, Boolean(this.finalTranscript && !this.latestInterim));
                  }
              };
              rec.onerror = () => {
                  // Android Chrome or offline devices can reject WebSpeech while MediaRecorder still captures audio cleanly.
              };
              rec.start();
              this.recognition = rec;
          }
          catch {
              this.recognition = null;
          }
  ```
  after:
  ```
                  };
                  rec.onerror = () => {
                      /* Ignore transient WebSpeech aborts; MediaRecorder + VAD keep mic alive seamlessly */
                  };
                  rec.onend = () => {
                      // Continuously revive SpeechRecognition without requiring another user click while mic session stays active!
                      if (this.active && !this.pausedForPlayback) {
                          window.setTimeout(() => launch(), 180);
                      }
                  };
                  rec.start();
                  this.recognition = rec;
              }
              catch {
                  this.recognition = null;
              }
          };
          launch();
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 262 (before) → line 396 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
          this.active = false;
          this.hooks?.onLevel?.(0);
          if (this.monitorTimer !== null) {
              window.clearInterval(this.monitorTimer);
              this.monitorTimer = null;
          }
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 264 (before) → line 404 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
                  this.recognition.onend = null;
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 272 (before) → line 411 (after)

  before:
  ```
          if (this.meterRaf) {
              window.cancelAnimationFrame(this.meterRaf);
              this.meterRaf = 0;
          }
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 21:42 IST · `frontend/js/ts/voice/microphone-controller.js` · line 345 (before) → line 481 (after)

  before:
  ```
              /* Autoplay or unsupported codec in headless test; never block turn completion */
  ```
  after:
  ```
              /* Autoplay restricted in headless test */
  ```

### frontend/js/ts/voice/vad-engine.js — NEW file (130 lines)

### frontend/js/voice/voice-agent.js — modified

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 11 (before) → line 12 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import {
    DEFAULT_SILENCE_TIMEOUT_MS,
    formatSilenceCountdown
  } from '../ts/voice/vad-engine.js';
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 20 (before) → line 24 (after)

  before:
  ```
    phase: 'idle', // idle | requesting_mic | listening | processing | speaking | error | blocked
  ```
  after:
  ```
    phase: 'idle', // idle | requesting_mic | listening | processing | speaking | stopped | error | blocked
    micVisual: 'inactive', // inactive | listening | speaking | stopped
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 28 (before) → line 34 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    silenceTimeoutMs: DEFAULT_SILENCE_TIMEOUT_MS,
    silenceRemainingMs: DEFAULT_SILENCE_TIMEOUT_MS,
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 34 (before) → line 41 (after)

  before:
  ```
  function updateMicLevelVisual(level) {
  ```
  after:
  ```
  let processingChain = Promise.resolve();
  let settleTimer = null;

  function applyLiveOrbDomUpdates(visualState, level, silenceRemainingMs) {
    voiceSessionState.micVisual = visualState;
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 35 (before) → line 47 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    voiceSessionState.silenceRemainingMs = silenceRemainingMs;
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 36 (before) → line 49 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 38 (before) → line 52 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      stage.setAttribute('data-mic-state', visualState);
      stage.classList.toggle('is-active', visualState === 'listening' || visualState === 'speaking');
      stage.classList.toggle('is-speaking', visualState === 'speaking');
      stage.classList.toggle('is-stopped', visualState === 'stopped');
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 40 (before) → line 58 (after)

  before:
  ```
  (none)
  ```
  after:
  ```

    const orb = document.getElementById('ds-voice-orb');
    if (orb) {
      orb.setAttribute('data-mic-state', visualState);
      orb.classList.toggle('is-active', visualState === 'listening' || visualState === 'speaking');
      orb.classList.toggle('is-speaking', visualState === 'speaking');
    }

    const timerEl = document.getElementById('ds-vad-timer');
    if (timerEl) {
      if (visualState === 'speaking') {
        timerEl.textContent = `Speaking · timer reset (${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)})`;
      } else if (visualState === 'listening') {
        timerEl.textContent = `Listening · auto-off in ${formatSilenceCountdown(silenceRemainingMs)}`;
      } else if (visualState === 'stopped') {
        timerEl.textContent = 'Stopped · microphone released';
      } else {
        timerEl.textContent = `1 click → auto-off after ${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)} silence`;
      }
    }
  }

  function transitionToStoppedThenInactive(reasonText) {
    if (settleTimer) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
    voiceSessionState.phase = 'stopped';
    voiceSessionState.micMessage = reasonText;
    applyLiveOrbDomUpdates('stopped', 0, voiceSessionState.silenceTimeoutMs);
    emit('voice:updated', { status: 'STOPPED' });

    if (typeof window !== 'undefined') {
      settleTimer = window.setTimeout(() => {
        if (voiceSessionState.phase === 'stopped') {
  ... (85 more added lines)
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 49 (before) → line 186 (after)

  before:
  ```
        'Microphone requires HTTPS on LAN IPs. Use https://dailysarvam.vercel.app (all devices) or http://127.0.0.1:8000 / http://localhost:8000 (this PC).';
  ```
  after:
  ```
        'મોબાઇલ/LAN HTTP પર માઇક બંધ હોય છે. https://dailysarvam.vercel.app અથવા http://127.0.0.1:8000 વાપરો.';
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 52 (before) → line 189 (after)

  before:
  ```
        'Microphone permission is blocked in your browser. Allow Microphone in Site Settings and tap Mic again.';
  ```
  after:
  ```
        'માઇક પરમિશન બ્લૉક છે: બ્રાઉઝર Address Bar આઇકન → Site settings → Microphone → Allow કરો અને Mic પર ક્લિક કરો.';
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 61 (before) → line 198 (after)

  before:
  ```
      if (nextState === 'granted') voiceSessionState.micMessage = '';
  ```
  after:
  ```
      if (nextState === 'granted' && voiceSessionState.phase !== 'blocked') {
        voiceSessionState.micMessage = '';
      }
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 67 (before) → line 206 (after)

  before:
  ```
  export async function startVoiceAgentSession({ onTranscriptUpdate, onStateUpdate } = {}) {
    if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'processing') {
  ```
  after:
  ```
  export async function startVoiceAgentSession({ silenceTimeoutMs, utterancePauseMs } = {}) {
    if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'requesting_mic') {
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 70 (before) → line 210 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    if (settleTimer) {
      window.clearTimeout(settleTimer);
      settleTimer = null;
    }
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 71 (before) → line 215 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    const effectiveTimeout = Number(silenceTimeoutMs) > 0 ? Number(silenceTimeoutMs) : DEFAULT_SILENCE_TIMEOUT_MS;
    voiceSessionState.silenceTimeoutMs = effectiveTimeout;
    voiceSessionState.silenceRemainingMs = effectiveTimeout;
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 75 (before) → line 221 (after)

  before:
  ```
    voiceSessionState.micMessage = 'Requesting browser microphone access...';
  ```
  after:
  ```
    voiceSessionState.micMessage = 'માઇક્રોફોન પરમિશન માટે પૂછી રહ્યા છીએ...';
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 81 (before) → line 226 (after)

  before:
  ```
      // Invoke getUserMedia first on direct user tap so Desktop, Android Chrome, and iOS Safari prompt reliably.
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 84 (before) → line 229 (after)

  before:
  ```
        onLevel: (rms) => updateMicLevelVisual(rms),
        onTranscript: (text, isFinal) => {
  ```
  after:
  ```
        silenceTimeoutMs: effectiveTimeout,
        utterancePauseMs: utterancePauseMs ?? 1350,
        onLevel: (rms) => {
          applyLiveOrbDomUpdates(voiceSessionState.micVisual, rms, voiceSessionState.silenceRemainingMs);
        },
        onVadState: (visualState, remainingMs) => {
          const nextPhase = visualState === 'speaking' ? 'speaking' : visualState === 'listening' ? 'listening' : voiceSessionState.phase;
          voiceSessionState.phase = nextPhase === 'stopped' ? 'stopped' : 'listening';
          applyLiveOrbDomUpdates(visualState, voiceSessionState.micLevel, remainingMs);
        },
        onTranscript: (text) => {
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 91 (before) → line 245 (after)

  before:
  ```
          if (typeof onTranscriptUpdate === 'function') onTranscriptUpdate(text, isFinal);
  ```
  after:
  ```
        },
        onUtteranceReady: (segment) => {
          processingChain = processingChain.then(() =>
            submitCapturedSegment(segment, { resumeListeningAfterTts: true })
          );
        },
        onSilenceTimeout: () => {
          void finishListeningAndSend({ reason: 'silence_timeout' });
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 93 (before) → line 255 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 97 (before) → line 259 (after)

  before:
  ```
      voiceSessionState.micMessage = 'Listening live — tap Stop to send & organise.';
      if (typeof onStateUpdate === 'function') onStateUpdate();
  ```
  after:
  ```
      voiceSessionState.micMessage = 'માઇક્રોફોન ચાલુ છે — બસ બોલતા રહો. ૨ મિનિટ અવાજ ન આવે તો આપમેળે બંધ થશે.';
      applyLiveOrbDomUpdates('listening', 0, effectiveTimeout);
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 104 (before) → line 266 (after)

  before:
  ```
      updateMicLevelVisual(0);
  ```
  after:
  ```
      applyLiveOrbDomUpdates('inactive', 0, effectiveTimeout);
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 116 (before) → line 278 (after)

  before:
  ```
      return { status: 'READY', mode: 'local_mic_capture' };
  ```
  after:
  ```
      return { status: 'READY', mode: 'continuous_vad_mic' };
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 120 (before) → line 282 (after)

  before:
  ```
  export async function finishListeningAndSend() {
  ```
  after:
  ```
  export async function finishListeningAndSend({ reason = 'manual' } = {}) {
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 123 (before) → line 285 (after)

  before:
  ```
    updateMicLevelVisual(0);
  ```
  after:
  ```
    if (reason === 'manual') {
      voiceSessionState.manualStopped = true;
    }
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 126 (before) → line 290 (after)

  before:
  ```
      voiceSessionState.phase = 'idle';
  ```
  after:
  ```
      transitionToStoppedThenInactive(
        reason === 'silence_timeout'
          ? 'સતત ૨ મિનિટ સુધી કોઈ અવાજ ન મળતાં માઇક્રોફોન આપમેળે બંધ થયો.'
          : 'માઇક્રોફોન બંધ થયો.'
      );
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 132 (before) → line 300 (after)

  before:
  ```
    const capturedTranscript = (capture.transcript || voiceSessionState.liveTranscript || '').trim();
    if (capturedTranscript) {
      const inp = document.getElementById('ds-intake-text');
      if (inp) inp.value = capturedTranscript;
    }

    if (!capture.blob && !capturedTranscript) {
      voiceSessionState.phase = 'idle';
      voiceSessionState.micMessage = 'No speech detected. Speak clearly after tapping Mic.';
      return { status: 'NO_SPEECH' };
    }
  ```
  after:
  ```
    await processingChain;
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 144 (before) → line 302 (after)

  before:
  ```
    if (store.guestSession?.static_preview || !store.guestSession?.access_token) {
      voiceSessionState.phase = 'idle';
      voiceSessionState.lastReplyText = capturedTranscript
        ? `Captured speech (${capture.durationMs}ms). Connect API backend to execute automatically.`
        : `Recorded ${Math.round((capture.blob?.size || 0) / 1024)} KB audio. Live backend required for Sarvam STT.`;
      emit('voice:updated', { status: 'CAPTURED_LOCAL' });
      return { status: 'CAPTURED_LOCAL', transcript: capturedTranscript, duration_ms: capture.durationMs };
  ```
  after:
  ```
    const hasTrailingSpeech = Boolean((capture.transcript || '').trim() || (capture.blob && capture.blob.size > 0));
    if (hasTrailingSpeech) {
      await submitCapturedSegment(capture, { resumeListeningAfterTts: false });
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 153 (before) → line 307 (after)

  before:
  ```
    try {
      const form = new FormData();
      if (capture.blob && capture.blob.size > 0) {
        form.append('audio', capture.blob, capture.filename || 'voice.webm');
      }
      if (capturedTranscript) {
        form.append('transcript', capturedTranscript);
      }
      form.append('language', store.language || 'gu');
      form.append('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata');
      if (store.activeBatch?.id) {
        form.append('batch_id', store.activeBatch.id);
      }
      form.append('speak_reply', 'true');

      const reply = await apiRequest('/api/v1/voice/converse', {
        method: 'POST',
        body: form
      });
      if (reply.transcript) {
        voiceSessionState.liveTranscript = reply.transcript;
        voiceSessionState.messages.push({ role: 'user', text: reply.transcript });
        const inp = document.getElementById('ds-intake-text');
        if (inp) inp.value = reply.transcript;
      }
      voiceSessionState.lastReplyText = reply.reply_text || '';
      if (reply.reply_text) {
        voiceSessionState.messages.push({ role: 'agent', text: reply.reply_text });
      }
      if (voiceSessionState.messages.length > 8) {
        voiceSessionState.messages = voiceSessionState.messages.slice(-8);
      }
      voiceSessionState.micMessage = '';
      if (reply.batch_id) {
        const batch = await apiRequest(`/api/v1/intake/batches/${reply.batch_id}`);
  ... (18 more deleted lines)
  ```
  after:
  ```
    transitionToStoppedThenInactive(
      reason === 'silence_timeout'
        ? '૨ મિનિટ સુધી કોઈ અવાજ ન મળવાથી માઇક્રોફોન અને audio streams આપમેળે સુરક્ષિત બંધ થઈ ગયા.'
        : 'માઇક્રોફોન અને તમામ audio streams સુરક્ષિત બંધ થયા.'
    );
    return { status: 'STOPPED', reason };
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 211 (before) → line 318 (after)

  before:
  ```
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  ```
  after:
  ```
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 215 (before) → line 325 (after)

  before:
  ```
    updateMicLevelVisual(0);
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 21:42 IST · `frontend/js/voice/voice-agent.js` · line 219 (before) → line 329 (after)

  before:
  ```
    voiceSessionState.phase = 'idle';
  ```
  after:
  ```
    transitionToStoppedThenInactive('માઇક્રોફોન અને તમામ audio tracks બંધ કરી દેવાયા છે.');
  ```

### frontend/service-worker.js — modified

- 2026-12-27 21:42 IST · `frontend/service-worker.js` · line 23 (before) → line 24 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    './js/ts/voice/vad-engine.js',
  ```

- 2026-12-27 21:42 IST · `frontend/service-worker.js` · line 24 (before) → line 26 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    './js/ts/voice/voice-loop-helpers.js',
  ```

### frontend/src/types/voice.ts — modified

- 2026-12-27 21:42 IST · `frontend/src/types/voice.ts` · line 8 (before) → line 8 (after)

  before:
  ```
  export type VoicePhase = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking' | 'error';
  ```
  after:
  ```
  export type VoicePhase = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking' | 'stopped' | 'error' | 'blocked';

  export type MicVisualState = 'inactive' | 'listening' | 'speaking' | 'stopped';
  ```

- 2026-12-27 21:42 IST · `frontend/src/types/voice.ts` · line 37 (before) → line 40 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    micVisual: MicVisualState;
  ```

- 2026-12-27 21:42 IST · `frontend/src/types/voice.ts` · line 40 (before) → line 44 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    silenceRemainingMs: number;
  ```

- 2026-12-27 21:42 IST · `frontend/src/types/voice.ts` · line 44 (before) → line 49 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  export interface VadConfig {
    readonly silenceTimeoutMs: number;
    readonly utterancePauseMs: number;
    readonly speechOnsetHoldMs: number;
    readonly minSpeechDurationMs: number;
    readonly speechRmsThreshold: number;
  }

  export interface VadFrameMetrics {
    readonly rms: number;
    readonly speechBandEnergy: number;
    readonly isSpeechActive: boolean;
    readonly silenceElapsedMs: number;
    readonly silenceRemainingMs: number;
  }
  ```

### frontend/src/voice/microphone-controller.ts — modified

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 12 (before) → line 13 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
  import type { MicVisualState } from '../types/voice.js';
  import { DEFAULT_SILENCE_TIMEOUT_MS, SilenceCountdownTracker } from './vad-engine.js';
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 123 (before) → line 125 (after)

  before:
  ```
      // Safari and Firefox do not always implement Permissions.query({ name: 'microphone' }); keep 'prompt'.
  ```
  after:
  ```
      // Safari and Firefox do not implement Permissions.query({ name: 'microphone' }) consistently.
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 147 (before) → line 149 (after)

  before:
  ```
      /* ignore browsers without permission change events */
  ```
  after:
  ```
      /* ignore */
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 156 (before) → line 158 (after)

  before:
  ```
        message: 'Microphone access was blocked. Allow Microphone in browser site settings and tap Mic again.'
  ```
  after:
  ```
        message:
          'માઇક પરમિશન બ્લૉક છે: બ્રાઉઝર Address Bar આઇકન → Site settings → Microphone → Allow પસંદ કરો અને ફરી Mic ક્લિક કરો.'
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 162 (before) → line 165 (after)

  before:
  ```
        message: 'No working microphone device was detected on this device.'
  ```
  after:
  ```
        message: 'આ ડિવાઇસમાં માઇક્રોફોન હાર્ડવેર મળ્યું નથી. કૃપા કરીને માઇક્રોફોન કનેક્ટ કરો.'
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 168 (before) → line 171 (after)

  before:
  ```
        message: 'Microphone is busy in another app. Close other audio apps and try again.'
  ```
  after:
  ```
        message: 'માઇક્રોફોન બીજી એપ્લિકેશનમાં વ્યસ્ત છે. તેને બંધ કરીને ફરી પ્રયત્ન કરો.'
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 173 (before) → line 176 (after)

  before:
  ```
      message: (err as { message?: string })?.message || 'Unable to access microphone on this browser.'
  ```
  after:
  ```
      message: (err as { message?: string })?.message || 'આ બ્રાઉઝરમાં માઇક્રોફોન ઉપલબ્ધ નથી.'
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 178 (before) → line 182 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    readonly silenceTimeoutMs?: number;
    readonly utterancePauseMs?: number;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 179 (before) → line 185 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    readonly onVadState?: (visualState: MicVisualState, silenceRemainingMs: number) => void;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 180 (before) → line 187 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    readonly onUtteranceReady?: (segment: RecordedAudioCapture) => void;
    readonly onSilenceTimeout?: () => void;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 184 (before) → line 192 (after)

  before:
  ```
   * Real cross-device microphone capture engine:
   * 1) Calls navigator.mediaDevices.getUserMedia() immediately on user gesture (Desktop, Android, iOS Safari)
   * 2) Meters RMS audio level via Web Audio API without clipping
   * 3) Records compressed opus/mp4 audio via MediaRecorder for Sarvam Saaras STT
   * 4) Runs Web SpeechRecognition in parallel where supported for live instant captions
  ```
  after:
  ```
   * Single-Click Continuous Cross-Device Microphone + Web Audio VAD Session:
   * - Requests native device microphone permission once on click
   * - Keeps MediaStream continuously open across multiple utterances without re-clicking
   * - Runs Web Audio API AnalyserNode + adaptive VAD (listening / speaking states)
   * - Auto-rotates MediaRecorder segments cleanly when speech pauses, keeping the mic open
   * - Resets a strict 2-minute silence countdown on EVERY speech onset/activity
   * - Automatically closes AudioContext + stops all MediaStreamTracks on 2 minutes of silence
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 196 (before) → line 206 (after)

  before:
  ```
    private meterRaf = 0;
  ```
  after:
  ```
    private monitorTimer: number | null = null;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 200 (before) → line 211 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    private segmentStartedAt = 0;
    private tracker: SilenceCountdownTracker | null = null;
    private active = false;
    private rotatingSegment = false;
    private pausedForPlayback = false;
    private hooks: MicSessionHooks | null = null;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 205 (before) → line 221 (after)

  before:
  ```
          new Error('Microphone requires HTTPS or localhost / 127.0.0.1. Open https://dailysarvam.vercel.app or http://127.0.0.1:8000.'),
  ```
  after:
  ```
          new Error(
            'મોબાઇલ/LAN HTTP પર માઇક બંધ હોય છે — https://dailysarvam.vercel.app અથવા http://127.0.0.1:8000 ખોલો.'
          ),
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 216 (before) → line 234 (after)

  before:
  ```
      // Must be called immediately on user gesture so iOS Safari and Android Chrome show permission prompt reliably.
  ```
  after:
  ```
      // Acquire mic immediately inside user click gesture across Desktop, Android Chrome, and iOS Safari.
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 227 (before) → line 245 (after)

  before:
  ```
      this.startedAt = Date.now();
  ```
  after:
  ```
      const now = Date.now();
      this.hooks = hooks;
      this.active = true;
      this.pausedForPlayback = false;
      this.startedAt = now;
      this.segmentStartedAt = now;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 233 (before) → line 256 (after)

  before:
  ```
      // Start MediaRecorder for cross-browser compressed audio upload to /api/v1/voice/converse
      if (typeof MediaRecorder !== 'undefined') {
        try {
          this.recorder = this.codec.mimeType
            ? new MediaRecorder(this.stream, { mimeType: this.codec.mimeType })
            : new MediaRecorder(this.stream);
        } catch {
          this.recorder = new MediaRecorder(this.stream);
  ```
  after:
  ```
      const silenceTimeoutMs = hooks.silenceTimeoutMs ?? DEFAULT_SILENCE_TIMEOUT_MS;
      this.tracker = new SilenceCountdownTracker(
        {
          silenceTimeoutMs,
          utterancePauseMs: hooks.utterancePauseMs ?? 1350
        },
        now
      );

      this.startSegmentRecorder();
      this.startVadAnalyserLoop();
      this.startSpeechRecognition(hooks.languageBcp);

      hooks.onVadState?.('listening', silenceTimeoutMs);
    }

    /** Pause utterance capture briefly during TTS playback without releasing the mic tracks. */
    setPausedForPlayback(paused: boolean): void {
      this.pausedForPlayback = paused;
      if (!paused && this.tracker) {
        // Do not penalize silence countdown for agent speaking time
        this.tracker.resetSilenceTimer(Date.now());
      }
    }

    /** Programmatic external signal (e.g., manual interaction or SpeechRecognition activity) resets silence clock. */
    notifySpeechActivity(): void {
      this.tracker?.notifyExternalSpeech(Date.now());
    }

    private startSegmentRecorder(): void {
      if (!this.stream || typeof MediaRecorder === 'undefined') return;
      this.chunks = [];
      this.segmentStartedAt = Date.now();
      try {
  ... (9 more added lines)
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 242 (before) → line 301 (after)

  before:
  ```
        this.recorder.ondataavailable = (ev: BlobEvent) => {
          if (ev.data && ev.data.size > 0) {
            this.chunks.push(ev.data);
          }
        };
  ```
  after:
  ```
      };
      try {
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 247 (before) → line 304 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      } catch {
        this.recorder = null;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 248 (before) → line 307 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
    }
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 250 (before) → line 309 (after)

  before:
  ```
      // Start live Web Audio RMS meter
      this.startAudioLevelMeter(hooks.onLevel);
  ```
  after:
  ```
    private async harvestSegmentAndContinue(): Promise<void> {
      if (!this.active || !this.stream || this.rotatingSegment) return;
      this.rotatingSegment = true;

      try {
        const spokenText = `${this.finalTranscript} ${this.latestInterim}`.trim();
        this.finalTranscript = '';
        this.latestInterim = '';

        let segmentBlob: Blob | null = null;
        const oldRec = this.recorder;
        const prevChunks = this.chunks;
        this.recorder = null;
        this.chunks = [];

        if (oldRec && oldRec.state !== 'inactive') {
          segmentBlob = await new Promise<Blob | null>((resolve) => {
            oldRec.onstop = () => {
              const mime = oldRec.mimeType || this.codec.mimeType || 'audio/webm';
              resolve(prevChunks.length ? new Blob(prevChunks, { type: mime }) : null);
            };
            try {
              oldRec.stop();
            } catch {
              resolve(null);
            }
          });
        }

        const durationMs = this.segmentStartedAt ? Math.max(0, Date.now() - this.segmentStartedAt) : 0;
        if (this.active && this.stream) {
          // Immediately begin next segment on the SAME open MediaStream without re-prompting mic!
          this.startSegmentRecorder();
        }
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 253 (before) → line 344 (after)

  before:
  ```
      // Best-effort progressive SpeechRecognition captions alongside real MediaRecorder audio
      this.startSpeechRecognition(hooks.languageBcp, hooks.onTranscript);
  ```
  after:
  ```
        if ((segmentBlob || spokenText) && this.hooks?.onUtteranceReady) {
          this.hooks.onUtteranceReady({
            blob: segmentBlob,
            mimeType: segmentBlob?.type || this.codec.mimeType,
            filename: this.codec.filename,
            transcript: spokenText,
            durationMs
          });
        }
      } finally {
        this.rotatingSegment = false;
      }
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 257 (before) → line 358 (after)

  before:
  ```
    private startAudioLevelMeter(onLevel?: (level: number) => void): void {
      if (!this.stream || !onLevel || typeof window === 'undefined') return;
  ```
  after:
  ```
    private startVadAnalyserLoop(): void {
      if (!this.stream || typeof window === 'undefined') return;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 261 (before) → line 361 (after)

  before:
  ```
      if (!Ctx) return;
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 263 (before) → line 363 (after)

  before:
  ```
      try {
        const ctx = new Ctx();
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => undefined);
  ```
  after:
  ```
      let analyser: AnalyserNode | null = null;
      let timeBins: Uint8Array<ArrayBuffer> | null = null;
      let freqBins: Uint8Array<ArrayBuffer> | null = null;

      if (Ctx) {
        try {
          const ctx = new Ctx();
          if (ctx.state === 'suspended') {
            void ctx.resume().catch(() => undefined);
          }
          const source = ctx.createMediaStreamSource(this.stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.78;
          source.connect(analyser);
          timeBins = new Uint8Array(new ArrayBuffer(analyser.fftSize));
          freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
          this.audioCtx = ctx;
        } catch {
          analyser = null;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 268 (before) → line 384 (after)

  before:
  ```
        const source = ctx.createMediaStreamSource(this.stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const bins = new Uint8Array(analyser.frequencyBinCount);
        this.audioCtx = ctx;

        const sample = (): void => {
          if (!this.audioCtx) return;
          analyser.getByteTimeDomainData(bins);
  ```
  after:
  ```
      }

      // Use setInterval (~60ms cadence) instead of RAF alone so silence detection & 2-min auto-stop stay reliable even in background tabs.
      this.monitorTimer = window.setInterval(() => {
        if (!this.active || !this.tracker) return;

        const now = Date.now();
        let rms = 0;
        let speechBandEnergy = 0;

        if (analyser && timeBins && freqBins && !this.pausedForPlayback) {
          analyser.getByteTimeDomainData(timeBins);
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 279 (before) → line 397 (after)

  before:
  ```
          for (let i = 0; i < bins.length; i += 1) {
            const centered = ((bins[i] ?? 128) - 128) / 128;
  ```
  after:
  ```
          for (let i = 0; i < timeBins.length; i += 1) {
            const centered = ((timeBins[i] ?? 128) - 128) / 128;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 283 (before) → line 401 (after)

  before:
  ```
          const rms = Math.min(1, Math.sqrt(sumSq / bins.length) * 3.4);
          onLevel(rms);
          this.meterRaf = window.requestAnimationFrame(sample);
        };
        this.meterRaf = window.requestAnimationFrame(sample);
      } catch {
        /* AudioContext unavailable or blocked in headless environment; recording continues cleanly */
      }
  ```
  after:
  ```
          rms = Math.sqrt(sumSq / timeBins.length);

          analyser.getByteFrequencyData(freqBins);
          // Estimate average energy across human voice bins (~300Hz-3400Hz)
          const startBin = 3;
          const endBin = Math.min(freqBins.length, 44);
          let freqSum = 0;
          for (let b = startBin; b < endBin; b += 1) {
            freqSum += (freqBins[b] ?? 0) / 255;
          }
          speechBandEnergy = endBin > startBin ? freqSum / (endBin - startBin) : 0;
        }

        if (this.pausedForPlayback) {
          this.tracker.resetSilenceTimer(now);
          this.hooks?.onLevel?.(0);
          return;
        }

        const scaledLevel = Math.min(1, rms * 5.2);
        this.hooks?.onLevel?.(scaledLevel);

        const vad = this.tracker.evaluateSample(rms, speechBandEnergy, now);
        const nextVisual: MicVisualState = vad.metrics.isSpeechActive ? 'speaking' : 'listening';
        this.hooks?.onVadState?.(nextVisual, vad.metrics.silenceRemainingMs);

        if (vad.utteranceReady) {
          void this.harvestSegmentAndContinue();
        }

        if (vad.silenceTimedOut) {
          this.hooks?.onVadState?.('stopped', 0);
          this.hooks?.onSilenceTimeout?.();
        }
      }, 65);
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 293 (before) → line 438 (after)

  before:
  ```
    private startSpeechRecognition(
      languageBcp: string,
      onTranscript?: (text: string, isFinal: boolean) => void
    ): void {
  ```
  after:
  ```
    private startSpeechRecognition(languageBcp: string): void {
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 302 (before) → line 444 (after)

  before:
  ```
      try {
        const rec = new Ctor();
        rec.lang = languageBcp || 'gu-IN';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev: BrowserSpeechRecognitionEvent) => {
          let interim = '';
          for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
            const res = ev.results[i];
            const text = res?.[0]?.transcript || '';
            if (res?.isFinal) {
              this.finalTranscript = `${this.finalTranscript} ${text}`.trim();
            } else {
              interim = `${interim} ${text}`.trim();
  ```
  after:
  ```
      const launch = (): void => {
        if (!this.active) return;
        try {
          const rec = new Ctor();
          rec.lang = languageBcp || 'gu-IN';
          rec.continuous = true;
          rec.interimResults = true;
          rec.onresult = (ev: BrowserSpeechRecognitionEvent) => {
            if (this.pausedForPlayback) return;
            let interim = '';
            for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
              const res = ev.results[i];
              const text = res?.[0]?.transcript || '';
              if (res?.isFinal) {
                this.finalTranscript = `${this.finalTranscript} ${text}`.trim();
              } else {
                interim = `${interim} ${text}`.trim();
              }
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 317 (before) → line 463 (after)

  before:
  ```
          }
          this.latestInterim = interim;
          const combined = `${this.finalTranscript} ${this.latestInterim}`.trim();
          if (combined && onTranscript) {
            onTranscript(combined, Boolean(this.finalTranscript && !this.latestInterim));
          }
        };
        rec.onerror = () => {
          // Android Chrome or offline devices can reject WebSpeech while MediaRecorder still captures audio cleanly.
        };
        rec.start();
        this.recognition = rec;
      } catch {
        this.recognition = null;
      }
  ```
  after:
  ```
            this.latestInterim = interim;
            const combined = `${this.finalTranscript} ${this.latestInterim}`.trim();
            if (combined) {
              this.tracker?.notifyExternalSpeech(Date.now());
              this.hooks?.onTranscript?.(combined, Boolean(this.finalTranscript && !this.latestInterim));
            }
          };
          rec.onerror = () => {
            /* Ignore transient WebSpeech aborts; MediaRecorder + VAD keep mic alive seamlessly */
          };
          rec.onend = () => {
            // Continuously revive SpeechRecognition without requiring another user click while mic session stays active!
            if (this.active && !this.pausedForPlayback) {
              window.setTimeout(() => launch(), 180);
            }
          };
          rec.start();
          this.recognition = rec;
        } catch {
          this.recognition = null;
        }
      };

      launch();
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 334 (before) → line 490 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      this.active = false;
      this.hooks?.onLevel?.(0);

      if (this.monitorTimer !== null) {
        window.clearInterval(this.monitorTimer);
        this.monitorTimer = null;
      }
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 336 (before) → line 500 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
          this.recognition.onend = null;
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 344 (before) → line 507 (after)

  before:
  ```
      if (this.meterRaf) {
        window.cancelAnimationFrame(this.meterRaf);
        this.meterRaf = 0;
      }
  ```
  after:
  ```
  (deleted)
  ```

- 2026-12-27 21:42 IST · `frontend/src/voice/microphone-controller.ts` · line 416 (before) → line 575 (after)

  before:
  ```
        /* Autoplay or unsupported codec in headless test; never block turn completion */
  ```
  after:
  ```
        /* Autoplay restricted in headless test */
  ```

### frontend/src/voice/vad-engine.ts — NEW file (159 lines)

### tests/e2e/test_playwright_full_journey.py — modified

- 2026-12-27 21:42 IST · `tests/e2e/test_playwright_full_journey.py` · line 94 (before) → line 94 (after)

  before:
  ```
              # Verify real getUserMedia + MediaRecorder voice orb activation and clean release
  ```
  after:
  ```
              # Verify 4-state VAD microphone orb: inactive -> one-click listening/speaking -> clean stopped -> inactive
              assert await page.get_attribute("#ds-voice-orb", "data-mic-state") == "inactive"
  ```

- 2026-12-27 21:42 IST · `tests/e2e/test_playwright_full_journey.py` · line 99 (before) → line 100 (after)

  before:
  ```
              assert "Mic Active" in (await page.inner_text("#ds-mic-perm-badge"))
  ```
  after:
  ```
              assert await page.get_attribute("#ds-voice-orb", "data-mic-state") in {"listening", "speaking"}
              assert "auto-off" in (await page.inner_text("#ds-vad-timer")) or "timer reset" in (
                  await page.inner_text("#ds-vad-timer")
              )
  ```

- 2026-12-27 21:42 IST · `tests/e2e/test_playwright_full_journey.py` · line 104 (before) → line 109 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
              assert await page.get_attribute("#ds-voice-orb", "data-mic-state") == "inactive"
  ```

- 2026-12-27 21:42 IST · `tests/e2e/test_playwright_full_journey.py` · line 106 (before) → line 111 (after)

  before:
  ```
              await page.wait_for_selector("#ds-voice-handsfree")
  ```
  after:
  ```
              await page.wait_for_selector("#ds-vad-timer")
  ```

### tests/unit/test_repo_hygiene.py — modified

- 2026-12-27 21:42 IST · `tests/unit/test_repo_hygiene.py` · line 57 (before) → line 58 (after)

  before:
  ```
  (none)
  ```
  after:
  ```
      vad_ts = (ROOT / "frontend" / "src" / "voice" / "vad-engine.ts").read_text(encoding="utf-8")
      assert "120_000" in vad_ts
      assert (ROOT / "frontend" / "js" / "ts" / "voice" / "vad-engine.js").is_file()
      orb_js = (ROOT / "frontend" / "js" / "components" / "voice-orb.js").read_text(encoding="utf-8")
      assert "ds-vad-timer" in orb_js
      assert "data-mic-state" in orb_js
  ```

### tests/unit/test_vad_timer.py — NEW file (72 lines)
