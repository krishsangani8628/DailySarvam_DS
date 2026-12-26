# 06 — memory extraction false positives + memory upsert race (proposal)
Repo `krishsangani8628/DailySarvam_DS`, read-only clone, nothing pushed. Applied to a scratch copy and checked: `node --test tests/memory.test.js` → 9 pass / 0 fail, the 4 new tests pass, `node --check js/supabase.js` clean.
**1. `js/memory.js:11` FAMILY_WORDS has no boundaries ("reason" → household "son"). Before:** `const FAMILY_WORDS = /(મમ્મી|પપ્પા|દાદા|દાદી|ભાઈ|બહેન|પત્ની|પતિ|દીકરો|દીકરી|मम्मी|पापा|भाई|बहन|पत्नी|पति|mom|dad|wife|husband|son|daughter)/iu;`
After — Indic stays suffix-tolerant (`મમ્મીની` must still match, tests/memory.test.js:17); Latin gets `\p{L}\p{M}` lookarounds:
```js
const FAMILY_WORDS = /(મમ્મી|પપ્પા|દાદા|દાદી|ભાઈ|બહેન|પત્ની|પતિ|દીકરો|દીકરી|मम्मी|पापा|भाई|बहन|पत्नी|पति)/u;
const FAMILY_EN_RE = /(?<![\p{L}\p{M}])(mom|dad|wife|husband|son|daughter)(?![\p{L}\p{M}])/iu;
```
**2. `js/memory.js:38-41` household key was always `'person'` (one member overwrote another). Before:**
```js
  if (FAMILY_WORDS.test(s)) {
    const person = s.match(FAMILY_WORDS)[1];
    if (person) out.push({ kind: 'household', key: 'person', text_value: person, confidence: 0.6 });
  }
```
After — both regexes, every person, one key each (`matchAll` needs `/g`, hence the re-created regex); `mergeMemory` then keys on `household::household:person:wife` vs `…:son`:
```js
  const persons = new Set();
  for (const re of [FAMILY_WORDS, FAMILY_EN_RE]) for (const m of s.matchAll(new RegExp(re.source, `${re.flags}g`))) if (m[1]) persons.add(m[1]);
  for (const person of persons) out.push({ kind: 'household', key: `household:person:${person.toLowerCase()}`, text_value: person, confidence: 0.6 });
```
**3. reject questions. `js/memory.js:23` before:** `  if (!s.trim()) return out;` → **after:** that line plus `  if (QUESTION_RE.test(s) || INTERROGATIVE_START_RE.test(s)) return out;`. New consts after `js/memory.js:13`:
```js
const QUESTION_RE = /[?？]/u;
const INTERROGATIVE_START_RE = /^\s*(?:do|did|does|can|could|would|will|are|is|was|were|what|when|where|who|which|how|why)\b/iu;
```
**4. `js/memory.js:10` SHOP_RE captured the predicate. Before:** `const SHOP_RE = /(?:મારી|મારો|मेरी|मेरा|my)\s+(દુકાન|ધંધો|દવાખાનું|પાર્લર|shop|store|business|studio)\s*(?:નું નામ|का नाम|named)?\s*([\p{L}\p{M}\d][\p{L}\p{M}\d\s&.'-]{0,40})?/iu;`
After — optional "name"/copula marker, label must end at a copula or punctuation:
```js
const SHOP_RE = /(?:મારી|મારો|મારું|मेरी|मेरा|my)\s+(દુકાન|ધંધો|દવાખાનું|પાર્લર|shop|store|business|studio)\s*(?:નું\s+નામ|का\s+नाम|named|name\s+is)?\s*(?:is|છે|है)?\s*[:=]?\s*([\p{L}\p{M}][\p{L}\p{M}\d\s&.'-]{0,40}?)(?=\s*(?:છે|છ|है)|[.,!।]|$)/iu;
const NEG_RE = /(?<![\p{L}\p{M}])(?:not|no|never|isn't|wasn't|doesn't|don't|didn't)(?![\p{L}\p{M}])|નથી|नहीं|नही/iu;
```
`js/memory.js:33-35` before: `    if (!label) label = clean(shop[1]);` then `    if (label) out.push({ kind: 'business', key: 'business_name', text_value: label, confidence: 0.85 });`
After — drop the "fall back to the noun" branch, reject negated/verbal labels, cap at 4 words:
```js
    if (label && !NEG_RE.test(label) && label.split(/\s+/).filter(Boolean).length <= 4) {
      out.push({ kind: 'business', key: 'business_name', text_value: label, confidence: 0.85 });
    }
```
**5. `js/supabase.js:272-284` upsert loses the unique-index race (23505).** The index is an expression index (`supabase/migrations/0003_memory.sql:30-31`, `coalesce(user_id, '0000…'::uuid)`), so PostgREST `on_conflict=<columns>` cannot target it — catch 23505 and retry as an update. Before:
```js
        let q = c.from('memory_items').select('id').eq('workspace_id', wsId).eq('kind', it.kind).eq('key', it.key);
        q = userId ? q.eq('user_id', userId) : q.is('user_id', null);
        const { data: found } = await q.limit(1);
        if (found && found.length) { const { error } = await c.from('memory_items').update(row).eq('id', found[0].id); if (error) throw error; } else { const { error } = await c.from('memory_items').insert(row); if (error) throw error; }
```
After:
```js
        const findId = async () => {                     // same query as the old lines 272-275
          let q = c.from('memory_items').select('id').eq('workspace_id', wsId).eq('kind', it.kind).eq('key', it.key);
          q = userId ? q.eq('user_id', userId) : q.is('user_id', null);
          const { data } = await q.limit(1); return data && data.length ? data[0].id : null; };
        const id = await findId();
        if (id) { const { error } = await c.from('memory_items').update(row).eq('id', id); if (error) throw error; } else {
          const { error } = await c.from('memory_items').insert(row);
          if (error && error.code === '23505') {         // lost the race to a concurrent writer
            const raced = await findId(); if (!raced) throw error;
            const { error: retryErr } = await c.from('memory_items').update(row).eq('id', raced);
            if (retryErr) throw retryErr;
          } else if (error) throw error;
        }
```
**6. 4 new tests — append to `tests/memory.test.js` after line 26:**
```js
test('extractMemory: Latin family words need boundaries — "reason" is not a son', () => { assert.deepEqual(extractMemory('The reason for the delay is traffic'), []); assert.deepEqual(extractMemory('The season was good'), []); assert.equal(extractMemory('my son is in class 5')[0].key, 'household:person:son'); });
test('extractMemory: questions are never memory facts', () => { assert.deepEqual(extractMemory('Do you remember to call the plumber?'), []); assert.deepEqual(extractMemory('What is my business name?'), []); });
test('extractMemory: business_name only from "my shop name is X", never the predicate', () => { assert.deepEqual(extractMemory('my business is not doing well this month'), []); assert.equal(extractMemory('my shop name is Shree Ganesh Kirana')[0].text_value, 'Shree Ganesh Kirana'); });
test('household facts are keyed per person, one member never overwrites another', () => { assert.deepEqual(extractMemory('my wife and my son are here').map((m) => m.key), ['household:person:wife', 'household:person:son']); assert.equal(mergeMemory(extractMemory('my wife and my son are here'), [{ kind: 'household', key: 'household:person:daughter', text_value: 'daughter', confidence: 0.6 }]).length, 3); });
```
