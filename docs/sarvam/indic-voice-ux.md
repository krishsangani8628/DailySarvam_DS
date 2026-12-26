# Indic voice UX notes — DailySarvam

Scope: STT `saaras:v4` (mode transcribe), TTS `bulbul:v3` (speaker shubh), extraction `sarvam-105b`. 10 Indian languages + English. Users speak naturally, often Gujarati + English mixed, with "₹450", "10 વાગ્યે", "28 ડિસેમ્બર".

## 1. Writing text for TTS
- Write Indic words in their own script (Gujarati in Gujarati, Hindi in Devanagari). Romanised Hindi/Gujarati is read as English.
- Keep English words the user actually said in Latin script — do not translate them.
- Numbers as digits: "450", "10", "28". Prefer "450 રૂપિયા" over the ₹ symbol; symbols can be misread.
- Short sentences: one idea per sentence, roughly under 12 words, ending with a full stop (the engine splits long text at sentence ends).
- No abbreviations ("વાગ્યે", not "vgy"), no emojis, no markdown, no bullet characters. Strip chat formatting before TTS.
- Let the TTS preprocessing step normalise numbers, dates and English words rather than hand-spelling them.

## 2. Code-mixed speech (STT)
- Use `mode=codemix` so English words come back in Latin and Indic words in their own script; `translit` gives roman letters for everything (Hinglish); `transcribe` is the default single-language mode.
- Store the original transcript as the record. Never replace it with an English translation before saving; translate only for an optional display view.
- Pass rare names and jargon (KYC, place names, app names) as key terms so they are spelled right.

## 3. Numeral and date normalisation
- Normalise Gujarati (and other Indic) digits ૦૧૨૩ to ASCII digits before parsing, arithmetic or storage; render back in the user's script for display.
- Keep the raw spoken phrase alongside the parsed value: "10 વાગ્યે" → `10:00`; "28 ડિસેમ્બર" → `2026-12-28` (state the inferred year when reading it back).
- Store ISO dates/times; speak them back in the user's own words, not ISO.

## 4. Confirm before save
- Anything extracted from speech is a draft until the user confirms. Read the record back and wait for an explicit yes.
- Always confirm when a number, date, time or amount is present, or confidence is low; a misheard "450" must never be saved silently.
- Show the parsed fields on screen with an edit option; saving happens only on confirm.

## 5. Microphone permission UX
- Ask when the user taps the mic, with a one-line reason in their language — not on app open.
- While recording show a live state (pulse/timer) and a cancel button; stream the transcript so the user sees it is listening.
- If permission is denied, explain how to re-enable it in browser/OS settings and keep typed entry working. Handle no-mic and no-permission without blocking the screen.

## Checklist — do / don't
1. Do write Indic text in native script; don't romanise it for TTS.
2. Do keep numbers as digits; don't spell them out.
3. Do use short sentences; don't chain clauses with commas.
4. Do strip emojis, markdown and abbreviations; don't send raw chat text to Bulbul.
5. Do transcribe code-mixed speech in codemix mode; don't force one language.
6. Do keep the original transcript; don't save an English translation instead.
7. Do confirm before saving spoken data; don't save on a guess.
8. Do ask for the mic on tap with a reason; don't block the app on a permission prompt.
