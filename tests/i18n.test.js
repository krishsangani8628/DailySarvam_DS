import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const langs = ['gu', 'hi', 'en'];
const dicts = Object.fromEntries(langs.map((l) => [l, JSON.parse(read(`i18n/${l}.json`))]));

test('i18n: gu/hi/en carry the same keys and every value is a non-empty string', () => {
  const guKeys = Object.keys(dicts.gu).sort();
  for (const l of ['hi', 'en']) assert.deepEqual(Object.keys(dicts[l]).sort(), guKeys, l);
  for (const l of langs) {
    for (const [k, v] of Object.entries(dicts[l])) {
      assert.equal(typeof v, 'string', `${l}:${k}`);
      assert.ok(v.trim().length > 0, `${l}:${k}`);
    }
  }
});

test('i18n: every literal t() key used in js/ exists in gu.json', () => {
  const used = new Set();
  for (const f of fs.readdirSync(path.join(root, 'js')).filter((x) => x.endsWith('.js'))) {
    for (const m of read(`js/${f}`).matchAll(/\bt\('([a-z0-9_]+)'/g)) used.add(m[1]);
  }
  assert.ok(used.size > 80, `expected many keys, saw ${used.size}`);
  // keys ending in "_" come from dynamic lookups such as t('kind_' + k) — covered by the next test
  const literal = [...used].filter((k) => !k.endsWith('_'));
  assert.deepEqual(literal.filter((k) => !(k in dicts.gu)).sort(), []);
});

test('i18n: dynamic key families are complete', () => {
  const families = {
    status_: ['pending', 'confirmed', 'done', 'verified'],
    kind_: ['task', 'expense', 'payment', 'practice'],
    cat_: ['food', 'groceries', 'fuel', 'transport', 'medicine', 'utilities', 'bill', 'other'],
    ws_kind_: ['personal', 'family', 'business', 'organisation']
  };
  for (const [prefix, list] of Object.entries(families)) {
    for (const x of list) assert.ok(`${prefix}${x}` in dicts.gu, `${prefix}${x}`);
  }
});

test('i18n: placeholders stay identical across languages', () => {
  const ph = (s) => (String(s).match(/\{[a-z]+\}/g) || []).sort().join(',');
  for (const k of Object.keys(dicts.gu)) {
    for (const l of ['hi', 'en']) assert.equal(ph(dicts[l][k]), ph(dicts.gu[k]), `${l}:${k}`);
  }
});
