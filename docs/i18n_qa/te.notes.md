# Telugu (te) UI dictionary — QA notes

Source compared: `i18n/gu.json` (reference) vs `i18n/te.json` (both from the DailySarvam_DS repo, main branch).
Corrected file: `i18n_qa/te.json` (same key order as gu.json, 2-space indent, UTF-8).

## Keys checked
241 / 241 keys. All keys present, none missing, none extra, identical key order to gu.json.

Automated checks that passed with no findings:
- no empty or whitespace-only values, no leading/trailing spaces, no double spaces, no duplicated words
- placeholders identical to gu.json on every key (`{pct}`, `{amt}`, `{email}`)
- brand tokens unchanged: `DailySarvam`, `Sarvam`, `₹` counts match gu.json key by key
- no Gujarati-script (or Devanagari) characters left in any value; every value is Telugu or an intentional Latin brand/tech token
- end punctuation and the 🎤 emoji match the reference

## Issues found and fixed (6)

| key | before | after | why |
|---|---|---|---|
| memory_forget | మర్చిపోవడం | మర్చిపోండి | verbal noun ("forgetting") used for a button; gu is the imperative "ભૂલી જાઓ" |
| rem_due | జ్ఞాపకం | గుర్తు | జ్ఞాపకం = "recollection/memory"; the label means reminder (gu "યાદ"), and the file itself uses "గుర్తు చేస్తుంది" in rem_snoozed |
| sv_exhausted | అందరు వెండర్లు అయిపోయారు — మ్యాచ్ లేదు | అందరూ వెండర్లు అయిపోయారు — మ్యాచ్ లేదు | spelling: "అందరు" → "అందరూ" |
| sv_service_tv | TV / కేబుల్ | టీవీ / కేబుల్ | Latin "TV" in a Telugu label; gu transliterates (ટીવી) and the sibling service labels are all Telugu (ప్లంబింగ్, ఎలక్ట్రికల్, ఏసీ) |
| q_min_experience | వెండర్ కు కనీసం ఎన్ని సంవత్సరాల అనుభవం ఉండాలి? | వెండర్‌కు కనీసం ఎన్ని సంవత్సరాల అనుభవం ఉండాలి? | stray space in the dative suffix; sv_address_note in the same file writes "వెండర్‌కు" |
| memory_empty | ఇంకా ఎలాంటి జ్ఞాపకాలు లేవు — … | ఇంకా జ్ఞాపకాలు లేవు — … | "ఎలాంటి" is awkward before a plain negative; gu is the simple "હજુ કોઈ મેમરી નથી" |

## Reviewed and left as is
- Second-person forms in `money_budget_used` ({pct}% వాడుకున్నారు), `money_payment_paid` (చెల్లించారు), `money_mark_done` (పూర్తి చేశాను) — consistent with the file's first/second-person voice and understandable as UI labels.
- Colloquial but natural everyday wording: `cat_utilities` (కరెంట్-నీళ్లు), `status_pending` / `ws_weekly_pending` (పెండింగ్), `money_whatsapp` (WhatsApp లో పంపండి).
- Latin tokens kept deliberately (brands, tech terms, the English roleplay/voice words): DailySarvam, Sarvam, Supabase, WhatsApp, Python, JS, English, `name@example.com`, `(DO) (SAVE) (SHARE) (LEARN)`, `'Add to Home screen'`, `(receivable)/(payable)`, `voice roleplay`.
- Technical strings without Telugu: `landing_title` (DailySarvam), `email_placeholder`, `sv_via_python`, `sv_via_js` — identical in intent to gu.json.
