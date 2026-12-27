/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — public browser config.
// Fill these two public values from Supabase → Project Settings → API.
// NEVER put the service_role key or SARVAM_API_KEY in this file — SARVAM_API_KEY
// lives only in Vercel env and is read only by api/sarvam-proxy.js.
export const CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',
  API_BASE: '',            // same-origin Vercel function → /api/sarvam-proxy
  QUOTA_PER_DAY: 50,
  DEFAULT_LANG: 'en'
};

// English (India) + 10 Indian languages. Order = order in the language picker.
export const LANGS = ['en', 'gu', 'hi', 'bn', 'ta', 'te', 'mr', 'kn', 'ml', 'pa', 'or'];
export const LANG_NAMES = {
  en: 'English (India)',
  gu: 'ગુજરાતી', hi: 'हिंदी', bn: 'বাংলা', ta: 'தமிழ்', te: 'తెలుగు', mr: 'मराठी',
  kn: 'ಕನ್ನಡ', ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', or: 'ଓଡ଼ିଆ'
};
// BCP-47 codes used by Saaras (STT) and Bulbul (TTS). Odia is od-IN in the Sarvam API.
export const LANG_BCP = {
  gu: 'gu-IN', hi: 'hi-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN',
  kn: 'kn-IN', ml: 'ml-IN', pa: 'pa-IN', or: 'od-IN', en: 'en-IN'
};

export function isValidSupabaseConfig(url, key) {
  const u = String(url || '').trim().replace(/\/+$/, '');
  const k = String(key || '').trim();
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(u) && k.length > 20 && !k.startsWith('YOUR_');
}

export function supabaseConfigured() {
  return isValidSupabaseConfig(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

let runtimeConfigPromise = null;

/**
 * Applies validated runtime config returned by /api/public-config onto CONFIG.
 */
export function applyRuntimeConfig(data) {
  if (!data || typeof data !== 'object') return false;
  if (Number.isFinite(Number(data.quotaPerDay)) && Number(data.quotaPerDay) > 0) {
    CONFIG.QUOTA_PER_DAY = Math.floor(Number(data.quotaPerDay));
  }
  if (typeof data.defaultLang === 'string' && LANGS.includes(data.defaultLang)) {
    CONFIG.DEFAULT_LANG = data.defaultLang;
  }
  if (isValidSupabaseConfig(data.supabaseUrl, data.supabaseAnonKey)) {
    CONFIG.SUPABASE_URL = String(data.supabaseUrl).trim().replace(/\/+$/, '');
    CONFIG.SUPABASE_ANON_KEY = String(data.supabaseAnonKey).trim();
    return true;
  }
  return false;
}

/**
 * Loads public Supabase config from /api/public-config when running over HTTP(S).
 * Safe no-op in Node tests, file:// contexts, and static hosts (e.g. GitHub Pages demo mode).
 */
export function loadRuntimeConfig(fetchFn) {
  if (supabaseConfigured()) return Promise.resolve(CONFIG);
  const customFetch = typeof fetchFn === 'function';
  if (!customFetch) {
    if (typeof window === 'undefined' || !window.location || !/^https?:$/.test(window.location.protocol)) {
      return Promise.resolve(CONFIG);
    }
    if (runtimeConfigPromise) return runtimeConfigPromise;
  }
  const doFetch = customFetch ? fetchFn : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  if (!doFetch) return Promise.resolve(CONFIG);

  const p = doFetch(`${CONFIG.API_BASE}/api/public-config`, { cache: 'no-store' })
    .then((res) => (res && res.ok ? res.json() : null))
    .then((data) => { applyRuntimeConfig(data); return CONFIG; })
    .catch(() => CONFIG);

  if (!customFetch) runtimeConfigPromise = p;
  return p;
}

export function resetRuntimeConfigForTest() {
  runtimeConfigPromise = null;
}
