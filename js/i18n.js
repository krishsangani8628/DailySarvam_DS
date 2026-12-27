/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — tiny i18n loader. Default: English (India) + 10 Indian languages.
import { CONFIG, LANGS } from './config.js';

const dict = {};
let lang = 'en';

function stored() {
  try { return localStorage.getItem('ds_lang'); } catch { return null; }
}

export function getLang() { return lang; }

export async function loadLang(l) {
  if (!LANGS.includes(l)) l = CONFIG.DEFAULT_LANG;
  if (dict[l]) return dict[l];
  try {
    const res = await fetch(`i18n/${l}.json`, { cache: 'no-cache' });
    dict[l] = await res.json();
  } catch {
    dict[l] = {};
  }
  return dict[l];
}

export async function initI18n() {
  const saved = stored();
  lang = LANGS.includes(saved) ? saved : CONFIG.DEFAULT_LANG;
  await loadLang('en');
  if (lang !== 'en') await loadLang(lang);
  applyI18n();
  return lang;
}

export function t(key, vars) {
  const table = dict[lang] || {};
  const fallback = dict.en || dict.gu || {};
  let s = table[key];
  if (s === undefined) s = fallback[key];
  if (s === undefined) s = key;
  if (vars) {
    for (const k of Object.keys(vars)) s = s.replaceAll(`{${k}}`, String(vars[k]));
  }
  return s;
}

export async function setLang(l) {
  if (!LANGS.includes(l)) return;
  lang = l;
  try { localStorage.setItem('ds_lang', l); } catch { /* ignore */ }
  await loadLang(l);
  applyI18n();
  document.dispatchEvent(new CustomEvent('ds:lang', { detail: l }));
}

export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  root.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
}
