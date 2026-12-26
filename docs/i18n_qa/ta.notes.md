# Tamil (ta) UI dictionary — QA notes

Files compared (key by key):
- reference: `i18n/gu.json` (Gujarati, 241 keys)
- target: `i18n/ta.json` (Tamil, 241 keys)
- cross-checked against `i18n/en.json` and `i18n/hi.json` for intended meaning

## Keys checked
All 241 keys, in the same order as `gu.json`. Verified for every key:
- identical key set and key order (no missing, no extra)
- no empty or whitespace-only values
- placeholders `{pct}`, `{amt}`, `{email}` present and unchanged
- brand tokens `DailySarvam`, `Sarvam` and `₹` kept wherever the reference has them
- Tamil script only (no Gujarati/Devanagari characters leaking in); Latin only where intended
  (Supabase, WhatsApp, Python, JS, Plumber, roleplay, name@example.com, DailySarvam)
- punctuation/emoji parity with the reference (—, …, 🎤, %), no stray whitespace
- short UI wording, natural Tamil

Result of the structural checks: 241/241 keys match, 0 empty values, 0 placeholder or
brand mismatches, 0 script errors. Problems found were wording/meaning only.

## Issues found (8)

1. `q_locality`
   - before: நீங்கள் எந்தப் பகுதியிலிருந்து அழைக்கிறீர்கள்?
   - after:  உங்கள் பகுதி எது?
   - why: reference asks "Which is your area?"; the Tamil asked "which area are you calling from?", which implies an incoming call.

2. `memory_empty`
   - before: இன்னும் எந்த நினைவுகளும் இல்லை — பேசி அல்லது டைப் செய்து சேமித்து வையுங்கள், அது நினைவில் இருக்கும்.
   - after:  இன்னும் நினைவுகள் இல்லை — பேசுங்கள் அல்லது எழுதுங்கள், அது நினைவில் இருக்கும்.
   - why: drifted from the reference (say or write → it is remembered). The old text added "type" and "save it yourself", implying manual saving, and was much longer.

3. `nav_learn`
   - before: கற்று
   - after:  கற்றுக்கொள்
   - why: "கற்று" is a participle ("having learnt"); a nav/button label needs the imperative form, as in gu/hi (શીખો / सीखिए).

4. `f_learn_t`
   - before: கற்று (LEARN)
   - after:  கற்றுக்கொள் (LEARN)
   - why: same verb-form issue; kept the "(LEARN)" marker.

5. `learn_title`
   - before: கற்று — 5 நிமிட roleplay
   - after:  கற்றுக்கொள் — 5 நிமிட roleplay
   - why: same verb-form issue, kept consistent with `nav_learn` / `f_learn_t`.

6. `sv_service_electrical`
   - before: மின்சாரம்
   - after:  மின்சார வேலை
   - why: "மின்சாரம்" is electricity (a utility), not the electrical-work service option; the sibling labels are பிளம்பிங் / ஏசி / டிவி-கேபிள். (`cat_utilities` "மின்சாரம்-தண்ணீர்" was left as is, since there electricity is the right word.)

7. `sv_exhausted`
   - before: அனைத்து விற்பனையாளர்களும் முடிந்தனர் — பொருத்தம் இல்லை
   - after:  அனைத்து விற்பனையாளர்களும் தீர்ந்துவிட்டனர் — பொருத்தம் இல்லை
   - why: "முடிந்தனர்" reads as "the vendors finished (something)"; "தீர்ந்துவிட்டனர்" correctly says the vendor list ran out.

8. `back`
   - before: பின்
   - after:  பின்செல்
   - why: "பின்" alone means "then / after"; the back-navigation label should be "பின்செல்".

## Deliberately not changed
- `learn_feedback` / `learn_get_feedback` / `f_learn_d` use "கருத்து" for "feedback" — natural, widely used in Tamil apps, and consistent across the three keys.
- `learn_speak_prompt` "கேள்வியைக் கேளுங்கள்", `home_title` "இன்று", `sv_gate_pass` "தகுதி", `rem_due` "நினைவூட்டல்" — reviewed against the reference; meaning and tone are acceptable in context.
- Transliterated loanwords already in the reference (Supabase, WhatsApp, Plumber, roleplay, Python, JS, fallback) were kept as they are.

## Output
- `ta.json` — full corrected dictionary, 241 keys, same key order as `gu.json`, 2-space indent, UTF-8.
- Issues fixed: 8.
