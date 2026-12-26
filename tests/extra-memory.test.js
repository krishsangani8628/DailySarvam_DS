// Extra edge-case tests for js/memory.js (DailySarvam).
// Pure logic module — no DOM, no network. Run with: node --test tests/extra-memory.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractMemory,
  mergeMemory,
  rankMemory,
  buildPersonalizedQuestions,
  memorySummary,
  cosineSimilarity,
  rankByEmbedding,
  MEMORY_KINDS
} from '../js/memory.js';

/* ------------------------------------------------------------------ extractMemory */

test('extractMemory: English name keeps internal spaces, drops trailing punctuation', () => {
  const [m] = extractMemory('My name is Priya Sharma.');
  assert.equal(m.kind, 'profile');
  assert.equal(m.key, 'name');
  assert.equal(m.text_value, 'Priya Sharma');
  assert.equal(m.confidence, 0.9);
  // trailing "!" / "," / "।" are stripped by clean()
  assert.equal(extractMemory('my name is Bob!')[0].text_value, 'Bob');
  assert.equal(extractMemory('my name is Bob,')[0].text_value, 'Bob');
});

test('extractMemory: extra internal whitespace is normalised in the extracted value', () => {
  assert.equal(extractMemory('  my name is   Bob   ')[0].text_value, 'Bob');
  assert.equal(extractMemory('I like   strong tea')[0].text_value, 'strong tea');
});

test('extractMemory: Gujarati and Hindi preference sentences both map to preference::likes', () => {
  const gu = extractMemory('મને ચા ગમે છે')[0];
  assert.deepEqual(gu, { kind: 'preference', key: 'likes', text_value: 'ચા', confidence: 0.8 });
  const hi = extractMemory('मुझे चाय पसंद है')[0];
  assert.deepEqual(hi, { kind: 'preference', key: 'likes', text_value: 'चाय', confidence: 0.8 });
});

test('extractMemory: English like/love captures the whole tail of the sentence', () => {
  assert.equal(extractMemory('I like tea and coffee')[0].text_value, 'tea and coffee');
  assert.equal(extractMemory('I love reading books')[0].text_value, 'reading books');
  assert.equal(extractMemory('I like tea and coffee')[0].key, 'likes');
});

test('extractMemory: Hindi and English learning goals are captured as learning::goal', () => {
  const hi = extractMemory('मुझे हिंदी सीखना चाहता')[0];
  assert.equal(hi.kind, 'learning');
  assert.equal(hi.key, 'goal');
  assert.equal(hi.confidence, 0.7);
  const en = extractMemory('I want to learn guitar')[0];
  assert.equal(en.kind, 'learning');
  assert.equal(en.text_value, 'I want to learn guitar');
});

test('extractMemory: blank, null, undefined and non-string input all return []', () => {
  assert.deepEqual(extractMemory(''), []);
  assert.deepEqual(extractMemory('   '), []);
  assert.deepEqual(extractMemory('\n\t '), []);
  assert.deepEqual(extractMemory(null), []);
  assert.deepEqual(extractMemory(undefined), []);
  assert.deepEqual(extractMemory('my name is'), []);
});





test('extractMemory: "remember to call mom" produces two facts (household + commitment)', () => {
  const out = extractMemory('remember to call mom');
  assert.equal(out.length, 2);
  assert.deepEqual(out.map((m) => m.kind).sort(), ['commitment', 'household']);
  assert.equal(out.find((m) => m.kind === 'household').text_value, 'mom');
  assert.equal(out.find((m) => m.kind === 'commitment').text_value, 'remember to call mom');
});

test('extractMemory: every returned fact uses a declared kind and a confidence in (0, 1]', () => {
  const samples = [
    'my name is Krish', 'મારું નામ ઉમાશંકર છે', 'मेरा नाम सीता है',
    'I like tea', 'મને ચા ગમે છે', 'मुझे चाय पसंद है',
    'મારી દુકાન શ્રી ગણેશ કરિયાણા છે', 'my mom', 'याद रखना', 'I want to learn guitar'
  ];
  const all = samples.flatMap((s) => extractMemory(s));
  assert.ok(all.length >= samples.length);
  for (const m of all) {
    assert.ok(MEMORY_KINDS.includes(m.kind), `unknown kind: ${m.kind}`);
    assert.ok(m.confidence > 0 && m.confidence <= 1, `bad confidence: ${m.confidence}`);
    assert.equal(typeof m.key, 'string');
    assert.equal(typeof m.text_value, 'string');
    assert.ok(m.text_value.length > 0);
  }
});

/* ------------------------------------------------------------------ mergeMemory */

test('mergeMemory: dedupes on kind+key, newest text wins, confidence is the max', () => {
  const existing = [{ kind: 'profile', key: 'name', text_value: 'ઉમા', confidence: 0.5 }];
  const incoming = [{ kind: 'profile', key: 'name', text_value: 'ઉમાશંકર', confidence: 0.9 }];
  const merged = mergeMemory(existing, incoming);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].text_value, 'ઉમાશંકર');
  assert.equal(merged[0].confidence, 0.9);

  // reverse order: the lower incoming confidence must not downgrade the stored one
  const merged2 = mergeMemory(incoming, existing);
  assert.equal(merged2.length, 1);
  assert.equal(merged2[0].text_value, 'ઉમા');
  assert.equal(merged2[0].confidence, 0.9);
});

test('mergeMemory: an incoming fact with no confidence keeps the stored confidence', () => {
  const merged = mergeMemory(
    [{ kind: 'profile', key: 'name', text_value: 'A', confidence: 0.9, source: 'voice' }],
    [{ kind: 'profile', key: 'name', text_value: 'B' }]
  );
  assert.equal(merged.length, 1);
  assert.equal(merged[0].text_value, 'B');
  assert.equal(merged[0].confidence, 0.9);
  // unrelated fields on the old row survive the spread merge
  assert.equal(merged[0].source, 'voice');
});

test('mergeMemory: duplicates inside one incoming batch collapse to the last one', () => {
  const merged = mergeMemory([], [
    { kind: 'a', key: 'k', text_value: '1', confidence: 0.4 },
    { kind: 'a', key: 'k', text_value: '2', confidence: 0.4 }
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].text_value, '2');
  assert.equal(merged[0].confidence, 0.4);
});

test('mergeMemory: same key under different kinds stays separate; null/undefined inputs are tolerated', () => {
  const merged = mergeMemory(
    [{ kind: 'profile', key: 'person', text_value: 'mom', confidence: 0.6 }],
    [{ kind: 'household', key: 'person', text_value: 'mom', confidence: 0.6 }]
  );
  assert.equal(merged.length, 2);
  assert.deepEqual(merged.map((m) => m.kind).sort(), ['household', 'profile']);

  assert.deepEqual(mergeMemory(null, null), []);
  assert.deepEqual(mergeMemory(undefined, []), []);
  assert.equal(mergeMemory([{ kind: 'a', key: 'k', text_value: '1' }], null).length, 1);
});

test('mergeMemory: does not mutate the existing or incoming arrays or objects', () => {
  const existing = [{ kind: 'profile', key: 'name', text_value: 'A', confidence: 0.5 }];
  const incoming = [{ kind: 'profile', key: 'name', text_value: 'B', confidence: 0.9 }];
  const snapshotE = JSON.stringify(existing);
  const snapshotI = JSON.stringify(incoming);
  const merged = mergeMemory(existing, incoming);
  assert.notEqual(merged[0], existing[0]);
  assert.equal(JSON.stringify(existing), snapshotE);
  assert.equal(JSON.stringify(incoming), snapshotI);
});

/* ------------------------------------------------------------------ rankMemory */

test('rankMemory: Indic tokens keep their combining marks and match exactly', () => {
  const now = new Date('2026-12-26T10:00:00Z');
  const items = [
    { kind: 'profile', key: 'name', text_value: 'કરિયાણા' },
    // same letters plus a trailing digit → different token, no overlap
    { kind: 'profile', key: 'name', text_value: 'કરિયાણા2' }
  ];
  const ranked = rankMemory(items, 'કરિયાણા', now);
  assert.equal(ranked[0].text_value, 'કરિયાણા');
  assert.equal(ranked[0].score, 3); // 1 overlap * 2 + recency 1 + confidence 0
  assert.equal(ranked[1].text_value, 'કરિયાણા2');
  assert.equal(ranked[1].score, 1);
  // marks are not stripped: querying the unmarked stem must not match
  const stem = rankMemory(items, 'કરિયણ', now);
  assert.equal(stem[0].score, 1);
  assert.equal(stem[1].score, 1);
});

test('rankMemory: tokens of 2 code points or fewer are dropped, so short Indic words never match', () => {
  const now = new Date('2026-12-26T10:00:00Z');
  const items = [{ kind: 'preference', key: 'likes', text_value: 'ચા', confidence: 0.8 }];
  const ranked = rankMemory(items, 'ચા', now);
  // no overlap scored; score is recency 1 + 0.8 * 0.5
  assert.equal(ranked[0].score, 1.4);
  // a 3-letter Latin word is long enough to match
  const latin = rankMemory([{ kind: 'preference', key: 'likes', text_value: 'tea', confidence: 0.8 }], 'tea', now);
  assert.equal(latin[0].score, 3.4);
});

test('rankMemory: recency falls back to created_at, clamps future timestamps, and defaults to 1', () => {
  const now = new Date('2026-12-26T10:00:00Z');
  const ranked = rankMemory([
    { kind: 'k', key: 'fresh', text_value: 'zz', created_at: '2026-12-26T10:00:00Z' },
    { kind: 'k', key: 'old', text_value: 'zz', created_at: '2026-01-01T00:00:00Z' }
  ], '', now);
  assert.equal(ranked[0].key, 'fresh');
  assert.equal(ranked[0].score, 1);
  assert.equal(ranked[1].key, 'old');
  assert.equal(ranked[1].score, 0.08);

  const future = rankMemory([{ kind: 'k', key: 'f', text_value: 'zz', updated_at: '2027-06-01T00:00:00Z' }], '', now);
  assert.equal(future[0].score, 1);

  const undated = rankMemory([{ kind: 'k', key: 'u', text_value: 'zz' }], '', now);
  assert.equal(undated[0].score, 1);
});

test('rankMemory: handles empty/null input, rounds scores to 2 decimals and never mutates items', () => {
  const now = new Date('2026-12-26T10:00:00Z');
  assert.deepEqual(rankMemory([], 'કરિયાણા', now), []);
  assert.deepEqual(rankMemory(null, 'કરિયાણા', now), []);

  const items = [
    { kind: 'preference', key: 'likes', text_value: 'ચા', confidence: 0.8, updated_at: '2026-12-25T10:00:00Z' },
    { kind: 'business', key: 'business_name', text_value: 'શ્રી ગણેશ કરિયાણા', confidence: 0.85, updated_at: '2026-12-01T10:00:00Z' }
  ];
  const snapshot = JSON.stringify(items);
  const ranked = rankMemory(items, 'કરિયાણા', now);
  assert.equal(ranked[0].key, 'business_name');
  assert.ok(ranked.length === 2);
  assert.equal(JSON.stringify(items), snapshot);
  for (const r of ranked) assert.equal(r.score, Math.round(r.score * 100) / 100);
  // descending order
  assert.ok(ranked[0].score >= ranked[1].score);
});

/* ------------------------------------------------------------------ buildPersonalizedQuestions */

test('buildPersonalizedQuestions: with every field missing it returns exactly the first two questions', () => {
  const q = buildPersonalizedQuestions({ service_type: 'plumbing' }, []);
  assert.equal(q.length, 2);
  assert.deepEqual(q.map((x) => x.field), ['budget_max_inr', 'min_experience_years']);
  assert.deepEqual(q.map((x) => x.key), ['q_budget_max', 'q_min_experience']);
  // every question carries a human-readable reason
  for (const item of q) assert.equal(typeof item.reason, 'string');
});

test('buildPersonalizedQuestions: budget <= 0 counts as missing, min_experience_years = 0 counts as present', () => {
  const q = buildPersonalizedQuestions({ service_type: 'x', budget_max_inr: 0, min_experience_years: 0 }, []);
  assert.equal(q.length, 2);
  assert.deepEqual(q.map((x) => x.field), ['budget_max_inr', 'window_start']);

  const negative = buildPersonalizedQuestions({ service_type: 'x', budget_max_inr: -500 }, []);
  assert.equal(negative[0].field, 'budget_max_inr');
});

test('buildPersonalizedQuestions: locality is asked only when absent from request and memory, and no service_type means no questions', () => {
  const onlyLocality = buildPersonalizedQuestions(
    { service_type: 'x', budget_max_inr: 100, min_experience_years: 1, window_end: '2026-12-27T04:30:00Z' },
    []
  );
  assert.equal(onlyLocality.length, 1);
  assert.equal(onlyLocality[0].field, 'locality');

  const localityKnown = buildPersonalizedQuestions(
    { service_type: 'x', budget_max_inr: 100, min_experience_years: 1, window_end: '2026-12-27T04:30:00Z' },
    [{ kind: 'profile', key: 'locality', text_value: 'સેટેલાઇટ' }]
  );
  assert.deepEqual(localityKnown, []);

  // an unrelated memory fact does not suppress the locality question
  const unrelated = buildPersonalizedQuestions(
    { service_type: 'x', budget_max_inr: 100, min_experience_years: 1, window_end: 't' },
    [{ kind: 'profile', key: 'name', text_value: 'ઉમાશંકર' }]
  );
  assert.equal(unrelated.length, 1);

  assert.deepEqual(buildPersonalizedQuestions({}, []), []);
  assert.deepEqual(buildPersonalizedQuestions(null, [{ kind: 'profile', key: 'locality' }]), []);
});

/* ------------------------------------------------------------------ memorySummary */

test('memorySummary: empty, null and undefined memory give a zero total and an empty byKind', () => {
  assert.deepEqual(memorySummary([]), { total: 0, byKind: {} });
  assert.deepEqual(memorySummary(null), { total: 0, byKind: {} });
  assert.deepEqual(memorySummary(undefined), { total: 0, byKind: {} });
});

test('memorySummary: counts every kind, including repeated and unknown kinds, without leaking state', () => {
  const s = memorySummary([
    { kind: 'profile' }, { kind: 'profile' }, { kind: 'household' }, { kind: 'commitment' }, { kind: 'custom' }
  ]);
  assert.equal(s.total, 5);
  assert.deepEqual(s.byKind, { profile: 2, household: 1, commitment: 1, custom: 1 });

  // a second call must not inherit counts from the first
  const second = memorySummary([{ kind: 'learning' }]);
  assert.deepEqual(second, { total: 1, byKind: { learning: 1 } });
});

/* ------------------------------------------------------------------ cosineSimilarity */

test('cosineSimilarity: edge cases — empty, mismatched length, zero vector, non-arrays, scale invariance', () => {
  assert.equal(cosineSimilarity([], []), 0);
  assert.equal(cosineSimilarity([], [1]), 0);
  assert.equal(cosineSimilarity([1, 2], [1, 2, 3]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
  assert.equal(cosineSimilarity([0, 0], [0, 0]), 0);
  assert.equal(cosineSimilarity(null, [1]), 0);
  assert.equal(cosineSimilarity(undefined, undefined), 0);
  assert.equal(cosineSimilarity('abc', [1]), 0);
  assert.equal(cosineSimilarity([1, 2], 'abc'), 0);

  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 2, 3], [2, 4, 6]), 1); // scale invariant
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([-1, 0], [1, 0]), -1); // opposite vectors
  assert.ok(Math.abs(cosineSimilarity([1, 1], [1, 1]) - 1) < 1e-12);
});

test('cosineSimilarity: a non-numeric component yields NaN rather than throwing', () => {
  assert.ok(Number.isNaN(cosineSimilarity([1, 'a'], [1, 1])));
  assert.ok(Number.isNaN(cosineSimilarity([1, NaN], [1, 1])));
});

test('rankByEmbedding: missing vectors score 0 and sort last, scores rounded to 3 decimals', () => {
  const ranked = rankByEmbedding([
    { key: 'no-vector' },
    { key: 'far', vector: [0, 1] },
    { key: 'near', vector: [0.9, 0.1] }
  ], [1, 0]);
  assert.equal(ranked[0].key, 'near');
  // 'far' (orthogonal → 0) and 'no-vector' (missing → 0) tie and keep their original order
  assert.deepEqual(ranked.slice(1).map((r) => r.key), ['no-vector', 'far']);
  assert.equal(ranked[1].score, 0);
  assert.equal(ranked[2].score, 0);
  assert.ok(ranked[0].score > ranked[1].score);
  for (const r of ranked) assert.equal(r.score, Math.round(r.score * 1000) / 1000);
  assert.deepEqual(rankByEmbedding(null, [1]), []);
  assert.deepEqual(rankByEmbedding(undefined, [1]), []);
});
