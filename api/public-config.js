/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — public browser runtime config endpoint (Vercel serverless function).
// Reads ONLY public client-safe Supabase settings (SUPABASE_URL, SUPABASE_ANON_KEY)
// and non-secret app defaults from server environment variables so js/config.js never
// needs hardcoded keys committed to the repository.

const SUPABASE_URL_RE = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i;
const ALLOWED_LANGS = ['gu', 'hi', 'bn', 'ta', 'te', 'mr', 'kn', 'ml', 'pa', 'or', 'en'];

/**
 * Extracts and validates browser-safe configuration from server environment variables.
 * Never reads or returns private server secrets.
 */
export function readPublicConfig(env = process.env) {
  const url = String((env && env.SUPABASE_URL) || '').trim().replace(/\/+$/, '');
  const anonKey = String((env && env.SUPABASE_ANON_KEY) || '').trim();
  const configured =
    SUPABASE_URL_RE.test(url) &&
    anonKey.length > 20 &&
    !anonKey.startsWith('YOUR_');

  const rawQuota = Number(env && env.QUOTA_PER_DAY);
  const quotaPerDay = Number.isFinite(rawQuota) && rawQuota > 0 ? Math.floor(rawQuota) : 50;

  const rawLang = String((env && env.DEFAULT_LANG) || '').trim().toLowerCase();
  const defaultLang = ALLOWED_LANGS.includes(rawLang) ? rawLang : 'en';

  if (!configured) {
    return { configured: false, quotaPerDay, defaultLang };
  }
  return {
    configured: true,
    supabaseUrl: url,
    supabaseAnonKey: anonKey,
    quotaPerDay,
    defaultLang
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }));
    return;
  }
  res.statusCode = 200;
  res.end(JSON.stringify(readPublicConfig(process.env)));
}

