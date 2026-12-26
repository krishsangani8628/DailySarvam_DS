# Punjabi (pa) i18n QA — DailySarvam

Reference: `i18n/gu.json` (241 keys). Reviewed file: `i18n/pa.json` (241 keys).

## Checks run
- Keys: identical set and identical order to gu.json — 241/241 keys checked, 0 missing, 0 extra.
- Empty / whitespace-only values: none.
- Placeholders `{pct}`, `{amt}`, `{email}`: identical in every key (checked programmatically).
- Script: all values are Gurmukhi (plus Latin for DailySarvam / Sarvam / Supabase / Python / JS / Plumber / WhatsApp / English strings, and ₹). No Devanagari letters or Gujarati characters leaked; the only U+09xx characters are the danda `।`, which is correct in Gurmukhi. Unicode NFC check: no broken vowel signs found.
- Brand / currency: `DailySarvam` (landing_title, more_about_text), `Sarvam` (more_about_text) and `₹` (sv_budget_max, sv_budget_target) all preserved.
- Wording: every value compared against the Gujarati source for meaning and length; 7 issues fixed (below).

## Issues found and fixed (7)
| Key | Before | After | Why |
| --- | --- | --- | --- |
| app_tagline | ਤੁਹਾਡੀ ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ ਦੀ ਯਾਦਸ਼ਕਤੀ — ਬੋਲੋ, ਸੰਗਠਿਤ ਕਰੋ, ਪੂਰਾ ਕਰੋ। | ਤੁਹਾਡੀ ਰੋਜ਼ਮਰ੍ਹਾ ਜ਼ਿੰਦਗੀ ਦੀ ਯਾਦਸ਼ਕਤੀ — ਬੋਲੋ, ਤਰਤੀਬ ਦਿਓ, ਪੂਰਾ ਕਰੋ। | "ਰੋਜ਼ਾਨਾ ਜ਼ਿੰਦਗੀ" is ungrammatical as a compound; "ਰੋਜ਼ਮਰ੍ਹਾ" is the natural Punjabi for "everyday". "ਸੰਗਠਿਤ ਕਰੋ" (organise) is formal/Hindi-leaning; "ਤਰਤੀਬ ਦਿਓ" matches ગોઠવો and is shorter. |
| memory_empty | ਅਜੇ ਤੱਕ ਕੋਈ ਯਾਦ ਨਹੀਂ ਹੈ — ਬੋਲੋ ਜਾਂ ਲਿਖੋ ਅਤੇ ਇਹ ਯਾਦ ਰਹੇਗੀ। | ਅਜੇ ਤੱਕ ਕੋਈ ਮੈਮਰੀ ਨਹੀਂ — ਬੋਲੋ ਜਾਂ ਲਿਖੋ, ਇਹ ਯਾਦ ਰਹੇਗੀ। | Source says "કોઈ મેમરી નથી" (no memories saved yet). "ਕੋਈ ਯਾਦ ਨਹੀਂ" reads as "nothing remembered"; the app's own term (see `memory_title`) is "ਮੈਮਰੀ". Also tightened the sentence join. |
| processing | ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ… | ਪ੍ਰਕਿਰਿਆ ਚੱਲ ਰਹੀ ਹੈ… | "ਕਾਰਵਾਈ" = action; the source પ્રક્રિયા = processing. "ਪ੍ਰਕਿਰਿਆ" is the correct term. |
| mic_processing | ਕਾਰਵਾਈ ਚੱਲ ਰਹੀ ਹੈ… | ਪ੍ਰਕਿਰਿਆ ਚੱਲ ਰਹੀ ਹੈ… | Same key pair as `processing`; kept consistent. |
| home_empty_example | ਹੇਠਾਂ 🎤 ਦਬਾ ਕੇ ਬੋਲੋ — ਐਪ ਆਪਣੇ ਆਪ ਸੰਗਠਿਤ ਕਰ ਦੇਵੇਗੀ। | ਹੇਠਾਂ 🎤 ਦਬਾ ਕੇ ਬੋਲੋ — ਐਪ ਆਪਣੇ ਆਪ ਤਰਤੀਬ ਦੇ ਦੇਵੇਗੀ। | Matches ગોઠવી દેશે (will arrange) with natural Punjabi instead of formal "ਸੰਗਠਿਤ". |
| confirm_add_row | ਇੱਕ ਲਾਈਨ ਸ਼ਾਮਲ ਕਰੋ | ਇੱਕ ਕਤਾਰ ਸ਼ਾਮਲ ਕਰੋ | "ਲਾਈਨ" is an English loan for a table row; "ਕਤਾਰ" is the Punjabi word and reads better on a button. |
| money_budget_used | {pct}% ਵਰਤਿਆ | {pct}% ਵਰਤਿਆ ਗਿਆ | Passive needed for "X% used" (source વપરાયું); "ਵਰਤਿਆ" alone reads as an active participle. Placeholder `{pct}` unchanged. |

## Not changed (reviewed, judged fine)
- `add` / `nav_mic` / `ws_add_task` etc. use "ਸ਼ਾਮਲ ਕਰੋ" for add — correct Punjabi, left for consistency across the file.
- `cat_food` "ਭੋਜਨ", `cat_groceries` "ਰਾਸ਼ਨ", `sv_radius` "ਦੂਰੀ (ਕਿਮੀ)", `sv_budget_target` "ਟਾਰਗੇਟ ਰਕਮ (₹)" — acceptable short UI labels, no error.
- `more_about_text` lists "ਭਾਸ਼ਾ: ਗੁਜਰਾਤੀ, ਹਿੰਦੀ, English" — identical to the Gujarati reference, so left as is (Punjabi is not listed there in either file).

## Output
- `pa.json` — 241 keys, same key order as gu.json, 2-space indent, UTF-8, trailing newline.
- No other files or repositories touched.
