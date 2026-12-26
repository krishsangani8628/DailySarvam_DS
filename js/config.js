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
  DEFAULT_LANG: 'gu'
};

// 10 Indian languages + English. Order = order in the language picker.
export const LANGS = ['gu', 'hi', 'bn', 'ta', 'te', 'mr', 'kn', 'ml', 'pa', 'or', 'en'];
export const LANG_NAMES = {
  gu: 'ગુજરાતી', hi: 'हिंदी', bn: 'বাংলা', ta: 'தமிழ்', te: 'తెలుగు', mr: 'मराठी',
  kn: 'ಕನ್ನಡ', ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', or: 'ଓଡ଼ିଆ', en: 'English'
};
// BCP-47 codes used by Saaras (STT) and Bulbul (TTS). Odia is od-IN in the Sarvam API.
export const LANG_BCP = {
  gu: 'gu-IN', hi: 'hi-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN',
  kn: 'kn-IN', ml: 'ml-IN', pa: 'pa-IN', or: 'od-IN', en: 'en-IN'
};

export function supabaseConfigured() {
  const u = String(CONFIG.SUPABASE_URL || '');
  const k = String(CONFIG.SUPABASE_ANON_KEY || '');
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(u) && k.length > 20 && !k.startsWith('YOUR_');
}
