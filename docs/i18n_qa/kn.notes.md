# Kannada (kn) UI dictionary — QA notes

Reference: `i18n/gu.json` (Gujarati, 241 keys)
Checked file: `i18n/kn.json` (241 keys)
Output: `i18n_qa/kn.json` — same key order as gu.json, 2-space indent

## Keys checked
241 keys — every key in gu.json compared against kn.json. Checks run:

- key set identical, key order identical to gu.json (241 = 241, no missing/extra keys)
- no empty or whitespace-only values
- placeholders identical per key: `{pct}` (money_budget_used), `{amt}` (money_over_budget), `{email}` (signed_in_as)
- Kannada script (U+0C80–U+0CFF) present in every translated value; no Gujarati script leaked in
- brand / technical tokens kept as-is: DailySarvam, Sarvam, Supabase, WhatsApp, Python, JS, DO/SAVE/SHARE/LEARN, `₹` in sv_budget_max and sv_budget_target, `Add to Home screen`, name@example.com
- wording reviewed for natural, short UI labels and consistent terminology (vendor = ವೆಂಡರ್, workspace = ಕಾರ್ಯಕ್ಷೇತ್ರ, money in/out)

Structural result: no missing keys, no empty values, no placeholder mismatches, no script problems, brand and ₹ intact.

## Issues found and fixed (8)

| # | Key | Before | After | Why |
|---|-----|--------|-------|-----|
| 1 | `memory_title` | ಮೆಮೊರಿ (ಮೆಮೊರಿ) | ನೆನಪು (ಮೆಮೊರಿ) | duplicated word "ಮೆಮೊರಿ (ಮೆಮೊರಿ)"; gu is "યાદશક્તિ (મેમરી)" |
| 2 | `money_receivable` | ಸ್ವೀಕಾರ (receivable) | ಪಡೆಯಬೇಕಾದದ್ದು (receivable) | "ಸ್ವೀಕಾರ" = receipt/acceptance; gu "લેવાના" = money to be received |
| 3 | `money_payable` | ಪಾವತಿ (payable) | ಕೊಡಬೇಕಾದದ್ದು (payable) | "ಪಾವತಿ" = payment; gu "આપવાના" = money to be paid |
| 4 | `f_save_d` | ದಿನನಿತ್ಯದ ಖರ್ಚು, ಬಜೆಟ್, ಸ್ವೀಕಾರ-ಪಾವತಿ ಹಣ. | ದಿನನಿತ್ಯದ ಖರ್ಚು, ಬಜೆಟ್, ಪಡೆಯುವ-ಕೊಡುವ ಪಾವತಿಗಳು. | same receivable/payable mistranslation; gu "લેવાના-આપવાના પેમેન્ટ" |
| 5 | `q_min_experience` | ಮಾರಾಟಗಾರರ ಕನಿಷ್ಠ ಅನುಭವ ಎಷ್ಟು ವರ್ಷ ಇರಬೇಕು? | ವೆಂಡರ್‌ನ ಕನಿಷ್ಠ ಅನುಭವ ಎಷ್ಟು ವರ್ಷ ಇರಬೇಕು? | "ಮಾರಾಟಗಾರ" = seller; the app calls a vendor ವೆಂಡರ್ everywhere else (sv_*, q_*) |
| 6 | `money_whatsapp` | WhatsApp ಗೆ ಕಳುಹಿಸಿ | WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ | gu "WhatsApp પર મોકલો" = send *on* WhatsApp, not *to* WhatsApp |
| 7 | `rem_due` | ನೆನಪಿದೆ | ಜ್ಞಾಪನೆ | "ನೆನಪಿದೆ" = "I remember"; this is the reminder action label, gu "યાદ" |
| 8 | `q_time_window` | ಫೋನ್ ಮಾಡಲು ನಿಮಗೆ ಯಾವ ಸಮಯ ಅನುಕೂಲಕರವಾಗಿದೆ? | ಫೋನ್ ಮಾಡಲು ನಿಮಗೆ ಯಾವ ಸಮಯ ಅನುಕೂಲ? | awkward "ಸಮಯ ... ಅನುಕೂಲಕರವಾಗಿದೆ"; shorter, natural UI question (gu "કયા સમયે ફોન થાય તે તમને અનુકૂળ છે?") |

No other changes. Values that were already fine were left byte-for-byte as in the source file.

## Notes / left as-is
- `save` = ಸೇವ್ ಮಾಡಿ, `login`/`logout` transliterations, `sv_service_*` loanwords (ಪ್ಲಂಬಿಂಗ್, ಎಲೆಕ್ಟ್ರಿಕಲ್, ಎಸಿ, ಟಿವಿ) — accepted common UI transliterations, consistent with the Gujarati reference which also transliterates.
- `more_about_text` lists languages as ಗುಜರಾತಿ, ಹಿಂದಿ, English — matches the Gujarati reference's own list; not altered (content change would need a product decision).
- `landing_title` and `email_placeholder` are identical to gu.json by design (brand name and email sample).
