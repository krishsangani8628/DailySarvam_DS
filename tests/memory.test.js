import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMemory, mergeMemory, rankMemory, buildPersonalizedQuestions, memorySummary, cosineSimilarity, rankByEmbedding, MEMORY_KINDS } from '../js/memory.js';

test('extractMemory: profile name in Gujarati, Hindi and English', () => {
  assert.deepEqual(extractMemory('મારું નામ ઉમાશંકર છે')[0], { kind: 'profile', key: 'name', text_value: 'ઉમાશંકર', confidence: 0.9 });
  assert.equal(extractMemory('मेरा नाम राम है')[0].text_value, 'राम');
  assert.equal(extractMemory('my name is Krish')[0].text_value, 'Krish');
});

test('extractMemory: preference, business, household, reminder, learning', () => {
  assert.equal(extractMemory('મને ચા ગમે છે')[0].text_value, 'ચા');
  assert.equal(extractMemory('I like tea')[0].text_value, 'tea');
  const shop = extractMemory('મારી દુકાન શ્રી ગણેશ કરિયાણા છે')[0];
  assert.equal(shop.kind, 'business');
  assert.equal(shop.text_value, 'શ્રી ગણેશ કરિયાણા');
  assert.equal(extractMemory('મમ્મીની દવા લેવાની છે')[0].kind, 'household');
  assert.equal(extractMemory('કાલે મિટિંગ યાદ કરાવજે')[0].kind, 'commitment');
  assert.equal(extractMemory('મારે ડ્રાઇવિંગ શીખવું છે')[0].kind, 'learning');
});

test('extractMemory: ordinary sentences are not memory facts', () => {
  assert.deepEqual(extractMemory('આજે દૂધ અને કરિયાણું ₹450 થયું'), []);
  assert.deepEqual(extractMemory(''), []);
  assert.deepEqual(extractMemory(null), []);
  assert.deepEqual(extractMemory('आज बाजार जाना है'), []);
});

test('every extracted kind is one of the seven memory categories', () => {
  const kinds = ['મારું નામ x છે', 'મને ચા ગમે છે', 'મારી દુકાન x', 'મમ્મી', 'યાદ કરાવજે', 'શીખવું છે']
    .flatMap((t) => extractMemory(t)).map((m) => m.kind);
  for (const k of kinds) assert.ok(MEMORY_KINDS.includes(k), k);
});

test('mergeMemory: same kind+key replaces the old fact, confidence kept at max', () => {
  const a = [{ kind: 'profile', key: 'name', text_value: 'ઉમા', confidence: 0.5 }];
  const b = [{ kind: 'profile', key: 'name', text_value: 'ઉમાશંકર', confidence: 0.9 }];
  const merged = mergeMemory(a, b);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].text_value, 'ઉમાશંકર');
  assert.equal(merged[0].confidence, 0.9);
  assert.equal(mergeMemory(a, []).length, 1);
});

test('rankMemory puts the matching, newer, more confident fact first', () => {
  const now = new Date('2026-12-26T10:00:00Z');
  const items = [
    { kind: 'preference', key: 'likes', text_value: 'ચા', confidence: 0.8, updated_at: '2026-12-25T10:00:00Z' },
    { kind: 'business', key: 'business_name', text_value: 'શ્રી ગણેશ કરિયાણા', confidence: 0.85, updated_at: '2026-12-01T10:00:00Z' },
    { kind: 'profile', key: 'name', text_value: 'ઉમાશંકર', confidence: 0.9, updated_at: '2026-12-26T09:00:00Z' }
  ];
  assert.equal(rankMemory(items, 'કરિયાણા', now)[0].key, 'business_name');
  assert.equal(rankMemory(items, 'નામ', now)[0].key, 'name');
  assert.equal(rankMemory(items, '', now).length, 3);
});

test('buildPersonalizedQuestions asks only for missing mandatory fields, at most two', () => {
  const q = buildPersonalizedQuestions({ service_type: 'plumbing' }, []);
  assert.ok(q.length >= 1 && q.length <= 2);
  assert.equal(q[0].field, 'budget_max_inr');

  const complete = buildPersonalizedQuestions({
    service_type: 'plumbing', budget_max_inr: 2000, min_experience_years: 3,
    window_start: '2026-12-27T04:30:00Z', locality: 'સેટેલાઇટ'
  }, []);
  assert.deepEqual(complete, []);

  const withLocalityMemory = buildPersonalizedQuestions({ service_type: 'ac', budget_max_inr: 500, min_experience_years: 0, window_start: 'x' }, [{ kind: 'profile', key: 'locality' }]);
  assert.deepEqual(withLocalityMemory, []);
  assert.deepEqual(buildPersonalizedQuestions({}, []), []);
});

test('memorySummary counts facts per kind', () => {
  const s = memorySummary([{ kind: 'profile' }, { kind: 'profile' }, { kind: 'preference' }]);
  assert.equal(s.total, 3);
  assert.equal(s.byKind.profile, 2);
  assert.equal(memorySummary(null).total, 0);
});

test('semantic retrieval: cosine similarity + rankByEmbedding', () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([], [1]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
  const items = [
    { key: 'a', vector: [0.1, 0.9] },
    { key: 'b', vector: [0.9, 0.1] }
  ];
  const ranked = rankByEmbedding(items, [1, 0]);
  assert.equal(ranked[0].key, 'b');
  assert.ok(ranked[0].score > ranked[1].score);
  assert.deepEqual(rankByEmbedding(null, [1]), []);
});
