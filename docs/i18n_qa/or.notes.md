# DailySarvam Odia (or.json) QA notes

Reference: `i18n/gu.json` (Gujarati) — source: DailySarvam_DS repo, raw.githubusercontent.com
Checked file: `i18n/or.json` — same source

## Keys checked
- 241 keys in both files (gu.json = 241, or.json = 241).
- Key sets identical: 0 keys missing in or.json, 0 extra keys.
- Key order identical to gu.json (preserved in the corrected output).
- No duplicate keys in either file.

## Structural checks (all pass)
- No empty or whitespace-only values.
- Placeholders identical key-by-key: `{pct}` (money_budget_used), `{amt}` (money_over_budget), `{email}` (signed_in_as) — all unchanged.
- `₹` present in exactly the same keys as gu.json (sv_budget_max, sv_budget_target).
- Brand / product names kept as-is: DailySarvam, Sarvam, Supabase, WhatsApp, Plumber, Python, JS, English, AGPL-3.0, "Add to Home screen", emoji 🎤 — all match the Gujarati reference.
- Script check: values are Odia (U+0B00–U+0B7F); the only non-Odia characters are shared punctuation (।, —), emoji, the placeholders, and the intended Latin brand/product tokens listed above. No Devanagari/Gujarati/Bengali text leaked in.

## Issues found and fixed (6)

1. `sv_service_ac` — Latin "AC" instead of Odia script (gu uses "એસી")
   - before: `AC`
   - after: `ଏସି`

2. `sv_service_tv` — Latin "TV" instead of Odia script (gu uses "ટીવી")
   - before: `TV / କେବୁଲ୍`
   - after: `ଟିଭି / କେବୁଲ୍`

3. `sv_gate_fail` — locative "ବାହାରେ" ("outside") used as a bare label; gu is "બહાર" ("out / failed gate")
   - before: `ବାହାରେ`
   - after: `ବାହାର`

4. `rem_due` — "ସ୍ମୃତି" means "memory"; gu "યાદ" here is a reminder label
   - before: `ସ୍ମୃତି`
   - after: `ମନେ ପକାଇବା`

5. `money_payment_paid` — "ଦିଆଗଲା" ("was given", past event) does not work as a payment-status label; gu "ચૂકવાયું" is a completed-state label
   - before: `ଦିଆଗଲା`
   - after: `ଦିଆଯାଇଛି`

6. `mic_error` — subject/verb agreement: "ସ୍ୱର ବୁଝିପାରିଲା ନାହିଁ" reads as "the voice couldn't understand"; the impersonal form is correct
   - before: `ସ୍ୱର ବୁଝିପାରିଲା ନାହିଁ — ତଳେ ଲେଖନ୍ତୁ।`
   - after: `ସ୍ୱର ବୁଝିହେଲା ନାହିଁ — ତଳେ ଲେଖନ୍ତୁ।`

## Reviewed and deliberately left unchanged
- Wording is otherwise natural, short, and consistent in register (ସେଭ୍/ବାତିଲ୍/ଡିଲିଟ୍ loans used the same way gu uses them).
- `sv_radius` = `ବ୍ୟାସାର୍ଦ୍ଧ (କିମି)` is the correct Odia word for radius; kept.
- Loanwords already matching the gu approach (ଡେମୋ ମୋଡ୍, ୱାର୍କସ୍ପେସ୍, ପେମେଣ୍ଟ, ଫିଡବ୍ୟାକ୍, ପ୍ଲମ୍ବିଂ, ବୁକିଂ) kept.
- `more_about_text` language list kept as in gu (ଗୁଜରାଟି, ହିନ୍ଦୀ, English) — no language added or removed beyond the reference.
- Danda `।` and em-dash punctuation kept where the Odia text already used them.

## Output
- `/scratch/output/i18n_qa/or.json` — full corrected dictionary, all 241 keys in gu.json order, 2-space indent, UTF-8 (Odia script not escaped).
- Diff against the original or.json: exactly the 6 keys above.
