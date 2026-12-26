# GST invoice fields for Indian service quotes

*General information only — not tax or legal advice. Rules and rates change; confirm
with a qualified CA or the GST portal before relying on them.*

## What a small service provider's quote/invoice usually shows

- **GSTIN** — the supplier's registration number, if registered.
- **Invoice number and date** — a unique, sequential number and the date of issue.
- **Place of supply** — the state the service is delivered to; it decides whether
  IGST or CGST+SGST applies.
- **SAC code** — the Services Accounting Code for the service being billed.
- **Taxable value** — the amount before tax (fees, labour, materials, travel).
- **CGST + SGST** — intra-state supply, tax split equally between centre and state.
- **IGST** — inter-state supply, charged as a single tax.
- **HSN/SAC** — the goods/services classification code shown on each line.
- **Total** — taxable value plus tax, and often whether the quote is fixed or an estimate.

## What DailySarvam's `vendor_quotes` already has

Present: `visit_fee_inr`, `labour_inr`, `materials_inr`, `travel_inr`, `tax_inr`,
`total_inr`, plus `is_fixed`, `availability`, `warranty` and free-text `notes`.
The money side is covered: taxable components, a tax figure, and a total.

Missing: supplier GSTIN, invoice number, invoice date, place of supply, SAC/HSN code,
and any separate CGST/SGST/IGST split (only one lump `tax_inr` exists).

## Optional meta fields to add later (additive, non-breaking)

- `gstin` — supplier's GSTIN, nullable; blank means unregistered/unknown.
- `sac` — SAC code for the service, nullable.
- `invoice_no` — invoice number, nullable; unique per vendor where used.
- (Optional, same style) `invoice_date`, `place_of_supply`, `tax_rate_pct`.

Keep them optional so existing rows stay valid and no migration is forced.
## Scope note

DailySarvam is **not** an accounting or tax product. It stores what a vendor quoted
and drafts payment follow-ups; it does not compute GST liability, validate GSTINs,
generate compliant tax invoices, or file any return.
