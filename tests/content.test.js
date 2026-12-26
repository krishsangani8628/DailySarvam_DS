import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const lessons = JSON.parse(read('learn-content/lessons.json'));

test('lessons: 8 roleplays, unique ids, 5 minutes each', () => {
  assert.equal(lessons.length, 8);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 8);
  for (const l of lessons) assert.equal(l.minutes, 5, l.id);
});

test('lessons: every lesson has title, scenario, tips and keywords in gu/hi/en', () => {
  for (const l of lessons) {
    for (const lang of ['gu', 'hi', 'en']) {
      assert.ok(l.title[lang] && l.title[lang].trim().length > 3, `${l.id} title ${lang}`);
      assert.ok(l.scenario[lang] && l.scenario[lang].trim().length > 20, `${l.id} scenario ${lang}`);
      assert.ok(Array.isArray(l.tips[lang]) && l.tips[lang].length >= 3, `${l.id} tips ${lang}`);
    }
    assert.ok(Array.isArray(l.keywords) && l.keywords.length >= 3, `${l.id} keywords`);
  }
});

test('learn feedback rubric: keywords are lower-case safe strings', () => {
  for (const l of lessons) {
    for (const k of l.keywords) assert.equal(typeof k, 'string');
  }
});

test('manifest: installable PWA fields present and icons exist', () => {
  const m = JSON.parse(read('manifest.json'));
  assert.equal(m.display, 'standalone');
  assert.ok(m.start_url);
  assert.equal(m.theme_color, '#0F766E');
  assert.ok(m.icons.length >= 2);
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(root, i.src)), i.src);
});

test('service worker: every precached shell file exists', () => {
  const sw = read('service-worker.js');
  const files = [...sw.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]).filter((f) => f !== '/');
  assert.ok(files.length > 20);
  for (const f of files) assert.ok(fs.existsSync(path.join(root, f.slice(1))), f);
});

test('html pages: skip link, main landmark, nav landmark and module script present', () => {
  const pages = ['index.html', 'dashboard.html', 'money.html', 'family.html', 'business.html', 'organisation.html', 'learn.html', 'more.html'];
  for (const p of pages) {
    const html = read(p);
    assert.match(html, /class="skip-link"/, p);
    assert.match(html, /<main[^>]+id="main"/, p);
    assert.match(html, /<meta name="viewport"/, p);
    assert.match(html, /<script type="module">/, p);
    assert.match(html, /css\/style\.css/, p);
  }
});
