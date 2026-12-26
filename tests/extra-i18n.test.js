// Extra i18n consistency tests for DailySarvam.
// Read-only: this file only reads i18n/*.json and js/config.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(fileURLToPath(import.meta.url), '..', '..');
const i18nDir = path.join(root, 'i18n');

const EXPECTED = ['gu', 'hi', 'bn', 'ta', 'te', 'mr', 'kn', 'ml', 'pa', 'or', 'en'];
const MIN_KEYS = 241;

const files = fs
  .readdirSync(i18nDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''))
  .sort();

const dicts = {};
for (const l of files) {
  dicts[l] = JSON.parse(fs.readFileSync(path.join(i18nDir, `${l}.json`), 'utf8'));
}

const config = await import(pathToFileURL(path.join(root, 'js', 'config.js')).href);
const { LANGS, LANG_NAMES, LANG_BCP } = config;

const placeholdersOf = (s) => (String(s).match(/\{[a-z]+\}/g) || []).sort();

test('extra-i18n: all 11 language files exist on disk', () => {
  assert.equal(files.length, EXPECTED.length, `expected ${EXPECTED.length} i18n files, saw ${files.length}: ${files}`);
  assert.deepEqual(files, [...EXPECTED].sort());
});

test('extra-i18n: every file has an identical key set (241+ keys)', () => {
  const guKeys = Object.keys(dicts.gu).sort();
  assert.ok(guKeys.length >= MIN_KEYS, `gu.json has only ${guKeys.length} keys, expected >= ${MIN_KEYS}`);
  for (const l of files) {
    const keys = Object.keys(dicts[l]).sort();
    assert.ok(keys.length >= MIN_KEYS, `${l}.json has only ${keys.length} keys`);
    assert.deepEqual(keys, guKeys, `${l}.json key set differs from gu.json`);
  }
});

test('extra-i18n: no language has a missing or extra key relative to gu.json', () => {
  const guSet = new Set(Object.keys(dicts.gu));
  for (const l of files) {
    const set = new Set(Object.keys(dicts[l]));
    const missing = [...guSet].filter((k) => !set.has(k));
    const extra = [...set].filter((k) => !guSet.has(k));
    assert.deepEqual(missing, [], `${l}.json missing keys: ${missing.join(', ')}`);
    assert.deepEqual(extra, [], `${l}.json extra keys: ${extra.join(', ')}`);
  }
});

test('extra-i18n: no value is empty, whitespace-only or non-string', () => {
  for (const l of files) {
    for (const [k, v] of Object.entries(dicts[l])) {
      assert.equal(typeof v, 'string', `${l}.json:${k} is ${typeof v}, expected string`);
      assert.ok(v.trim().length > 0, `${l}.json:${k} is empty`);
    }
  }
});

test('extra-i18n: placeholder sets match gu.json for every key in every language', () => {
  for (const l of files) {
    for (const [k, guVal] of Object.entries(dicts.gu)) {
      const expected = placeholdersOf(guVal);
      const actual = placeholdersOf(dicts[l][k]);
      assert.deepEqual(actual, expected, `${l}.json:${k} placeholders [${actual}] != gu [${expected}]`);
    }
  }
});

test('extra-i18n: the named placeholders {pct}, {amt} and {email} exist in gu.json and match everywhere', () => {
  const guText = JSON.stringify(dicts.gu);
  for (const ph of ['{pct}', '{amt}', '{email}']) {
    assert.ok(guText.includes(ph), `gu.json is missing the placeholder ${ph}`);
  }
  for (const l of files) {
    for (const [k, guVal] of Object.entries(dicts.gu)) {
      const named = placeholdersOf(guVal).filter((p) => ['{pct}', '{amt}', '{email}'].includes(p));
      if (named.length === 0) continue;
      const actual = placeholdersOf(dicts[l][k]);
      assert.deepEqual(actual, placeholdersOf(guVal), `${l}.json:${k} named placeholders mismatch`);
    }
  }
  // Sanity: the known keys carrying those placeholders
  assert.ok(placeholdersOf(dicts.gu.money_budget_used).includes('{pct}'));
  assert.ok(placeholdersOf(dicts.gu.money_over_budget).includes('{amt}'));
  assert.ok(placeholdersOf(dicts.gu.signed_in_as).includes('{email}'));
});

test('extra-i18n: LANGS matches the i18n files on disk exactly', () => {
  assert.ok(Array.isArray(LANGS), 'LANGS is not an array');
  assert.equal(LANGS.length, EXPECTED.length, `LANGS has ${LANGS.length} entries`);
  assert.deepEqual([...LANGS].sort(), files, 'LANGS does not match i18n/*.json on disk');
  for (const l of LANGS) {
    assert.ok(fs.existsSync(path.join(i18nDir, `${l}.json`)), `i18n/${l}.json missing for LANGS entry ${l}`);
  }
  assert.equal(new Set(LANGS).size, LANGS.length, 'LANGS has duplicates');
});

test('extra-i18n: LANG_NAMES has a non-empty native name for every language', () => {
  for (const l of LANGS) {
    const name = LANG_NAMES[l];
    assert.equal(typeof name, 'string', `LANG_NAMES.${l} missing or not a string`);
    assert.ok(name.trim().length > 0, `LANG_NAMES.${l} is empty`);
  }
  assert.deepEqual(Object.keys(LANG_NAMES).sort(), [...LANGS].sort(), 'LANG_NAMES keys differ from LANGS');
});

test('extra-i18n: LANG_BCP covers every language with a valid xx-IN code', () => {
  for (const l of LANGS) {
    assert.equal(typeof LANG_BCP[l], 'string', `LANG_BCP.${l} missing`);
    assert.match(LANG_BCP[l], /^[a-z]{2}-IN$/, `LANG_BCP.${l} = ${LANG_BCP[l]} is not a valid BCP-47 Indian code`);
  }
  assert.deepEqual(Object.keys(LANG_BCP).sort(), [...LANGS].sort(), 'LANG_BCP keys differ from LANGS');
});

test('extra-i18n: Odia maps to od-IN in LANG_BCP', () => {
  assert.ok(LANGS.includes('or'), 'or is not in LANGS');
  assert.equal(LANG_BCP.or, 'od-IN', 'Odia must map to od-IN for the Sarvam API');
  for (const l of LANGS) {
    if (l === 'or') continue;
    assert.equal(LANG_BCP[l], `${l}-IN`, `LANG_BCP.${l} should be ${l}-IN`);
  }
});

test('extra-i18n: every language has a non-empty landing_title', () => {
  for (const l of files) {
    const v = dicts[l].landing_title;
    assert.equal(typeof v, 'string', `${l}.json:landing_title missing`);
    assert.ok(v.trim().length > 0, `${l}.json:landing_title is empty`);
  }
});

test('extra-i18n: every language has a non-empty nav_mic', () => {
  for (const l of files) {
    const v = dicts[l].nav_mic;
    assert.equal(typeof v, 'string', `${l}.json:nav_mic missing`);
    assert.ok(v.trim().length > 0, `${l}.json:nav_mic is empty`);
  }
});

test('extra-i18n: no key is left untranslated as an empty placeholder token or bare key name', () => {
  for (const l of files) {
    for (const [k, v] of Object.entries(dicts[l])) {
      assert.notEqual(v.trim(), k, `${l}.json:${k} still holds its own key name`);
      assert.notEqual(v.trim().toUpperCase(), 'TODO', `${l}.json:${k} is a TODO marker`);
      assert.notEqual(v.trim(), 'undefined', `${l}.json:${k} is "undefined"`);
      assert.notEqual(v.trim(), 'null', `${l}.json:${k} is "null"`);
    }
  }
});
