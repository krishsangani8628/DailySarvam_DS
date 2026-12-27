/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Sarvam Platform integrations (Vercel serverless function, Node 20 runtime).
// Covers Sarvam Managed Agents (chat.sarvamclaw.sarvam.ai), Token Factory model discovery,
// Sarvam Voice Agents outbound calls (apps.sarvam.ai), and capability inspection.
// Note: Sarvam Cowork has no public developer API; programmatic agents use Managed Agents.

import crypto from 'node:crypto';

const DEFAULT_SARVAM_BASE = 'https://api.sarvam.ai';
const DEFAULT_MANAGED_BASE = 'https://chat.sarvamclaw.sarvam.ai';
const DEFAULT_VOICE_BASE = 'https://apps.sarvam.ai';

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function hasValue(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

/**
 * Returns boolean capability flags for every Sarvam product in the stack.
 * Never returns secret values, tokens, or private identifiers.
 */
export function getPlatformCapabilities(env = process.env) {
  const hasSarvamKey = hasValue(env.SARVAM_API_KEY);
  const hasSupabase = hasValue(env.SUPABASE_URL) && hasValue(env.SUPABASE_ANON_KEY);
  const hasVoiceKey = hasValue(env.SARVAM_VOICE_AGENT_API_KEY) || hasSarvamKey;
  const hasVoiceWorkspace =
    hasVoiceKey &&
    hasValue(env.SARVAM_VOICE_ORG_ID) &&
    hasValue(env.SARVAM_VOICE_WORKSPACE_ID) &&
    hasValue(env.SARVAM_VOICE_APP_ID) &&
    hasValue(env.SARVAM_VOICE_CONNECTION_ID) &&
    hasValue(env.SARVAM_VOICE_AGENT_PHONE);

  return {
    authConfigured: hasSupabase,
    products: {
      sarvam_105b: hasSarvamKey,
      saaras_stt: hasSarvamKey,
      bulbul_tts: hasSarvamKey,
      document_ai: hasSarvamKey,
      managed_agents: hasSarvamKey,
      managed_agents_default_id: hasValue(env.SARVAM_MANAGED_AGENT_ID),
      voice_agents: hasVoiceWorkspace,
      mcp: {
        sarvam_mcp: hasSarvamKey,
        docs_mcp: true,
        voice_agents_mcp: true
      },
      cowork: {
        api_available: false,
        replacement: 'managed_agents'
      }
    }
  };
}

/**
 * Verifies a Sarvam Voice Agents webhook HMAC-SHA256 signature when configured.
 */
export function verifyVoiceWebhookSignature(rawBody, signature, timestamp, secret) {
  if (!hasValue(secret) || !hasValue(signature) || !hasValue(timestamp)) return false;
  const payload = `${timestamp}.${String(rawBody || '')}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  const sigClean = String(signature).trim().replace(/^sha256=/i, '');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(sigClean, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function verifySupabaseUser(env, token) {
  const url = String(env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = String(env.SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey || !token) return null;
  const r = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` }
  });
  if (!r.ok) return null;
  const user = await r.json();
  return user && user.id ? user : null;
}

function managedHeaders(apiKey, withJson = false) {
  const h = {
    Authorization: `Bearer ${apiKey}`,
    'X-Panja-Origin': 'managed_agents'
  };
  if (withJson) h['Content-Type'] = 'application/json';
  return h;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return json(res, 200, getPlatformCapabilities(process.env));
  }
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  }

  const env = process.env;
  if (!hasValue(env.SUPABASE_URL) || !hasValue(env.SUPABASE_ANON_KEY)) {
    return json(res, 500, { error: 'SERVER_NOT_CONFIGURED' });
  }

  const auth = req.headers.authorization || req.headers.Authorization || '';
  const token = typeof auth === 'string' && auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return json(res, 401, { error: 'UNAUTHENTICATED' });

  let user;
  try {
    user = await verifySupabaseUser(env, token);
  } catch {
    return json(res, 502, { error: 'AUTH_UNAVAILABLE' });
  }
  if (!user) return json(res, 401, { error: 'UNAUTHENTICATED' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return json(res, 400, { error: 'BAD_JSON' }); }
  }
  if (!body || typeof body !== 'object') return json(res, 400, { error: 'BAD_REQUEST' });

  const action = String(body.action || '');
  const apiKey = String(env.SARVAM_API_KEY || '').trim();
  const sarvamBase = String(env.SARVAM_BASE_URL || DEFAULT_SARVAM_BASE).trim().replace(/\/+$/, '');
  const managedBase = String(env.SARVAM_MANAGED_AGENTS_BASE_URL || DEFAULT_MANAGED_BASE).trim().replace(/\/+$/, '');
  const voiceBase = String(env.SARVAM_VOICE_AGENTS_BASE_URL || DEFAULT_VOICE_BASE).trim().replace(/\/+$/, '');

  try {
    if (action === 'models_list') {
      if (!apiKey) return json(res, 500, { error: 'SARVAM_NOT_CONFIGURED' });
      const r = await fetch(`${sarvamBase}/v2/models`, {
        headers: { 'api-subscription-key': apiKey, Authorization: `Bearer ${apiKey}` }
      });
      if (!r.ok) return json(res, 502, { error: 'UPSTREAM_ERROR' });
      const data = await r.json();
      return json(res, 200, { models: Array.isArray(data.data) ? data.data : [] });
    }

    if (action === 'managed_agents_list') {
      if (!apiKey) return json(res, 500, { error: 'SARVAM_NOT_CONFIGURED' });
      const r = await fetch(`${managedBase}/v2/agents?limit=20&offset=0`, {
        headers: managedHeaders(apiKey)
      });
      if (!r.ok) return json(res, 502, { error: 'UPSTREAM_ERROR' });
      return json(res, 200, await r.json());
    }

    if (action === 'managed_agents_conversations') {
      if (!apiKey) return json(res, 500, { error: 'SARVAM_NOT_CONFIGURED' });
      const r = await fetch(`${managedBase}/v1/conversations?limit=20`, {
        headers: managedHeaders(apiKey)
      });
      if (!r.ok) return json(res, 502, { error: 'UPSTREAM_ERROR' });
      return json(res, 200, await r.json());
    }

    if (action === 'managed_agents_respond') {
      if (!apiKey) return json(res, 500, { error: 'SARVAM_NOT_CONFIGURED' });
      const agentId = String(body.agentId || env.SARVAM_MANAGED_AGENT_ID || '').trim();
      const input = String(body.input || '').trim().slice(0, 4000);
      if (!agentId) return json(res, 400, { error: 'AGENT_ID_REQUIRED' });
      if (!input) return json(res, 400, { error: 'INPUT_REQUIRED' });
      const payload = { agentId, input, endUserId: user.id, stream: false };
      if (hasValue(body.conversationId)) payload.conversationId = String(body.conversationId).trim();
      const r = await fetch(`${managedBase}/v1/responses`, {
        method: 'POST',
        headers: managedHeaders(apiKey, true),
        body: JSON.stringify(payload)
      });
      if (!r.ok) return json(res, 502, { error: 'UPSTREAM_ERROR' });
      const ct = String(r.headers.get('content-type') || '');
      if (ct.includes('text/event-stream')) {
        return json(res, 200, { stream: await r.text() });
      }
      return json(res, 200, await r.json());
    }

    if (action === 'voice_agent_outbound') {
      const voiceKey = String(env.SARVAM_VOICE_AGENT_API_KEY || apiKey || '').trim();
      const orgId = String(env.SARVAM_VOICE_ORG_ID || '').trim();
      const wsId = String(env.SARVAM_VOICE_WORKSPACE_ID || '').trim();
      const appId = String(env.SARVAM_VOICE_APP_ID || '').trim();
      const connId = String(env.SARVAM_VOICE_CONNECTION_ID || '').trim();
      const agentPhone = String(env.SARVAM_VOICE_AGENT_PHONE || '').trim();
      if (!voiceKey || !orgId || !wsId || !appId || !connId || !agentPhone) {
        return json(res, 409, { error: 'VOICE_AGENT_NOT_CONFIGURED' });
      }
      const userPhone = String(body.user_phone_number || '').trim();
      if (!/^\+?[0-9]{8,15}$/.test(userPhone)) {
        return json(res, 400, { error: 'VALID_PHONE_REQUIRED' });
      }
      const appConfig = {
        app_id: appId,
        connection_config: {
          connection_id: connId,
          agent_phone_number: agentPhone
        }
      };
      if (hasValue(env.SARVAM_VOICE_APP_VERSION)) {
        appConfig.app_version = String(env.SARVAM_VOICE_APP_VERSION).trim();
      }
      const r = await fetch(
        `${voiceBase}/api/outbounds/v1/orgs/${encodeURIComponent(orgId)}/workspaces/${encodeURIComponent(wsId)}/outbounds`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-API-Key': voiceKey },
          body: JSON.stringify({ app_config: appConfig, user_config: { user_phone_number: userPhone } })
        }
      );
      if (!r.ok) return json(res, 502, { error: 'UPSTREAM_ERROR' });
      return json(res, 200, await r.json());
    }

    return json(res, 400, { error: 'UNKNOWN_ACTION' });
  } catch {
    return json(res, 502, { error: 'UPSTREAM_UNAVAILABLE' });
  }
}

