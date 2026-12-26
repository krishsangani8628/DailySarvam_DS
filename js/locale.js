/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
/**
 * locale.js — pure, dependency-free, locale-aware date / time / number formatting.
 *
 * Supported languages (js/config.js LANGS):
 *   gu, hi, bn, ta, te, mr, kn, ml, pa, or, en
 *
 * NOTE: for Intl the Odia locale is 'or-IN'. 'od-IN' is the Sarvam API (Saaras/Bulbul)
 * code and is NOT a valid Intl locale — localeFor('od') / localeFor('od-IN') maps to 'or-IN'.
 */

/** Language code → BCP-47 locale used by Intl. */
export const LOCALES = Object.freeze({
  gu: 'gu-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  en: 'en-IN',
});

/** Fallback locale when a language is unknown / missing. */
export const DEFAULT_LOCALE = 'en-IN';

/** Extra aliases accepted by localeFor (e.g. Sarvam's 'od'). */
const ALIASES = Object.freeze({ od: 'or', ory: 'or' });

/**
 * Resolve a language code (or full tag) to a BCP-47 locale for Intl.
 * Unknown / empty input falls back to 'en-IN'.
 *
 * @param {string} lang e.g. 'gu', 'gu-IN', 'od', 'en-US'
 * @returns {string} e.g. 'gu-IN'
 */
export function localeFor(lang) {
  const raw = String(lang == null ? '' : lang).trim().toLowerCase();
  if (!raw) return DEFAULT_LOCALE;
  const base = raw.split(/[-_]/)[0];
  const key = ALIASES[base] || base;
  return LOCALES[key] || DEFAULT_LOCALE;
}

/** Coerce an ISO string / Date / timestamp to a valid Date, or null. */
function toDate(iso) {
  if (iso == null || iso === '') return null;
  const d = iso instanceof Date ? new Date(iso.getTime()) : new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function format(iso, lang, defaults, opts) {
  const d = toDate(iso);
  if (!d) return '';
  const options = { ...defaults, ...(opts || {}) };
  try {
    return new Intl.DateTimeFormat(localeFor(lang), options).format(d);
  } catch {
    return '';
  }
}

const DATE_OPTS = { year: 'numeric', month: 'long', day: 'numeric' };
const TIME_OPTS = { hour: '2-digit', minute: '2-digit' };

/**
 * Localized date, e.g. formatDate('2026-03-14T09:05:00Z', 'gu') → '14 માર્ચ, 2026'.
 * Invalid / missing date → ''.
 *
 * @param {string|Date} iso
 * @param {string} lang
 * @param {Intl.DateTimeFormatOptions} [opts] overrides, e.g. { month: 'short', timeZone: 'Asia/Kolkata' }
 * @returns {string}
 */
export function formatDate(iso, lang, opts) {
  return format(iso, lang, DATE_OPTS, opts);
}

/**
 * Localized time (24h clock), e.g. formatTime('2026-03-14T09:05:00Z', 'hi') → '02:35 pm'.
 * Invalid / missing date → ''.
 *
 * @param {string|Date} iso
 * @param {string} lang
 * @param {Intl.DateTimeFormatOptions} [opts]
 * @returns {string}
 */
export function formatTime(iso, lang, opts) {
  return format(iso, lang, TIME_OPTS, opts);
}

/**
 * Localized date + time.
 * Invalid / missing date → ''.
 *
 * @param {string|Date} iso
 * @param {string} lang
 * @param {Intl.DateTimeFormatOptions} [opts]
 * @returns {string}
 */
export function formatDateTime(iso, lang, opts) {
  return format(iso, lang, { ...DATE_OPTS, ...TIME_OPTS }, opts);
}

/**
 * Localized number (grouping / native digits per locale),
 * e.g. formatNumber(1234567.891, 'gu') → '12,34,567.891'.
 * Non-finite or non-numeric input → ''.
 *
 * @param {number|string} n
 * @param {string} lang
 * @param {Intl.NumberFormatOptions} [opts]
 * @returns {string}
 */
export function formatNumber(n, lang, opts) {
  if (n == null || n === '') return '';
  const num = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(num)) return '';
  try {
    return new Intl.NumberFormat(localeFor(lang), opts || undefined).format(num);
  } catch {
    return '';
  }
}

export default {
  LOCALES,
  DEFAULT_LOCALE,
  localeFor,
  formatDate,
  formatTime,
  formatDateTime,
  formatNumber,
};
