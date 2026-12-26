# Build spec — Export / Backup / Delete my data
## 1. What to export
JSON of the current workspace's rows, keyed by table: `commitments, service_requests, vendors, call_attempts, vendor_quotes, bookings, memory_items, reminders, learning_sessions` (`learning_sessions` is user-scoped, no `workspace_id` — include the user's own rows).
Envelope: `{ schema: "ds.export.v1", exported_at: <ISO>, workspace: {id, kind, name}, data: {<table>: [rows]} }`. A missing table exports as `[]`, never omitted. Rows go out as returned by `db.*` — no transformation, no field stripping.
## 2. Export function — new file `js/export.js` (pure, testable)
- `buildExport(data, meta) -> string`: input `{data: {table: rows}, workspace, exported_at}`, returns pretty JSON (2-space indent), deterministic key order (schema, exported_at, workspace, data in the order above). No DOM, fetch or storage.
- `expensesToCsv(commitments) -> string`: keeps `kind === 'expense'`; columns `date,title,amount,category,counterparty,status`; RFC-4180 quoting, `\n` endings, UTF-8 BOM, `amount` as a plain number; no expenses → header only.
- `collectExport()`: the only I/O layer — reads the 9 tables through the `db` facade for `state.workspace.id`, calls `buildExport`.
- `downloadText(filename, text, mime)`: Blob + `URL.createObjectURL`, clicks an `<a download>`, revokes the URL. Names `dailysarvam-export-YYYY-MM-DD.json`, `dailysarvam-expenses-YYYY-MM-DD.csv`.
## 3. Demo mode (localStorage)
`db` already falls back to the local adapter when Supabase is unconfigured (data in `ds_local_v1`, seed object in `js/supabase.js`); export reads through the same facade, so demo mode needs no extra code.
Delete-all in demo mode: clear only the exportable arrays in `ds_local_v1` but keep the default `ws-local-personal` workspace and its member row so the app still boots; also remove `ds_queue_v1`. Never touch `ds_lang` or `ds_ws`.
## 4. more.html UI (new section in `renderMore()`, `js/workspace.js`)
`<section class="card section">`, heading `t('data_title')`:
1. `#data-export-json` — `t('data_export_json')` → `collectExport()` → `downloadText` → toast `t('data_export_done')`.
2. `#data-export-csv` — `t('data_export_csv')` → `expensesToCsv(await db.listCommitments(ws.id))` → download; disabled when there are no expenses.
3. `p.muted` privacy note `t('data_privacy_note')`.
4. Danger zone: `#data-delete-all` (`btn-danger`) opens a `<dialog>` with `t('data_delete_warn')`, input `#data-delete-word` (placeholder `t('data_delete_placeholder')`), confirm `#data-delete-confirm` disabled until the input equals `DELETE` exactly, and a cancel button. Confirm → delete-all (§5) → `location.href = 'index.html'`.
## 5. Delete-all flow
1. Typed confirmation `DELETE`, exact and case-sensitive; the word stays `DELETE` in every language.
2. Server mode: delete in FK-safe order — `bookings, vendor_quotes, call_attempts, service_requests, vendors, reminders, memory_items, learning_sessions, commitments` — each `.eq('workspace_id', ws.id)` (user id for `learning_sessions`). RLS stays the real guard.
3. Partial failure: stop, toast `t('error_generic')`, re-enable the button; never report success.
4. Success: toast `t('data_delete_done')`, redirect to `index.html`.
## 6. Privacy rules (non-negotiable)
- No server upload, analytics or third-party endpoint — the export is built and saved entirely in the browser. `js/export.js` contains no `fetch`/`XMLHttpRequest`.
- The file stays on the device as a browser download; the app never re-stores it, logs its contents, or writes it to `localStorage`.
- Delete-all is client-initiated and irreversible: warn first, require the typed word.
## 7. i18n keys (all 11 files in `i18n/`; `tests/i18n.test.js` requires identical key sets and non-empty strings)
| key | gu |
|---|---|
| `data_title` | તમારો ડેટા |
| `data_export_json` | મારો ડેટા ડાઉનલોડ કરો (JSON) |
| `data_export_csv` | ખર્ચની CSV ડાઉનલોડ કરો |
| `data_export_done` | ફાઇલ તમારા ડિવાઇસ પર સેવ થઈ |
| `data_privacy_note` | તમારો ડેટા ફક્ત આ ડિવાઇસ પર જ રહે છે — કોઈ સર્વર પર અપલોડ થતો નથી. |
| `data_delete_all` | બધો ડેટા કાઢી નાખો |
| `data_delete_warn` | આ પાછું ફેરવી શકાશે નહીં. પુષ્ટિ માટે DELETE લખો. |
| `data_delete_placeholder` | DELETE લખો |
| `data_delete_confirm` | હા, બધું કાઢી નાખો |
| `data_delete_done` | બધો ડેટા કાઢી નાખ્યો |
## 8. Tests — `tests/export.test.js` (node:test, style of `tests/expenses.test.js`)
1. `buildExport` returns valid JSON with the exact top-level key order and all 9 table keys; a missing table comes back as `[]`.
2. Determinism and purity: same input → byte-identical output, `JSON.parse` round-trips deep-equal, input object not mutated.
3. `expensesToCsv` keeps only `kind === 'expense'`, emits the exact header, quotes a title containing `"` and `,` correctly, returns header-only for no expenses.
4. Gujarati title and a null amount produce no `NaN`/`null` literals in the CSV.
5. Every `data_*` key exists in `i18n/gu.json` and all 11 language files; `js/export.js` has no `fetch(`, `XMLHttpRequest` or `localStorage`.
## 9. Acceptance criteria
- Demo mode (no Supabase config): all three buttons work offline; the downloaded JSON parses back to the same rows.
- The CSV opens in a spreadsheet with Gujarati titles intact and ₹ amounts as numbers in `amount`.
- Delete confirm stays disabled until `DELETE` is typed exactly; cancel leaves data untouched; confirming removes all workspace rows and lands on index.html.
- Exporting makes no network request (DevTools Network tab plus the static test).
- `npm test` and `npm run check` pass; all 11 i18n files carry the new keys.
