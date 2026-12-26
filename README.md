# DailySarvam

**બોલો, ગોઠવો, પૂરું કરો.** — Free, open-source (AGPL-3.0), voice-first everyday-life web app.
સામાન્ય વ્યક્તિ પોતાની ભાષામાં બોલીને જવાબદારી, ખર્ચ, પેમેન્ટ અને શીખવાનું એક જ જગ્યાએ ગોઠવે.
ભાષા: ગુજરાતી (default), हिंदी, English · ખર્ચ ₹0 (Vercel Hobby + Supabase Free + Sarvam credits).

## શું કરી શકાય

- **કરવાનું (DO)** — એક વાક્યમાંથી ઘણી જવાબદારીઓ, તારીખ અને વ્યક્તિ સાથે; પૂરું કરવાનું નિશાની કરો.
- **ખર્ચ (SAVE)** — રોજનો ખર્ચ, કેટેગરી, માસિક બજેટ, લેવાના-આપવાના પેમેન્ટ અને યાદ કરાવવાનો સંદેશો.
- **વહેંચો (SHARE)** — પરિવાર, બિઝનેસ કે સંસ્થા માટે એક જ વર્કસ્પેસ: સભ્યો, કામની સોંપણી, સાપ્તાહિક હિસાબ.
- **શીખો (LEARN)** — રોજ 5 મિનિટનો બોલવાનો roleplay, ફીડબેક અને સ્કોર.

## કેવી રીતે વાપરવું

1. `index.html` ખોલો → ઈમેલ પર આવેલા કોડથી લૉગિન (Supabase સેટ ન હોય તો સીધું ડેમો મોડ).
2. નીચે વચ્ચેનું 🎤 દબાવો → બોલો કે લખો → જે સમજાયું તે ચકાસો અને સુધારો → પછી જ સેવ થાય.
3. **પૈસા** પેજ → ખર્ચ, બજેટ, લેવાના/આપવાના, "યાદ કરાવો" સંદેશો.
4. **વર્કસ્પેસ** પેજ → સભ્યો, કોડથી જોડાણ, કામની સોંપણી, સાપ્તાહિક હિસાબ.
5. **શીખો** પેજ → આજનો અભ્યાસ, જવાબ બોલો, ફીડબેક અને સ્કોર.
6. **વધુ** પેજ → ભાષા, નવું વર્કસ્પેસ, એપ ઇન્સ્ટોલ, લૉગ આઉટ.

આ ટ્રાય કરો:

- "કાલે સવારે 10 વાગ્યે મિટિંગ છે, મમ્મીની દવા લેવાની છે અને Plumberને ફોન કરવો છે." → 3 કામ
- "આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું." → 3 ખર્ચ, કુલ ₹1,000
- પૈસા પેજ પર પેમેન્ટ: `ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending` → યાદ કરાવવાનો સંદેશો

## ડાઉનલોડ અને ચલાવો

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
python3 -m http.server 8080     # http://localhost:8080/index.html
```
કોઈ build step નથી, કોઈ npm dependency નથી. Supabase સેટ ન હોય તો એપ ડેમો મોડમાં
ચાલે છે (ડેટા ફક્ત એ જ ડિવાઇસમાં સચવાય છે).

## સેટઅપ (એક વાર)

1. **Supabase** project બનાવો → SQL Editor માં `supabase/migrations/0001_init.sql` ચલાવો.
2. Supabase → Project Settings → API માંથી URL અને anon key લઈને `js/config.js` માં ભરો.
3. **Vercel** → GitHub repo import કરો (Framework: *Other*, build command ખાલી) → Environment
   Variables માં ઉમેરો: `SARVAM_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`.
4. Supabase → Authentication → Email (OTP) ચાલુ રાખો; Site URL માં Vercel નું domain નાખો.

`.env.example` માં ફક્ત variable ના નામ છે. `SARVAM_API_KEY` ફક્ત સર્વર પર વપરાય છે.
એ જ code કોઈપણ static host + self-hosted Supabase સાથે પણ ચાલે છે.

## ચેક કરો

```bash
npm run check   # દરેક .js ફાઇલની syntax
npm test        # node --test tests/
```

## English

DailySarvam is a free, open-source (AGPL-3.0), voice-first everyday-life web app: speak in your
language to track commitments, spending, payments and 5-minute speaking practice. Run it with
`python3 -m http.server 8080` (demo mode, no backend). For the full setup: run
`supabase/migrations/0001_init.sql` in Supabase, paste the project URL and anon key into
`js/config.js`, import the repo into Vercel (Framework: Other) and set `SARVAM_API_KEY`,
`SUPABASE_URL`, `SUPABASE_ANON_KEY` as environment variables. No build step, no dependencies, ₹0.

## License

AGPL-3.0 — `LICENSE` જુઓ. AI: [Sarvam AI](https://www.sarvam.ai).
