# Open Initiative — Track Framing for DailySarvam

## Proposed track

**Primary track: Open Initiative.** The project should be submitted as one coherent solution to a broader independent problem, not as three unrelated mini-apps.

## Core problem statement

ભારતમાં વ્યક્તિઓ, working professionals, પરિવારો અને નાના વ્યવસાયોના રોજિંદા commitments અનેક લોકો, phone calls, chats, bills, service providers, suppliers અને જુદી-જુદી appsમાં વિખરાયેલા છે. શું કરવાનું છે, કોણે કરવાનું વચન આપ્યું, ક્યારે આવવાનું છે, કેટલો ખર્ચ નક્કી થયો, આગળ કોને સંપર્ક કરવો અને કામ ખરેખર પૂરું થયું કે નહીં — આ માહિતી સતત એક જગ્યાએ રહેતી નથી. પરિણામે લોકો પોતાના માથામાં reminders રાખે છે, ફરીથી calls કરે છે, follow-ups ચૂકે છે અને household તથા work responsibilities વચ્ચે mental overload અનુભવે છે.

**DailySarvamનું ઉકેલ:** વ્યક્તિ પોતાની ભાષામાં એક વાર બોલે; DailySarvam request સમજે, people/tasks/money/time/location/documents વચ્ચેનો context સાચવે, મંજૂર agentsથી જરૂરી action કરે, commitmentsને track કરે અને completion સુધી follow-up કરે.

## Why this is not simply a bundle of three other tracks

DailySarvamના features Stop Procrastinating, Save More Money અને Learn a New Skillને ટેકો આપે છે. પરંતુ Open Initiative માટે submissionનો કેન્દ્રબિંદુ આ હોવો જોઈએ:

> **Fragmented everyday responsibility and commitment management — voice-first capture, shared context, ownership, execution and verified completion across personal life, family and micro-business.**

- Stop Procrastinating: overdue tasks/next actionsને યાદ અપાવવા અને actionમાં ફેરવવા માટે supporting capability.
- Save More Money: expense, quote, budget, dues અને supplier/payment commitmentsને જોડવા માટે supporting capability.
- Learn a New Skill: રોજિંદા learning commitments અને short voice-guided practice માટે supporting capability.
- Service execution: plumber/electrician/technician/supplier શોધવા, એક પછી એક કોલ, terms મેળવવા, budget match અને booking સુધીની repeatable real-world execution.

આ ત્રણ tracksને product capability તરીકે બતાવો, ત્રણ અલગ products તરીકે નહીં.

## Hackathon demo માટે સૌથી સ્પષ્ટ use case

User કહે: “લક્ષ્મી, મારા ઘરમાં પાઇપ લીકેજ છે. 5 વર્ષથી વધુ અનુભવ ધરાવતો માણસ જોઈએ. મારી ₹5,000–₹10,000ની મર્યાદામાં, 25–50 kmની અંદર, આજે 3થી 6 વાગ્યા વચ્ચે આવી શકે એવો vendor શોધીને વાત કર. મારી exact address હમણાં કોઈને આપતી નહીં.”

DailySarvam:
1. Gujarati voiceને structured service requestમાં ફેરવે.
2. Userને parsed requirements પાછી વાંચીને correctionની તક આપે.
3. coarse locationમાં approved sourcesથી vendor candidates શોધે.
4. એક સમયે એક vendorને call કરે.
5. call દરમિયાન experience, possible cause, visit fee, labour/material estimate, duration અને availability પૂછે.
6. backend hard constraints લાગુ કરે.
7. match ન થાય તો next candidate; match થાય તો આગળના calls બંધ.
8. address disclosure/booking માટે user policy ચકાસે.
9. booking અને follow-up schedule કરે.
10. full WAV, original-language transcript, call outcome અને Gujarati audio summary આપે.

## Track alignment matrix

| Criterion / problem | DailySarvam response | Evidence shown in demo |
|---|---|---|
| રોજિંદી જવાબદારીઓ યાદ રાખવાની મુશ્કેલી | Spoken capture + shared commitment memory | Parsed request and activity timeline |
| Follow-up ચૂકી જવું | Owner, deadline, next-action and reminders | Vendor call states and scheduled follow-up |
| Household/service problem ઉકેલવા repetitive calls | Sequential vendor execution | Call 1 ends → match evaluation → call 2 only if needed |
| Budget overrun / hidden charges | Hard budget cap and quote breakdown | Labour, material, visit fee, max total |
| Privacy concern | Coarse search location; exact address protected | Screen demonstrates masked address and approval gate |
| Trust/accountability | Recordings, transcript, audit log and final report | Call recording, transcript and confirmed booking |
| Multilingual inclusion | User/vendor language selected per session | Gujarati user flow and vendor-language call |

## What the project must not claim

- Do not say that Open Initiative acceptance is guaranteed; ask organizers to confirm that the broader commitment-management problem is eligible.
- Do not claim DailySarvam uniquely solves all personal-management or service marketplaces.
- Do not claim vendor experience is verified merely because the vendor says it.
- Do not claim AI diagnosed a leak, short circuit or appliance fault; label it vendor-reported possible cause.
- Do not claim every Sarvam product is a separate runtime requirement. Some products are supporting/optional.
- Do not claim production-grade India-wide calling unless telephony, vendor-source coverage, consent, privacy and applicable telecom registration are validated.

## Recommended 90-second pitch

“DailySarvam એ everyday responsibilities માટેનો Indian-language voice execution companion છે. લોકો tasks, family work, payments, service problems અને follow-upsનું બધું પોતે યાદ રાખે છે, એટલે રોજિંદા commitments ચૂકી જાય છે. DailySarvamમાં user એક વાર બોલે છે. System વાતને structured requestમાં ફેરવે છે, યોગ્ય લોકો અને સમય શોધે છે, userની મંજૂરી પ્રમાણે calls અને follow-ups કરે છે અને દરેક promiseને verified completion સુધી track કરે છે. અમારી demoમાં એક સામાન્ય plumber problemથી શરૂઆત થાય છે: Laxmi એક પછી એક vendorsને call કરે છે, budget અને experience match કરે છે, exact address સુરક્ષિત રાખે છે અને શરતો પૂરી થયા પછી જ booking confirm કરે છે. આ ફક્ત chatbot નથી — આ spoken intentથી real-world execution સુધીનું commitment system છે.”

## Before submission

- Organizersને written clarification પૂછો: “An everyday responsibility and commitment execution system that includes procrastination, savings and learning capabilities — can this be judged under Open Initiative as the primary independent problem?”
- Choose one track only in submission, unless rules say otherwise.
- Demo should show the original independent problem and one completed end-to-end flow, not a long feature list.
