# Marathi (mr) UI dictionary — QA report

Source: `i18n/mr.json` (DailySarvam_DS), compared key-by-key against the Gujarati reference `i18n/gu.json`.
Output: `mr.json` (241 keys, same key order as gu.json, 2-space indent, UTF-8).

## Keys checked

241 / 241 keys (all keys present in gu.json).

## Automated checks (all passed)

- Key set identical to gu.json: 241 keys, no missing, no extra, same order.
- No empty or whitespace-only values; no leading/trailing spaces, double spaces, tabs or newlines.
- Placeholders match gu.json exactly: `{pct}`, `{amt}`, `{email}` (3 occurrences, all unchanged).
- Script: all values are Devanagari (U+0900–U+097F) or ASCII; no Gujarati codepoints leaked from the reference; no ZWJ/ZWNJ/BOM.
- Brand and currency preserved: `DailySarvam` in `landing_title`, `more_about_text`; `Sarvam` in `more_about_text`; `₹` count matches gu.json (2 — `sv_budget_max`, `sv_budget_target`).
- Identical-to-Gujarati values are only the intentional ones: `landing_title`, `email_placeholder`.
- Ellipsis (…), em dash (—) and emoji (🎤) usage consistent with the reference; no value is unreasonably longer than its Gujarati counterpart.

## Issues found and fixed (3)

| key | before | after | why |
|---|---|---|---|
| `q_min_experience` | व्हेंडरचा किमान अनुभव किती वर्षे असावा? | वेंडरचा किमान अनुभव किती वर्षे असावा? | Spelling inconsistent with every other vendor string (`वेंडर शोधा`, `वेंडर यादी`, `सर्व वेंडर`); Marathi transliteration of "vendor" is वेंडर, not व्हेंडर. |
| `q_locality` | तुमचा भाग कोणता आहे? | तुमचा परिसर कोणता आहे? | Inconsistent with the matching label `sv_locality` = परिसर (Gujarati uses વિસ્તાર in both). |
| `f_save_d` | दैनंदिन खर्च, बजेट, घ्यायची-द्यायची पेमेंट्स. | दैनंदिन खर्च, बजेट, घ्यायची-द्यायची पेमेंट. | English plural "-s" suffixed to a Devanagari loanword; Gujarati keeps it singular (પેમેન્ટ). |

## Reviewed and left as is (deliberate)

- `f_share_t` = "वाटा (SHARE)" — valid Marathi imperative of वाटणे, parallel to "शिका (LEARN)".
- Loanwords that mirror the reference's own transliterations: ट्रॅव्हल, व्हिजिट फी, इनव्हॉइस, स्कोअर, बिझनेस, वर्कस्पेस, अॅप, डिव्हाइस.
- Mixed-script strings present in the reference too: "voice roleplay", "Plumber", "Add to Home screen", "Python / JS (fallback)", "WhatsApp".
- Formal-but-correct variants ("अद्याप", "मुदत उलटली", "संपादित करा") — grammatical and standard; not changed to avoid stylistic churn.

## Result

3 issues fixed. Corrected dictionary written to `i18n_qa/mr.json`; re-validated after the edit (key order, placeholders, non-empty values, ₹/brand intact).
