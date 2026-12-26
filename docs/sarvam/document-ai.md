# Sarvam Document AI (Sarvam Vision) — Research Note
Date: 2026-12-26. Purpose: reference for DailySarvam's planned "receipt photo → expense row".
DailySarvam integration status: **NOT STARTED** (no Document AI code exists yet).
## 1. What it is
Document AI turns PDFs, scans and photos into text and structured data in 22 Indian languages
plus English (printed, scanned, handwritten). Five capabilities:
| Capability | What it does | Returns |
| --- | --- | --- |
| Parse | Whole document as text, headings, tables and reading order kept | Markdown, HTML or JSON |
| Extract | Only the fields named in a schema | JSON, CSV or XLSX, confidence + source per field |
| Split | Finds where each document starts/ends in one file, labels each by type | Page ranges per document, labelled by type |
| Classify | Type of a single file, for routing or upload checks | One type, with reasoning and a review flag |
| Translate | Document in another language, layout kept | Translated file (separate job flow) |
Parse, Extract, Classify and Split run on Sarvam Vision; Translate runs on Sarvam Translate.
Split is a pre-processing step, not page chunking.
## 2. Model ID
- `sarvam-vision-v1` — the **only accepted value** for Parse and Extract, and the default;
  any other value, including `sarvam-vision`, returns `400 MODEL_INVALID`.
- Split and Classify take no `model` value. Conflict noted: the "Sarvam Vision" model page still
  lists `sarvam-vision`; the Models page and API reference say `sarvam-vision-v1` only.
## 3. Endpoints
Base URL `https://api.sarvam.ai`; auth header `api-subscription-key`.
- `POST /doc-ai/v1/job/parse` — Parse job (returns `job_id`, status `pending`)
- `POST /doc-ai/v1/job/extract` — Extract job (multipart form data)
- `POST /doc-ai/v1/job/split`, `POST /doc-ai/v1/job/classify` — same job pattern
- `POST /doc-ai/v1/job/upload` — optional upload-ahead, returns upload IDs
- `GET /doc-ai/v1/job/{job_id}/status` — poll; terminal: `completed`, `partially_completed`, `failed`, `rejected`
- `GET /doc-ai/v1/job/{job_id}/results` — structured results (Extract: `result` + `annotations` with confidence and sources)
- `GET /doc-ai/v1/job/{job_id}/download-url` — ZIP of HTML/Markdown/JSON (Parse) or CSV/XLSX (Extract)
- `GET /doc-ai/v1/capabilities` — what the account can use
- Translate only: separate flow under `/translate/document/jobs` (create, upload, start, poll, export)
- Poll interval, backoff and webhook/callback support: **unverified** (not stated in pages read).
## 4. Inputs and outputs
- Inputs documented: PDF, JPEG, PNG, TIFF (app and API); ZIP of page images and `.docx` in the API (Parse/Extract only).
- Parse `output_format`: `html` (default), `md` or `json` — use `md`, not `markdown` (`400`). Limit 20 pages / 100 MiB.
- Extract `output_format`: `json` (default), `csv` or `xlsx`; needs exactly one of `schema` or `config_id`. Limit 500 pages / 100 MiB.
- Parse options: `language` (BCP-47, e.g. `en-IN`; default `indic`), `content_type` (`printed` default, `handwritten`, `mixed`).
- Extract `mode`: `basic` (default) or `advanced`; `classification` is not supported on Extract.
## 5. Pricing (₹ per page, excluding GST)
- Parse ₹0.50 per page (Business ₹0.375); Extract from ₹1.00 per page (`basic`), ₹2.50 (`advanced`).
- Split ₹0.75 per page; Classify ₹0.50 per page. Paid from credit balance; empty credits → `402`.
## 6. Where DailySarvam would use it
1. **Receipt / invoice photo → expense row.** Extract merchant, date, total, tax, line items → one
   expense row. JPEG/PNG in, JSON out, `basic` mode; a 1-page receipt costs ₹1.00.
2. **Quotation document → vendor quote.** Extract quotation number, vendor, validity date, line items;
   long or context-dependent quotes may justify `advanced` mode (₹2.50/page).
- Voice-first flow: spoken note → text, image → Extract, confirm before saving the row.
- Current status: **NOT STARTED**.
## 7. Sources
- https://docs.sarvam.ai/doc-ai/getting-started/overview | /doc-ai/getting-started/concepts
- https://docs.sarvam.ai/api/getting-started/models | /api/api-guides-tutorials/document-ai/overview
- https://docs.sarvam.ai/api/api-guides-tutorials/models/sarvam-vision
- https://docs.sarvam.ai/api-reference/doc-ai/job/parse | /api-reference/doc-ai/job/extract
- https://docs.sarvam.ai/doc-ai/parse/overview | /doc-ai/extract/overview | /doc-ai/extract/configuration
- https://docs.sarvam.ai/doc-ai/split/overview | /doc-ai/resources/pricing
