import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCALES,
  localeFor,
  formatDate,
  formatTime,
  formatDateTime,
  formatNumber,
} from '../js/locale.js';

const LANGS = ['gu', 'hi', 'bn', 'ta', 'te', 'mr', 'kn', 'ml', 'pa', 'or', 'en'];
const ISO = '2026-03-14T09:05:00Z'; // 14 March 2026

test('LOCALES covers all 11 languages with BCP-47 tags', () => {
  assert.deepEqual(Object.keys(LOCALES).sort(), [...LANGS].sort());
  for (const lang of LANGS) {
    assert.match(LOCALES[lang], /^[a-z]{2}-[A-Z]{2}$/);
    assert.equal(LOCALES[lang], `${lang}-IN`);
  }
  assert.equal(LOCALES.or, 'or-IN', 'Odia must be or-IN for Intl, not od-IN');
});

test('localeFor returns the BCP-47 locale for every language', () => {
  for (const lang of LANGS) assert.equal(localeFor(lang), `${lang}-IN`);
  assert.equal(localeFor('gu'), 'gu-IN');
  assert.equal(localeFor('ta'), 'ta-IN');
});

test('localeFor accepts full tags, casing, whitespace and aliases', () => {
  assert.equal(localeFor('HI-in'), 'hi-IN');
  assert.equal(localeFor('  bn_IN '), 'bn-IN');
  assert.equal(localeFor('gu-IN'), 'gu-IN');
  assert.equal(localeFor('od'), 'or-IN', 'Sarvam API code od maps to Intl or-IN');
  assert.equal(localeFor('od-IN'), 'or-IN');
});

test('localeFor falls back to en-IN for unknown / missing input', () => {
  assert.equal(localeFor('xx'), 'en-IN');
  assert.equal(localeFor('klingon'), 'en-IN');
  assert.equal(localeFor(''), 'en-IN');
  assert.equal(localeFor(null), 'en-IN');
  assert.equal(localeFor(undefined), 'en-IN');
});

test('every language returns a non-empty localized date string', () => {
  for (const lang of LANGS) {
    const out = formatDate(ISO, lang, { timeZone: 'UTC' });
    assert.equal(typeof out, 'string');
    assert.ok(out.length > 0, `${lang} produced an empty date`);
    assert.ok(out.includes('2026') || /\d{4}/.test(out) || /[०-९০-৯]/.test(out), `${lang}: ${out}`);
  }
});

test('month-long name differs from en-IN for gu, hi, ta, bn, and all non-en languages', () => {
  const MONTH_ONLY = { year: undefined, month: 'long', day: undefined, timeZone: 'UTC' };
  const en = formatDate(ISO, 'en', MONTH_ONLY);
  assert.equal(en, 'March');
  for (const lang of ['gu', 'hi', 'ta', 'bn']) {
    const out = formatDate(ISO, lang, MONTH_ONLY);
    assert.notEqual(out, en, `${lang} month should not be English`);
    assert.notEqual(out.toLowerCase(), 'march');
  }
  // All ten non-English locales localize the month name
  for (const lang of LANGS.filter((l) => l !== 'en')) {
    const out = formatDate(ISO, lang, MONTH_ONLY);
    assert.notEqual(out.toLowerCase(), 'march', `${lang} month leaked English`);
    assert.ok(/[\u0900-\u0DFF]/.test(out), `${lang} month not in Indic script: ${out}`);
  }
});

test('formatDate localizes the day/year too (native digits where applicable)', () => {
  assert.notEqual(formatDate(ISO, 'bn', { timeZone: 'UTC' }), formatDate(ISO, 'en', { timeZone: 'UTC' }));
  assert.match(formatDate(ISO, 'bn', { timeZone: 'UTC' }), /[০-৯]/);
  assert.match(formatDate(ISO, 'mr', { timeZone: 'UTC' }), /[०-९]/);
  assert.equal(formatDate(ISO, 'en', { timeZone: 'UTC' }), '14 March 2026');
});

test('formatDate respects option overrides', () => {
  assert.equal(formatDate(ISO, 'en', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' }), '14/03/2026'); // en-IN uses dd/mm/yyyy
  assert.equal(
    formatDate(ISO, 'en', { year: undefined, month: 'short', day: 'numeric', timeZone: 'UTC' }),
    '14 Mar',
  );
  // opts merge over the defaults: passing only month keeps year + day
  assert.equal(formatDate(ISO, 'en', { month: 'short', timeZone: 'UTC' }), '14 Mar 2026');
});

test('formatTime returns a localized time string for every language', () => {
  for (const lang of LANGS) {
    const out = formatTime(ISO, lang, { timeZone: 'UTC' });
    assert.ok(out.length > 0, `${lang} produced an empty time`);
    assert.match(out, /\d{2}:\d{2}|[०-९০-৯]{2}:[०-९০-৯]{2}/, `${lang}: ${out}`);
  }
  assert.match(formatTime(ISO, 'en', { timeZone: 'UTC' }), /^09:05\s?(am|AM)$/);
});

test('formatDateTime combines date and time', () => {
  const out = formatDateTime(ISO, 'hi', { timeZone: 'UTC' });
  assert.ok(out.includes('मार्च'), out);
  assert.match(out, /\d{2}:\d{2}/);
  const en = formatDateTime(ISO, 'en', { timeZone: 'UTC' });
  assert.ok(en.includes('March') && /\d{2}:\d{2}/.test(en), en);
});

test('formatNumber uses locale grouping and native digits', () => {
  assert.equal(formatNumber(1234567.891, 'gu'), '12,34,567.891');
  assert.equal(formatNumber(1234567.891, 'en'), '12,34,567.891');
  assert.match(formatNumber(1234567.891, 'bn'), /[০-৯]/);
  assert.match(formatNumber(1234567.891, 'mr'), /[०-९]/);
  assert.equal(formatNumber(0, 'en'), '0');
  assert.equal(formatNumber(-42.5, 'en'), '-42.5');
  assert.equal(formatNumber(1234, 'en', { style: 'percent', maximumFractionDigits: 0 }), '1,23,400%'); // Indian grouping
});

test('invalid / missing dates return an empty string', () => {
  for (const bad of ['not-a-date', '2026-13-45', '', null, undefined, new Date('nope')]) {
    assert.equal(formatDate(bad, 'en'), '');
    assert.equal(formatTime(bad, 'en'), '');
    assert.equal(formatDateTime(bad, 'en'), '');
  }
  assert.equal(formatDate('not-a-date', 'gu'), '');
});

test('invalid numbers return an empty string', () => {
  assert.equal(formatNumber(NaN, 'en'), '');
  assert.equal(formatNumber(Infinity, 'en'), '');
  assert.equal(formatNumber('abc', 'en'), '');
  assert.equal(formatNumber(null, 'en'), '');
});

test('unknown language falls back to en-IN formatting', () => {
  assert.equal(formatDate(ISO, 'xx', { timeZone: 'UTC' }), formatDate(ISO, 'en', { timeZone: 'UTC' }));
  assert.equal(formatNumber(1234567.891, 'xx'), formatNumber(1234567.891, 'en'));
  assert.equal(formatDate(ISO, '', { timeZone: 'UTC' }), formatDate(ISO, 'en', { timeZone: 'UTC' }));
});

test('accepts Date objects and numeric timestamps as well as ISO strings', () => {
  const d = new Date(ISO);
  assert.equal(formatDate(d, 'en', { timeZone: 'UTC' }), formatDate(ISO, 'en', { timeZone: 'UTC' }));
  assert.equal(formatDate(d.getTime(), 'en', { timeZone: 'UTC' }), formatDate(ISO, 'en', { timeZone: 'UTC' }));
});
