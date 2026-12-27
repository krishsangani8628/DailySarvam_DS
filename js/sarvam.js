/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Sarvam API client. Every call goes through /api/sarvam-proxy.js
// (the only place the SARVAM_API_KEY lives). No key, no direct Sarvam URL here.

import { CONFIG } from './config.js';
import { getAccessToken, isLocal } from './supabase.js';

export async function proxyReady() {
  if (isLocal()) return false;
  const token = await getAccessToken();
  return !!token;
}

async function postApi(endpoint, action, payload = {}) {
  const token = await getAccessToken();
  if (!token) throw new Error('NO_AUTH');
  const res = await fetch(`${CONFIG.API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action, ...payload })
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const err = new Error(data.error || `HTTP_${res.status}`);
    err.status = res.status;
    err.code = data.error || '';
    throw err;
  }
  return data;
}

export async function callProxy(action, payload = {}) {
  return postApi('/api/sarvam-proxy', action, payload);
}

export async function stt(audioBase64, mime, languageCode) {
  return callProxy('stt', { audio_base64: audioBase64, mime, language_code: languageCode });
}

export async function extract(text, lang) {
  return callProxy('extract', { text, lang });
}

export async function tts(text, languageCode) {
  return callProxy('tts', { text, language_code: languageCode });
}

export async function translate(text, target, formal) {
  return callProxy('translate', { text, target, formal: formal === true });
}

// Embeddings (EmbeddingGemma 2) — semantic memory retrieval; returns one 768-dim vector per text.
export async function embed(texts) {
  return callProxy('embed', { texts });
}

export async function feedback(payload) {
  return callProxy('feedback', payload);
}

export async function draft(payment, lang) {
  return callProxy('draft', { payment, lang });
}

// The universal issue engine: understand a spoken/typed problem (strict JSON
// suggestion, never an action) and draft a follow-up message for the user to send.
export async function issueExtract(text, lang) {
  return callProxy('issue_extract', { text, lang });
}

export async function issueFollowup(issue, commitment, tone, lang) {
  return callProxy('issue_followup', { issue, commitment, tone, lang });
}

// Document AI extract (Sarvam Vision): a bill, quotation or receipt photo → fields.
export async function docExtract(imageBase64, mime) {
  return callProxy('doc_extract', { image_base64: imageBase64, mime });
}

// Sarvam Platform capabilities (read-only boolean flags; never returns secrets).
export async function platformStatus() {
  const res = await fetch(`${CONFIG.API_BASE}/api/sarvam-platform`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  return res.json();
}

export async function callPlatform(action, payload = {}) {
  return postApi('/api/sarvam-platform', action, payload);
}

export async function listModels() { return callPlatform('models_list'); }
export async function listManagedAgents() { return callPlatform('managed_agents_list'); }
export async function listManagedConversations() { return callPlatform('managed_agents_conversations'); }
export async function runManagedAgent(input, opts = {}) {
  return callPlatform('managed_agents_respond', { input, ...opts });
}
export async function startVoiceAgentOutbound(userPhoneNumber) {
  return callPlatform('voice_agent_outbound', { user_phone_number: userPhoneNumber });
}
