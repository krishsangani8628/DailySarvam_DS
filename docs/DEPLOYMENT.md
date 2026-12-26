# Deploying DailySarvam

No build step, no bundler, no dependencies. The app is static HTML + ES modules, with one
serverless function (`api/sarvam-proxy.js`) for Sarvam calls and Supabase for auth + data.

---

## 1. Run it locally (demo mode, no backend)

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
python3 -m http.server 8123
# open http://localhost:8123/index.html
```

With `js/config.js` still holding the placeholders, the app runs in **demo mode**: data lives in
`localStorage` on that device, Sarvam calls are skipped, and the issue understanding falls back to
the local rules. A banner says so.

To see the product with data:

```
http://localhost:8123/dashboard.html?demo=1
```

That writes four sample issues (a changed quotation, a missed plumber, a society water complaint,
a part-paid invoice, plus one confirmed resolution) into this device's store. Nothing leaves the
browser.

## 2. Supabase

1. Create a project.
2. SQL Editor → run the migrations **in order**:
   `0001_init.sql`, `0002_service_engine.sql`, `0003_memory.sql`, `0004_reminders.sql`,
   `0005_quota_guard.sql`, `0006_engine_tenant_guard.sql`, `0007_reminder_guards.sql`,
   `0008_issue_engine.sql`.
   Each file is additive and carries its own rollback notes in the header.
3. Project Settings → API → copy **Project URL** and **anon key** into `js/config.js`:

```js
export const CONFIG = {
  SUPABASE_URL: 'https://<project>.supabase.co',
  SUPABASE_ANON_KEY: '<anon key>',
  API_BASE: '',
  QUOTA_PER_DAY: 50,
  DEFAULT_LANG: 'gu'
};
```

4. Authentication → Providers → Email: keep Email OTP on. Set the Site URL to the deployed domain.

Never put the `service_role` key or the Sarvam key in `js/config.js`.

### What 0008 adds

| Table | Purpose |
|---|---|
| `issues` | the issue record (lifecycle status, next action, follow-up, costs, closure confirmation) |
| `issue_events` | append-only history (immutable trigger, no update/delete policy) |
| `issue_commitments` | who promised what, by when, on what evidence |
| `issue_costs` | quote / revised_quote / approved / invoice / payment / refund |
| `issue_parties` | the people and organisations involved |
| `issue_documents` | documents, extracted fields, user confirmation |

All six have RLS enabled with `is_member(workspace_id)` policies.

## 3. Vercel

1. Import the repository. Framework preset: **Other**. Build command: empty. Output directory: `.`.
2. Environment variables (server-side only):

| Name | Used by |
|---|---|
| `SARVAM_API_KEY` | `api/sarvam-proxy.js` |
| `SUPABASE_URL` | `api/sarvam-proxy.js` (user verification + quota RPC) |
| `SUPABASE_ANON_KEY` | `api/sarvam-proxy.js` |

3. Deploy. `vercel.json` already routes the static files and the function.

`.env.example` lists the names only — never commit values.

## 4. Any other host

The static files work on any host. The proxy is a plain Node 20 serverless handler
(`export default async function handler(req, res)`), so it runs unchanged on Netlify Functions,
Cloudflare Workers (with an adapter) or your own Node server.

## 5. Checks

```bash
npm run check   # node --check on every .js file
npm test        # 415 tests (node --test tests/)
```

Browser-level check of the voice-first issue flow (needs a local server and `puppeteer-core`):

```bash
npm install puppeteer-core --no-save
python3 -m http.server 8123 &
node tools/browser-check.mjs
```

It types a Gujarati problem on `report.html`, checks the confirmation sheet (category `appliance`,
₹1,500 and ₹2,500 as two amounts, one promise), saves, checks the ₹1,000 quotation difference on
the issue page, proposes a resolution, confirms the closure, and verifies the issue appears under
"recently resolved" and in `records.html`.

## 6. Screenshots

`docs/assets/screenshots/` — captured from the running app in demo mode with `?demo=1`:

| File | Screen |
|---|---|
| `dashboard.png` | Home — needs attention today, waiting for someone, recently resolved |
| `report.png` | Report a problem — the voice-first entry screen |
| `report-confirm.png` | The confirmation sheet after speaking a Gujarati AC problem |
| `issues.png` | My issues — attention, waiting, follow-ups due, open, resolved |
| `issue.png` | One issue — next step, promises, costs, documents, history |
| `issue-closed.png` | The same issue after the user confirmed the closure |
| `records.png` | My records — documents and confirmed outcomes |

## 7. Things that are deliberately not configured

- No message is ever sent (WhatsApp / SMS / email) — see `docs/ISSUE_ENGINE.md` §9.
- No vendor directory is seeded with invented providers; the service flow keeps its `is_test`
  marking and its address-release gate.
- No file storage bucket is used: a document's fields are stored, the file stays on the device.
