import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMemory, mergeMemory } from '../js/memory.js';

test('extractMemory: Latin family words need boundaries — "reason" is not a son', () => {
  assert.deepEqual(extractMemory('The reason for the delay is traffic'), []);
  assert.deepEqual(extractMemory('The season was good'), []);
  assert.equal(extractMemory('my son is in class 5')[0].key, 'household:person:son');
});

test('extractMemory: questions are never memory facts', () => {
  assert.deepEqual(extractMemory('Do you remember to call the plumber?'), []);
  assert.deepEqual(extractMemory('What is my business name?'), []);
});

test('extractMemory: business_name only from "my shop name is X", never the predicate', () => {
  assert.deepEqual(extractMemory('my business is not doing well this month'), []);
  assert.equal(extractMemory('my shop name is Shree Ganesh Kirana')[0].text_value, 'Shree Ganesh Kirana');
});

test('household facts are keyed per person, one member never overwrites another', () => {
  assert.deepEqual(extractMemory('my wife and my son are here').map((m) => m.key), ['household:person:wife', 'household:person:son']);
  assert.equal(mergeMemory(extractMemory('my wife and my son are here'), [{ kind: 'household', key: 'household:person:daughter', text_value: 'daughter', confidence: 0.6 }]).length, 3);
});
