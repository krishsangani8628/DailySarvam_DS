import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const langs = fs.readdirSync(path.join(root, 'i18n')).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
const dicts = Object.fromEntries(langs.map((l) => [l, JSON.parse(read(`i18n/${l}.json`))]));

test('i18n: all languages carry the same keys and every value is a non-empty string', () => {
  const guKeys = Object.keys(dicts.gu).sort();
  assert.ok(langs.length >= 11, `expected at least 11 languages, saw ${langs.length}`);
  for (const l of langs) assert.deepEqual(Object.keys(dicts[l]).sort(), guKeys, l);
  for (const l of langs) {
    for (const [k, v] of Object.entries(dicts[l])) {
      assert.equal(typeof v, 'string', `${l}:${k}`);
      assert.ok(v.trim().length > 0, `${l}:${k}`);
    }
  }
});

test('i18n: every language in config.js LANGS has a file, a name and a BCP-47 voice code', async () => {
  const { LANGS, LANG_NAMES, LANG_BCP } = await import('../js/config.js');
  const indian = LANGS.filter((l) => l !== 'en');
  assert.ok(indian.length >= 10, `expected 10 Indian languages, saw ${indian.length}`);
  for (const l of LANGS) {
    assert.ok(fs.existsSync(path.join(root, `i18n/${l}.json`)), `i18n/${l}.json missing`);
    assert.ok(LANG_NAMES[l], `LANG_NAMES.${l} missing`);
    assert.match(LANG_BCP[l] || '', /^[a-z]{2}-IN$/, `LANG_BCP.${l}`);
  }
  assert.equal(LANG_BCP.or, 'od-IN'); // Sarvam uses od-IN for Odia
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
    for (const l of langs) assert.equal(ph(dicts[l][k]), ph(dicts.gu[k]), `${l}:${k}`);
  }
});
