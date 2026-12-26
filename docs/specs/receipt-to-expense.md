# Build spec — receipt photo → expense row

**Status: NOT STARTED.** Scope: money.html gets a "રસીદનો ફોટો" button that reads one receipt photo and saves one `commitments` row (`kind: 'expense'`). No new backend tables, no new env vars. Model: Sarvam Vision (`sarvam-vision-v1`), ~₹0.50–₹1 per page.

## 1. User flow
1. **Photo picker** — money page "રસીદનો ફોટો" button opens `<input type="file" accept="image/jpeg,image/png" capture="environment">`. Reject >2 MB or non JPEG/PNG client-side before reading.
2. **Upload** — FileReader → base64 (strip `data:` prefix) → `POST /api/sarvam-proxy` with `{ action: 'doc_extract', image_base64, mime, lang }`. Show a spinner + "વાંચી રહ્યું છે…".
3. **Proxy** runs `doc_extract` (below) and returns `{ amount, date, vendor, category }` (any field may be `null`).
4. **Confirmation sheet** — editable bottom sheet prefilled from the result: amount (number input), date (`type="date"`), vendor → title, category `<select>` from `CATEGORIES`. Empty fields stay empty; the user fills them. Sheet is the only place a row is created — nothing is saved before the user taps Save.
5. **Save** — `toInsert({ kind: 'expense', title: vendor, amount, category, due_at: date }, { source: 'receipt' })` → insert into `commitments` under the current `workspace_id` (RLS as today), `status: 'confirmed'`, `meta: { via: 'doc_extract' }`. Refresh money list.
6. **Cancel / error** — sheet closes, nothing written.

## 2. Proxy changes (`api/sarvam-proxy.js`)
- Add `'doc_extract'` to `ALLOWED_ACTIONS`; add `export const MAX_IMAGE_B64 = 2 * 1024 * 1024;` (2 MB base64 ≈ 1.5 MB image). `MAX_BODY_CHARS` stays 3 MB, so an over-limit image is rejected with `413 IMAGE_TOO_LARGE` before any Sarvam call.
- Body: `{ action: 'doc_extract', image_base64, mime, lang }`. Validate `mime` against `/^image\/(jpeg|png)$/i` (else `400 IMAGE_REQUIRED` / `400 BAD_MIME`). Decode with `Buffer.from(image_base64, 'base64')`, rebuild as `FormData` (`file` + `model: 'sarvam-vision-v1'`), never log the bytes.
- **Sarvam call**: `sarvamFetch('/doc-ai/v1/job/extract', ...)` — create the job, then poll the returned job id on the job-status endpoint. This path and its exact request/response field names are **not stated** in any source I have; confirm them against Sarvam's Document AI docs before coding and keep the request shape in one `buildDocExtractRequest()` helper.
- **Polling**: max 6 attempts, 1.5 s apart (~9 s), stop early on `completed`/`failed`; on timeout return `504 EXTRACT_TIMEOUT` so the client falls back to manual entry. Total must stay under Vercel's function limit — check the plan's `maxDuration` and raise it for this route if needed.
- **Error handling**: reuse `maskError(status)` and the existing masked-error path; new client-visible codes `IMAGE_TOO_LARGE`, `BAD_MIME`, `EXTRACT_TIMEOUT`, `EXTRACT_FAILED`. Never echo the upstream body or the image.
- **Quota cost**: one `doc_extract` call = **1 quota unit** (counted after success, as today). Add `export const DOC_EXTRACT_PER_DAY = 5;` and check `api_usage` with a second counter (or a `doc_calls` column) so a user cannot burn the 50/day text quota on ₹1 pages. Over the page limit → `429 DOC_LIMIT_EXCEEDED` with `limit: 5`. This is the cost guard.
- `parseDocExtractJson(content)` — proxy-side pure parser: coerce `amount` to a positive number (₹/comma stripped), `date` to `YYYY-MM-DD`, `vendor` to ≤120 chars, `category` to one of `CATEGORIES` else `'other'`; drop junk, return `null`s for missing fields.

## 3. Local fallback (no key / proxy not configured)
`proxyReady()` false, `SERVER_NOT_CONFIGURED`, or any error → skip the upload entirely and open the **same confirmation sheet empty** with the hint "ફોટો વાંચી શકાયું નહીં — જાતે ભરો." Manual entry path is identical to the existing add-expense flow; no image ever leaves the device in fallback mode.

## 4. New pure functions + tests
- `js/receipt.js`: `fileToBase64Meta(file)` → `{ ok, reason }` size/type gate; `mapReceiptToExpense(extracted, lang)` → `{ title, amount, category, due_at }` with null-safe defaults; `receiptToInsert(extracted, ctx)` wrapping `toInsert`; `formatAmountInput(v)`.
- `tests/receipt.test.js` (node:test, same style as `tests/expenses.test.js`): size/type rejection; `mapReceiptToExpense` with full, partial and empty payloads; category outside `CATEGORIES` → `'other'`; amount `"₹1,250.50"` → `1250.5`; date passthrough and invalid-date → today; `receiptToInsert` produces `kind: 'expense'`, `status: 'confirmed'`, `source: 'receipt'`.
- `tests/quota.test.js` additions: `DOC_EXTRACT_PER_DAY` blocks the 6th page, text quota unaffected; `parseDocExtractJson` coercion cases.

## 5. i18n keys (gu values; add the same keys to all 11 locale files, en in brackets)
- `receipt_button`: "રસીદનો ફોટો" [Receipt photo]
- `receipt_scanning`: "રસીદ વાંચી રહ્યું છે…" [Reading receipt…]
- `receipt_confirm_title`: "રસીદની વિગત ખાતરી કરો" [Confirm receipt details]
- `receipt_amount`: "રકમ (₹)" [Amount (₹)]
- `receipt_date`: "તારીખ" [Date]
- `receipt_vendor`: "દુકાનનું નામ" [Vendor]
- `receipt_category`: "શ્રેણી" [Category]
- `receipt_save`: "ખર્ચ સાચવો" [Save expense]
- `receipt_cancel`: "રદ કરો" [Cancel]
- `receipt_fallback`: "ફોટો વાંચી શકાયું નહીં — જાતે ભરો." [Couldn't read the photo — fill it in manually.]
- `receipt_limit`: "આજની રસીદ મર્યાદા પૂરી થઈ." [Today's receipt limit is used up.]
- `receipt_too_large`: "ફોટો 2 MB થી નાનો હોવો જોઈએ." [Photo must be under 2 MB.]

## 6. Privacy
Receipts are **never** written to Supabase Storage, a public bucket, or any log. The base64 image exists only in the request body → proxy memory → discarded; no temp file on disk, no `console.log` of the payload, `Cache-Control: no-store` (already set). Only the four confirmed fields are persisted, as a normal `commitments` row. Existing RLS on `commitments` is the only access control.

## 7. Cost guard summary
Hard caps: 2 MB image, 5 pages/user/IST day, 1 quota unit each, 6-poll ceiling, manual fallback on any failure. Log one line per request: action, status, user id hash — never image or text.
