/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Sarvam API proxy (Vercel serverless function, Node 20 runtime).
//
// Env (Vercel dashboard → Settings → Environment Variables, server-side only):
//   SARVAM_API_KEY     — Sarvam API key. NEVER in the repo, NEVER sent to the browser.
//   SUPABASE_URL       — https://<project>.supabase.co
//   SUPABASE_ANON_KEY  — public anon key (used with the caller's JWT: /auth/v1/user + the quota RPC)
//
// Flow: Authorization: Bearer <supabase JWT> → verify user → per-user daily quota (api_usage,
//       charged by the SECURITY DEFINER RPC consume_api_call) → size limit → Sarvam call → masked error.

export const ALLOWED_ACTIONS = ['stt', 'extract', 'tts', 'translate', 'feedback', 'draft', 'embed'];
export const QUOTA_PER_DAY = 50;
export const MAX_TEXT = 4000;
export const MAX_TTS_TEXT = 2500;
export const MAX_AUDIO_B64 = 2 * 1024 * 1024; // 2 MB base64 ≈ 30 s of speech
export const MAX_BODY_CHARS = 3 * 1024 * 1024;

const SARVAM_BASE = 'https://api.sarvam.ai';
const STT_MODEL = 'saaras:v4';
const CHAT_MODEL = 'sarvam-105b';
const CHAT_CONV_MODEL = 'sarvam-105b-conversations';   // conversational tasks (learn roleplay)
const TTS_MODEL = 'bulbul:v3';
const TTS_SPEAKER = 'shubh';
const TRANSLATE_MODEL = 'mayura:v1';
const TRANSLATE_FORMAL_MODEL = 'sarvam-translate:v1';   // 22 Indian languages, formal mode only
const EMBED_MODEL = 'embeddinggemma-2';

export function evaluateQuota(used, limit = QUOTA_PER_DAY) {
  const u = Number.isFinite(Number(used)) ? Number(used) : 0;
  const lim = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Number(limit) : QUOTA_PER_DAY;
  return { allowed: u < lim, used: u, limit: lim, remaining: Math.max(lim - u, 0) };
}

export function clampText(text, max = MAX_TEXT) {
  if (typeof text !== 'string') return '';
  return text.replace(/\u0000/g, '').slice(0, max).trim();
}

export function isAllowedAction(action) {
  return typeof action === 'string' && ALLOWED_ACTIONS.includes(action);
}

export function maskError(status) {
  const s = Number(status) || 0;
  if (s === 401 || s === 403) return 'SARVAM_AUTH_FAILED';
  if (s === 402 || s === 429) return 'SARVAM_QUOTA_EXCEEDED';
  if (s === 400 || s === 422) return 'SARVAM_BAD_REQUEST';
  return 'SARVAM_UNAVAILABLE';
}

export function istDayString(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
  return ist.toISOString().slice(0, 10);
}

export function parseExtractJson(content) {
  if (typeof content !== 'string') return [];
  let s = content.trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  const arrA = s.indexOf('[');
  const arrB = s.lastIndexOf(']');
  let obj = null;
  if (a !== -1 && b > a) { try { obj = JSON.parse(s.slice(a, b + 1)); } catch { /* next */ } }
  if (obj === null && arrA !== -1 && arrB > arrA) { try { obj = JSON.parse(s.slice(arrA, arrB + 1)); } catch { return []; } }
  if (obj === null) return [];
  const arr = Array.isArray(obj) ? obj
    : Array.isArray(obj.items) ? obj.items
      : Array.isArray(obj.commitments) ? obj.commitments : [];
  const KINDS = ['task', 'expense', 'payment', 'practice'];
  return arr.filter((x) => x && typeof x === 'object').map((x) => ({
    kind: KINDS.includes(x.kind) ? x.kind : 'task',
    title: String(x.title || x.name || '').slice(0, 200),
    amount: x.amount == null || x.amount === '' || Number.isNaN(Number(x.amount)) ? null : Number(x.amount),
    person: x.person ? String(x.person).slice(0, 120) : null,
    due_at: x.due_at ? String(x.due_at).slice(0, 40) : null,
    category: x.category ? String(x.category).slice(0, 60) : null
  })).filter((x) => x.title);
}

export function buildExtractMessages(text, lang, nowIso) {
  const system = [
    'You extract everyday commitments from Indian language text (Gujarati, Hindi, English, code-mixed).',
    'Return ONLY strict JSON, no prose, no markdown: {"items":[{"kind":"task|expense|payment|practice","title":"short title in the same language as the text","amount":number|null,"person":string|null,"due_at":"ISO-8601 datetime or null","category":"food|groceries|fuel|transport|medicine|utilities|bill|other|null"}]}',
    'Rules: kind=expense when money was spent today (amount required); kind=payment when money is owed/receivable with a party or invoice; kind=task for everything else to do.',
    `Current local time is ${nowIso}. Resolve relative words (કાલે, આજે, સવારે, સાંજે, tomorrow, today) against this time and return absolute ISO datetimes.`,
    'Split one sentence into as many items as it holds. Never invent an amount, person or date that is not in the text.'
  ].join(' ');
  return [
    { role: 'system', content: system },
    { role: 'user', content: `Language: ${lang || 'gu'}. Text: ${text}` }
  ];
}

// Embeddings API needs one prefix per text: documents use "title: none | text: ".
export function buildEmbedInputs(texts) {
  const arr = Array.isArray(texts) ? texts : [];
  return arr.slice(0, 32)
    .map((t) => 'title: none | text: ' + clampText(String(t || ''), 2000))
    .filter((s) => s.length > 'title: none | text: '.length);
}

export function buildFeedbackMessages(scenario, transcript, lang) {
  const system = [
    'You are a friendly coach for everyday Indian-language speaking practice.',
    'Give short, specific feedback in the user language: 2 things done well, 1-2 things to improve, then a score out of 100.',
    'Return ONLY strict JSON: {"feedback":"...","score":0-100}.'
  ].join(' ');
  return [
    { role: 'system', content: system },
    { role: 'user', content: `Language: ${lang || 'gu'}\nScenario: ${scenario}\nUser said: ${transcript}` }
  ];
}

export function buildDraftMessages(payment, lang) {
  const system = [
    'You write a short, polite payment follow-up message for a small Indian business.',
    'Write in the requested language, 2-3 sentences, mention party name, invoice number if given, amount in rupees and due date.',
    'Return ONLY the message text, no subject, no quotes.'
  ].join(' ');
  return [
    { role: 'system', content: system },
    { role: 'user', content: `Language: ${lang || 'gu'}\nParty: ${payment.counterparty || ''}\nInvoice: ${payment.invoice || ''}\nAmount: ₹${payment.amount || 0}\nDue: ${payment.due || ''}` }
  ];
}

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function supabaseFetch(url, anonKey, token, path, init = {}) {
  const res = await fetch(`${url}${path}`, {
    ...init,
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {})
    }
  });
  return res;
}

export function quotaFromRow(row, limit = QUOTA_PER_DAY) {
  const r = Array.isArray(row) ? row[0] : row;
  const used = Number(r && r.used) || 0;
  const rawLim = Number(r && r.lim);
  const lim = Number.isFinite(rawLim) && rawLim > 0 ? rawLim : (Number(limit) > 0 ? Number(limit) : QUOTA_PER_DAY);
  return { allowed: !!(r && r.allowed), used, limit: lim, remaining: Math.max(lim - used, 0) };
}
// Charge one call atomically in Postgres (migration 0005): no client write, no race, fails closed.
async function consumeApiCall(url, anonKey, token, limit = QUOTA_PER_DAY) {
  try {
    const res = await supabaseFetch(url, anonKey, token, '/rest/v1/rpc/consume_api_call', {
      method: 'POST',
      body: JSON.stringify({ p_limit: limit })
    });
    if (!res.ok) return { allowed: false, used: limit, limit, remaining: 0 };
    return quotaFromRow(await res.json(), limit);
  } catch { return { allowed: false, used: limit, limit, remaining: 0 }; }
}

async function sarvamFetch(path, apiKey, init) {
  return fetch(`${SARVAM_BASE}${path}`, {
    ...init,
    headers: { 'api-subscription-key': apiKey, ...(init.headers || {}) }
  });
}

async function chat(apiKey, messages, maxTokens = 900, model = CHAT_MODEL) {
  const body = { model, messages, temperature: 0.2, max_tokens: maxTokens };
  if (model === CHAT_MODEL) body.reasoning_effort = 'low';   // conversations model has no reasoning
  const res = await sarvamFetch('/v1/chat/completions', apiKey, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw Object.assign(new Error('SARVAM'), { status: res.status });
  const data = await res.json();
  return (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
  const SARVAM_API_KEY = process.env.SARVAM_API_KEY;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SARVAM_API_KEY) {
    console.error('sarvam-proxy: missing env');
    return json(res, 500, { error: 'SERVER_NOT_CONFIGURED' });
  }

  // 1) auth — Supabase JWT required, unauthenticated = 401
  const auth = req.headers.authorization || req.headers.Authorization || '';
  const token = typeof auth === 'string' && auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return json(res, 401, { error: 'UNAUTHENTICATED' });

  let user;
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
    });
    if (!r.ok) return json(res, 401, { error: 'UNAUTHENTICATED' });
    user = await r.json();
  } catch {
    return json(res, 502, { error: 'AUTH_UNAVAILABLE' });
  }
  if (!user || !user.id) return json(res, 401, { error: 'UNAUTHENTICATED' });

  // 2) body + input size limit
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return json(res, 400, { error: 'BAD_JSON' }); } }
  if (!body || typeof body !== 'object') return json(res, 400, { error: 'BAD_REQUEST' });
  try { if (JSON.stringify(body).length > MAX_BODY_CHARS) return json(res, 413, { error: 'PAYLOAD_TOO_LARGE' }); } catch { return json(res, 400, { error: 'BAD_REQUEST' }); }

  const action = body.action;
  if (!isAllowedAction(action)) return json(res, 400, { error: 'UNKNOWN_ACTION' });

  // 3) quota — per user per day (IST day). Migration 0005 moved the counter behind a
  //    SECURITY DEFINER RPC so the caller's JWT can no longer reset api_usage; this charges
  //    the call atomically and fails closed (429) if the RPC is unreachable.
  const quota = await consumeApiCall(SUPABASE_URL, SUPABASE_ANON_KEY, token, QUOTA_PER_DAY);
  if (!quota.allowed) return json(res, 429, { error: 'QUOTA_EXCEEDED', limit: quota.limit });

  try {
    let out;
    if (action === 'stt') {
      const audio = typeof body.audio_base64 === 'string' ? body.audio_base64 : '';
      if (!audio) return json(res, 400, { error: 'AUDIO_REQUIRED' });
      if (audio.length > MAX_AUDIO_B64) return json(res, 413, { error: 'AUDIO_TOO_LARGE' });
      const mime = /^audio\/[a-z0-9.+-]+$/i.test(String(body.mime || '')) ? body.mime : 'audio/webm';
      const buf = Buffer.from(audio, 'base64');
      const form = new FormData();
      form.append('file', new Blob([buf], { type: mime }), 'voice.webm');
      form.append('model', STT_MODEL);
      form.append('language_code', /^[a-z]{2}-IN$/.test(String(body.language_code || '')) ? body.language_code : 'gu-IN');
      form.append('mode', 'transcribe');
      const r = await sarvamFetch('/speech-to-text', SARVAM_API_KEY, { method: 'POST', body: form });
      if (!r.ok) throw Object.assign(new Error('SARVAM'), { status: r.status });
      const data = await r.json();
      out = { transcript: String(data.transcript || '').slice(0, MAX_TEXT) };
    } else if (action === 'extract') {
      const text = clampText(body.text, MAX_TEXT);
      if (!text) return json(res, 400, { error: 'TEXT_REQUIRED' });
      const content = await chat(SARVAM_API_KEY, buildExtractMessages(text, body.lang, new Date().toISOString()), 1200);
      out = { items: parseExtractJson(content) };
    } else if (action === 'tts') {
      const text = clampText(body.text, MAX_TTS_TEXT);
      if (!text) return json(res, 400, { error: 'TEXT_REQUIRED' });
      const r = await sarvamFetch('/text-to-speech', SARVAM_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language_code: /^[a-z]{2}-IN$/.test(String(body.language_code || '')) ? body.language_code : 'gu-IN',
          speaker: TTS_SPEAKER,
          model: TTS_MODEL
        })
      });
      if (!r.ok) throw Object.assign(new Error('SARVAM'), { status: r.status });
      const data = await r.json();
      out = { audios: Array.isArray(data.audios) ? data.audios.slice(0, 1) : [] };
    } else if (action === 'translate') {
      const input = clampText(body.text, 1000);
      if (!input) return json(res, 400, { error: 'TEXT_REQUIRED' });
      const r = await sarvamFetch('/translate', SARVAM_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          source_language_code: 'auto',
          target_language_code: /^[a-z]{2}-IN$/.test(String(body.target || '')) ? body.target : 'gu-IN',
          model: body.formal === true ? TRANSLATE_FORMAL_MODEL : TRANSLATE_MODEL
        })
      });
      if (!r.ok) throw Object.assign(new Error('SARVAM'), { status: r.status });
      const data = await r.json();
      out = { translated_text: String(data.translated_text || '') };
    } else if (action === 'feedback') {
      const transcript = clampText(body.transcript, MAX_TEXT);
      const scenario = clampText(body.scenario, 1000);
      if (!transcript) return json(res, 400, { error: 'TEXT_REQUIRED' });
      const content = await chat(SARVAM_API_KEY, buildFeedbackMessages(scenario, transcript, body.lang), 700, CHAT_CONV_MODEL);
      let parsed = null;
      try {
        const a = content.indexOf('{'); const b = content.lastIndexOf('}');
        parsed = JSON.parse(content.slice(a, b + 1));
      } catch { /* fall through */ }
      out = {
        feedback: parsed && parsed.feedback ? String(parsed.feedback).slice(0, 1500) : content.slice(0, 1500),
        score: parsed && Number.isFinite(Number(parsed.score)) ? Math.max(0, Math.min(100, Math.round(Number(parsed.score)))) : null
      };
    } else if (action === 'embed') {
      const input = buildEmbedInputs(body.texts);
      if (!input.length) return json(res, 400, { error: 'TEXT_REQUIRED' });
      const r = await sarvamFetch('/v2/embeddings', SARVAM_API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: EMBED_MODEL, input })
      });
      if (!r.ok) throw Object.assign(new Error('SARVAM'), { status: r.status });
      const data = await r.json();
      out = { vectors: (data.data || []).map((d) => d.embedding) };
    } else if (action === 'draft') {
      const payment = body.payment && typeof body.payment === 'object' ? body.payment : {};
      const content = await chat(SARVAM_API_KEY, buildDraftMessages({
        counterparty: clampText(String(payment.counterparty || ''), 120),
        invoice: clampText(String(payment.invoice || ''), 60),
        amount: Number(payment.amount) || 0,
        due: clampText(String(payment.due || ''), 40)
      }, body.lang), 400);
      out = { draft: content.slice(0, 800) };
    }

    // 4) nothing to write here: step 3 already charged this call atomically (consume_api_call).
    //    Upstream failures therefore cost quota — see the risks in docs/patches/01-quota-rls.md.
    return json(res, 200, out);
  } catch (err) {
    const status = err && err.status ? err.status : 502;
    console.error('sarvam-proxy:', action, 'status', status); // no secrets, no PII
    return json(res, 502, { error: maskError(status) });
  }
}
