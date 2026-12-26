import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('licence: LICENSE is the DailySarvam Public Fork & Attribution Licence v1.0', () => {
  const s = read('LICENSE');
  assert.match(s, /DAILYSARVAM PUBLIC FORK & ATTRIBUTION LICENCE/);
  assert.match(s, /VERSION 1\.0/);
  assert.match(s, /Copyright © 2026 Krish Sangani/);
  assert.match(s, /github\.com\/krishsangani8628\/DailySarvam_DS/);
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
    assert.match(s, new RegExp(`^${n}\\. `, 'm'), `section ${n}`);
  }
});

test('licence: ownership documents exist and name Krish Sangani', () => {
  for (const f of ['COPYRIGHT.md', 'NOTICE.md', 'CONTRIBUTORS.md', 'THIRD_PARTY_NOTICES.md']) {
    const s = read(f);
    assert.match(s, /Krish Sangani/, f);
  }
  assert.match(read('COPYRIGHT.md'), /Copyright Act, 1957/);
  assert.match(read('NOTICE.md'), /Original Repository: https:\/\/github\.com\/krishsangani8628\/DailySarvam_DS/);
});

test('licence: every original source file carries the copyright header', () => {
  const files = [
    ...fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js')).map((f) => `js/${f}`),
    ...fs.readdirSync(path.join(root, 'css')).map((f) => `css/${f}`),
    'api/sarvam-proxy.js', 'api/vendor_search.py', 'service-worker.js',
    ...fs.readdirSync(root).filter((f) => f.endsWith('.html'))
  ];
  for (const f of files) {
    assert.match(read(f).slice(0, 500), /Copyright \(c\) 2026 Krish Sangani/, f);
  }
});

test('licence: README points to the licence and keeps the copyright footer last', () => {
  const s = read('README.md');
  assert.match(s, /DailySarvam Public Fork & Attribution Licence v1\.0/);
  assert.ok(s.trimEnd().endsWith('endorsement by Krish Sangani.'), 'README footer must stay last');
  assert.match(read('package.json'), /"license": "SEE LICENSE IN LICENSE"/);
});
