# DailySarvam i18n QA — Malayalam (ml.json) vs Gujarati reference (gu.json)
Date: 2026-12-26
## Keys checked
All 241 keys of gu.json, compared one by one with ml.json: key set, key order, empty values, `{pct}` / `{amt}` / `{email}` placeholders, brand tokens (`DailySarvam`, `Sarvam`, `₹`), Malayalam script (no Gujarati/Devanagari leakage, no stray characters), and wording/naturalness against the English + Gujarati meaning.
Checks that passed with no problem:
- Key set identical: 241 keys in gu.json, 241 in ml.json — 0 missing, 0 extra.
- Key order identical to gu.json.
- No empty, whitespace-only or non-string values.
- All placeholders match exactly: {pct}, {amt}, {email} (incl. signed_in_as, money_budget_used, money_over_budget).
- Brand/currency preserved: `DailySarvam` (landing_title, app_tagline area, more_about_text), `Sarvam` (more_about_text), `₹` in sv_budget_max, sv_budget_target.
- Script: every value is Malayalam (Devanagari/Gujarati leakage: none). The only non-Malayalam values are intentional: `DailySarvam`, `name@example.com`, and loan words the reference also keeps in Latin (`Supabase`, `WhatsApp`, `Python`, `JS (fallback)`, `AGPL-3.0`, `Add to Home screen`, `Plumber`, `receivable`, `payable`, `DO/SAVE/SHARE/LEARN`).
- ZWNJ in വർക്ക്‌സ്പേസ് is correct Malayalam orthography (chandrakkala + സ), not a defect.
- more_about_text language list 'ഗുജറാത്തി, ഹിന്ദി, English' matches the convention in every other locale file (en/hi/bn/ta/te/kn all list Gujarati, Hindi, English) — left unchanged.

## Issues found and fixed (6)
1. **home_overdue** — 'കാലഹരണപ്പെട്ടു' means 'expired' (goods/documents); for an overdue deadline 'സമയം കഴിഞ്ഞു' is correct and natural.
   - before: `കാലഹരണപ്പെട്ടു`
   - after: `സമയം കഴിഞ്ഞു`
2. **money_set_budget** — 'സജ്ജീകരിക്കുക' means to equip/prepare; a budget is 'നിശ്ചയിക്കുക' (set/fix).
   - before: `ബജറ്റ് സജ്ജീകരിക്കുക`
   - after: `ബജറ്റ് നിശ്ചയിക്കുക`
3. **ws_unassigned** — 'ആർക്കും അല്ല' is a literal, awkward fragment; 'ആർക്കും നൽകിയിട്ടില്ല' (not assigned to anyone) reads naturally as a dropdown label.
   - before: `ആർക്കും അല്ല`
   - after: `ആർക്കും നൽകിയിട്ടില്ല`
4. **ws_kind_personal** — 'വ്യക്തിഗതം' is a non-standard standalone form; the standard word for 'Personal' is 'വ്യക്തിപരം'.
   - before: `വ്യക്തിഗതം`
   - after: `വ്യക്തിപരം`
5. **org_per_member** — 'അംഗം അനുസരിച്ച്' is ungrammatical/unnatural; 'അംഗം തിരിച്ച്' is the idiomatic 'member-wise / by member'.
   - before: `അംഗം അനുസരിച്ച്`
   - after: `അംഗം തിരിച്ച്`
6. **learn_get_feedback** — 'വാങ്ങുക' means to buy/take goods; 'get feedback' is 'നേടുക' (mistranslation).
   - before: `ഫീഡ്ബാക്ക് വാങ്ങുക`
   - after: `ഫീഡ്ബാക്ക് നേടുക`

## Output
Corrected file written with the same key order as gu.json and 2-space indentation. No other key was modified.
