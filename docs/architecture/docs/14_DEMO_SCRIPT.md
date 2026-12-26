# Hackathon Demo Script — DailySarvam

## Demo objective

Show one real problem moving from speech to real-world execution with evidence. The demo should make the new Open Initiative problem visible: people carry fragmented responsibilities and repetitive follow-ups in their heads; DailySarvam turns one spoken instruction into a tracked outcome.

## Demo scenario (test environment)

User request in Gujarati:

> “લક્ષ્મી, મારા ઘરમાં પાઇપ લીકેજ છે. ઓછામાં ઓછા 5 વર્ષનો અનુભવ ધરાવતો plumber જોઈએ. ₹5,000થી ₹10,000ની અંદર જ. મારા વિસ્તારથી 50 કિલોમીટરની અંદર શોધજે. આજે બપોરે 3થી 6 વચ્ચે આવી શકે એવો માણસ જોઈએ. મારી ઘર નંબર કે flat number કોઈને ન આપતી. પહેલા બધું તપાસીને મને result આપ.”

Use clearly labelled test vendors/numbers controlled by the team.

## Step-by-step demo

### Scene 1 — Voice capture
- User speaks once in Gujarati.
- DailySarvam creates a structured request card.
- UI shows category, issue, minimum experience, budget cap, radius, preferred window and hidden address state.
- User confirms.

### Scene 2 — Discovery
- Display candidate names, source, approximate distance and available public evidence.
- Do not invent candidates. Use a live permitted provider or label test fixtures clearly.
- Show each candidate's status: queued.

### Scene 3 — First sequential call
- Show “Calling Vendor 1” and a single active call marker.
- Test Vendor 1 says three years' experience or a quote outside budget.
- Voice transcript/result records claim and quote.
- Backend marks `NOT_MATCH` and records why.
- No second call starts until first is terminal.

### Scene 4 — Second sequential call
- Backend calls Vendor 2.
- Vendor 2 gives six years' claimed experience, a bounded quote under cap, and a suitable arrival window.
- Agent repeats back the terms.
- Backend hard gates pass; remaining vendors become `SKIPPED`.

### Scene 5 — Privacy and booking
- Show that house/flat number remained masked throughout calls.
- Show the exact fields to be shared with the selected vendor and request user's approval.
- In demo, user explicitly approves or chooses to keep exact address private and mark booking pending.
- Vendor confirmation is only described as confirmed if the test conversation and backend state confirm all terms.

### Scene 6 — Evidence and voice summary
- Play the call WAV.
- Open original-language Gujarati transcript with speaker and timing.
- Show quote JSON and match-gate results.
- Play one Gujarati MP3 summary.
- Show booking/next follow-up as a commitment in DailySarvam.

## Suggested screen narration

“અહીં Userએ ફક્ત એક વાર પોતાની ભાષામાં problem કહી. Systemએ budget, experience, location radius અને time અલગ fieldsમાં કાઢ્યા. પછી vendor list શોધી. પહેલો call પૂરો થાય ત્યાં સુધી બીજો call શરૂ થયો નથી. પ્રથમ vendorની experience requirement પૂરી ન થઈ, એટલે backendએ તેને reject કર્યો. હવે બીજો call ગયો. આ વખતે તમામ mandatory conditions match થયા એટલે આગળના vendorsના calls અટકી ગયા. Exact house address શરૂઆતથી છુપાયેલું રહ્યું; booking પહેલાં જ userએ share કરવાનું મંજૂર કર્યું. અંતે call recording, original transcript અને userની ભાષામાં audio report તૈયાર છે.”

## Judge-facing technical proof

- Show `call_attempts` records with non-overlapping timestamps.
- Show unique active-call index / backend lock.
- Show Sarvam `attempt_id` and webhook outcome.
- Show hard-gate result JSON.
- Show no raw exact address in call-context payload.
- Show `interaction_id`, recording object key and transcript document.
- Show audit event for address release and booking approval.

## Demo failure fallback

- Have two prerecorded, consented test calls with recordings/transcripts only as an explicitly labelled fallback.
- Keep a mocked vendor-source JSON fixture and mark it `DEMO_FIXTURE`.
- Do not present a mocked call or generated transcript as a live call.
- If Sarvam telephony or API is unavailable, show the request state machine and recorded test evidence, explain it is a fallback, and do not claim an actual real-world appointment was placed.
