# DailySarvam

રોજિંદી જિંદગીમાં વારંવાર ભૂલી જવાય તે વસ્તુઓ — કરવાનાં કામ, ખર્ચ, લેવાના-આપવાના પૈસા અને
બોલવાની પ્રેક્ટિસ — એક જ જગ્યાએ ગોઠવાઈ જાય, અને એ પણ પોતાની ભાષામાં બોલીને.
એટલે કામ યાદ રહે, પૈસાનો હિસાબ સાચો રહે અને રોજ 5 મિનિટ શીખવાનું થાય.

**DailySarvam** એ મફત, open-source (AGPL-3.0), voice-first web app છે — ગુજરાતી, હિંદી અને
English માં, મોબાઇલ પર ચાલે તેવી, ઇન્ટરનેટ વગર પણ ખૂલે તેવી. કોઈ paid service નથી.

## શું કરી શકાય

- **કરવાનું** — એક વાક્યમાંથી ઘણાં કામ, તારીખ અને વ્યક્તિ સાથે; પૂરું થયાનું નિશાની કરો.
- **ખર્ચ** — રોજનો ખર્ચ, કેટેગરી, માસિક બજેટ, લેવાના-આપવાના અને યાદ કરાવવાનો સંદેશો.
- **વહેંચો** — પરિવાર, બિઝનેસ કે સંસ્થા માટે એક વર્કસ્પેસ: સભ્યો, કામની સોંપણી, સાપ્તાહિક હિસાબ.
- **શીખો** — રોજ 5 મિનિટનો બોલવાનો અભ્યાસ, ફીડબેક અને સ્કોર.

## કેવી રીતે વાપરવું

1. `index.html` ખોલો → ઈમેલ પર આવેલા કોડથી લૉગિન કરો.
2. નીચે વચ્ચેનું 🎤 દબાવો → બોલો કે લખો → જે સમજાયું તે ચકાસો અને સુધારો → પછી જ સેવ થાય.
3. **પૈસા** → ખર્ચ, બજેટ, લેવાના-આપવાના, "યાદ કરાવો" સંદેશો.
4. **વર્કસ્પેસ** → સભ્યો, કોડથી જોડાણ, કામ સોંપો, સાપ્તાહિક હિસાબ.
5. **શીખો** → આજનો અભ્યાસ, જવાબ બોલો, ફીડબેક અને સ્કોર.
6. **વધુ** → ભાષા બદલો, નવું વર્કસ્પેસ, એપ ઇન્સ્ટોલ, લૉગ આઉટ.

આ ટ્રાય કરો:

- "કાલે સવારે 10 વાગ્યે મિટિંગ છે, મમ્મીની દવા લેવાની છે અને Plumberને ફોન કરવો છે."
- "આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું."
- પૈસા પેજ પર પેમેન્ટ: `ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending`

## ડાઉનલોડ કરો

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
python3 -m http.server 8080        # પછી બ્રાઉઝરમાં http://localhost:8080/index.html
```

કોઈ build step નથી, કોઈ package install કરવાની જરૂર નથી. સેટઅપ કર્યા વગર પણ એપ ડેમો મોડમાં
ચાલે છે (ડેટા ફક્ત એ જ ડિવાઇસમાં સચવાય છે).

## સેટઅપ (એક વાર)

1. **Supabase** માં નવો project બનાવો → SQL Editor માં `supabase/migrations/0001_init.sql` ચલાવો.
2. Supabase → Project Settings → API માંથી **Project URL** અને **anon key** લઈને `js/config.js` માં ભરો.
3. **Vercel** માં આ GitHub repo import કરો (Framework: *Other*, build command ખાલી) અને
   Environment Variables માં આ નામ ઉમેરો:
   - `SARVAM_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
4. Supabase → Authentication → Email (OTP) ચાલુ રાખો અને Site URL માં Vercel નું domain નાખો.

`.env.example` માં ફક્ત variable ના નામ છે — કિંમત ક્યાંય commit ન કરો.
એ જ code કોઈપણ static host + self-hosted Supabase સાથે પણ ચાલે છે.

## English

DailySarvam is a free, open-source (AGPL-3.0), voice-first web app: speak in Gujarati, Hindi or
English to track commitments, spending, payments and a daily 5-minute speaking practice. It runs
in the browser, works offline, and needs no build step.

```bash
git clone https://github.com/krishsangani8628/DailySarvam_DS.git
cd DailySarvam_DS
python3 -m http.server 8080     # http://localhost:8080/index.html — demo mode works with no setup
```

Setup: create a Supabase project and run `supabase/migrations/0001_init.sql`, paste the Project URL
and anon key into `js/config.js`, import the repo into Vercel (Framework: Other) with the
environment variables `SARVAM_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, then enable Email OTP
in Supabase Auth and set the Site URL to your Vercel domain. `.env.example` lists the names only.

## License

AGPL-3.0 — `LICENSE` જુઓ.
