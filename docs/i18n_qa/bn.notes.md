# Bengali (bn) UI dictionary — QA notes

Scope: `i18n/bn.json` compared key by key against the Gujarati reference `i18n/gu.json`
(source: DailySarvam_DS repo, main branch, fetched 26/12/2026).

## Keys checked

- 241 keys in gu.json, 241 keys in bn.json.
- Key sets identical: 0 missing, 0 extra, 0 duplicates, key order in the output file follows gu.json.
- No empty or whitespace-only values.
- Placeholders match per key: `{pct}`, `{amt}`, `{email}` present wherever gu.json has them, unchanged.
- Brand and literal terms kept: `DailySarvam`, `Sarvam`, `₹` (in `sv_budget_max`, `sv_budget_target`),
  plus the intentionally untranslated tokens `Supabase`, `WhatsApp`, `AGPL-3.0`, `English`, `Python`, `JS (fallback)`, `voice roleplay`.
- Script check: all values are Bengali script (U+0980–U+09FF) with Latin tokens where required; no Gujarati characters leaked in, no stray Devanagari (only the Bengali sentence terminator `।` U+0964, which is correct).

Structural QA passed; the issues below are wording/consistency problems.

## Issues found (10)

| # | key | before | after | why |
|---|-----|--------|-------|-----|
| 1 | `amount` | টাকা | পরিমাণ | gu `રકમ` = amount. `টাকা` means "money" and duplicates `money_title`/`nav_money`; the field label should say "amount". |
| 2 | `money_due` | সময়সীমা | মেয়াদ | "time limit" vs. the gu `મુદત` = payment due date; `মেয়াদ` is the correct Bengali term for a due date. |
| 3 | `rem_due` | স্মৃতি | রিমাইন্ডার | `স্মৃতি` = memory (and clashes with `memory_title`); this key is a reminder label (gu `યાદ`). |
| 4 | `rem_snooze` | পরে (৩০ মিনিট) | পরে (30 মিনিট) | Bengali digits break consistency — every other number in the file (`5 মিনিটের`, `10টায়`, `{pct}%`) and in gu.json uses ASCII digits. |
| 5 | `rem_snoozed` | ৩০ মিনিট পর মনে করিয়ে দেবে | 30 মিনিট পর মনে করিয়ে দেবে | same digit inconsistency as above. |
| 6 | `sv_availability` | প্রাপ্যতা | উপলব্ধতা | `প্রাপ্যতা` = entitlement/eligibility; "availability" (gu `ઉપલબ્ધતા`) is `উপলব্ধতা`. |
| 7 | `sv_budget_target` | লক্ষ্য টাকা (₹) | লক্ষ্য পরিমাণ (₹) | `লক্ষ্য টাকা` is awkward; aligns with the corrected `amount` wording and gu `લક્ષ્ય રકમ`. |
| 8 | `sv_demo_note` | ডেমো: আসল ফোন যায় না — কল সিমুলেট হয়। | ডেমো: আসল ফোন করা হয় না — কল সিমুলেট হয়। | `আসল ফোন যায় না` is unidiomatic ("a real phone doesn't go"); gu means "no real call is placed". |
| 9 | `ws_create` | নতুন ওয়ার্কস্পেস বানান | নতুন ওয়ার্কস্পেস তৈরি করুন | `বানান` reads as "spelling" and is colloquial; `তৈরি করুন` is the natural, consistent UI verb. |
| 10 | `money_followup` | মনে করানোর বার্তা বানান | মনে করিয়ে দেওয়ার বার্তা তৈরি করুন | `মনে করানোর` + `বানান` is awkward; standard Bengali is `মনে করিয়ে দেওয়ার` and the verb should be `তৈরি করুন`. |

## Left as-is (checked, judged acceptable)

- `yes` হ্যাঁ, `no` না, `none` কিছুই না, `cat_other`/`sv_service_other` অন্য — short and correct.
- `offline` keeps gu's clause structure ("…পড়া যাবে, নতুন কিছু সেভ হবে আবার অনলাইন হলে।") — slightly run-on but faithful and understandable.
- `more_about_text` lists "গুজরাটি, হিন্দি, English" as gu does; left unchanged.
- `email_placeholder` `name@example.com` and `landing_title` `DailySarvam` are intentionally identical to gu.

## Output

- Corrected file: `bn.json` — 241 keys, same key order as gu.json, 2-space indent, UTF-8.
