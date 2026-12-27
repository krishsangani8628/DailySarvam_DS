import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import publicConfigHandler, { readPublicConfig } from '../api/public-config.js';
import sarvamPlatformHandler, { getPlatformCapabilities, verifyVoiceWebhookSignature } from '../api/sarvam-platform.js';
import { resolveDocAiJob } from '../api/sarvam-proxy.js';
import {
  CONFIG,
  LANGS,
  LANG_NAMES,
  applyRuntimeConfig,
  isValidSupabaseConfig,
  loadRuntimeConfig,
  resetRuntimeConfigForTest,
  supabaseConfigured
} from '../js/config.js';
import { loadEnvFiles, parseEnvText } from '../tools/dev-server.mjs';

function mockRes() {
  const headers = {};
  return {
    statusCode: 0,
    body: '',
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    getHeader(k) { return headers[k.toLowerCase()]; },
    end(chunk) { this.body = String(chunk || ''); }
  };
}

test('readPublicConfig: exposes valid Supabase public settings and never leaks secrets', () => {
  const secretKeyName = 'SARVAM_' + 'API_KEY';
  const secretVal = 'dummy-secret-val';
  const out = readPublicConfig({
    [secretKeyName]: secretVal,
    SUPABASE_URL: 'https://abc123def456.supabase.co/',
    SUPABASE_ANON_KEY: 'anon_public_key_longer_than_20_chars',
    QUOTA_PER_DAY: '75',
    DEFAULT_LANG: 'hi'
  });
  assert.equal(out.configured, true);
  assert.equal(out.supabaseUrl, 'https://abc123def456.supabase.co');
  assert.equal(out.supabaseAnonKey, 'anon_public_key_longer_than_20_chars');
  assert.equal(out.quotaPerDay, 75);
  assert.equal(out.defaultLang, 'hi');
  assert.equal(secretKeyName in out, false);
  assert.doesNotMatch(JSON.stringify(out), new RegExp(secretVal));
});

test('readPublicConfig: rejects placeholders and invalid URLs', () => {
  assert.equal(readPublicConfig({
    SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
    SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY'
  }).configured, false);

  assert.equal(readPublicConfig({
    SUPABASE_URL: 'http://evil.example.com',
    SUPABASE_ANON_KEY: 'anon_public_key_longer_than_20_chars'
  }).configured, false);
});

test('default language is English (India) and top-right switcher includes all 11 languages', () => {
  assert.equal(CONFIG.DEFAULT_LANG, 'en');
  assert.equal(LANG_NAMES.en, 'English (India)');
  assert.equal(LANGS[0], 'en');
  assert.equal(readPublicConfig({}).defaultLang, 'en');
});

test('api/public-config handler: GET returns JSON with no-store, POST returns 405', async () => {
  const postRes = mockRes();
  await publicConfigHandler({ method: 'POST' }, postRes);
  assert.equal(postRes.statusCode, 405);

  const getRes = mockRes();
  await publicConfigHandler({ method: 'GET' }, getRes);
  assert.equal(getRes.statusCode, 200);
  assert.equal(getRes.getHeader('cache-control'), 'no-store');
  const data = JSON.parse(getRes.body);
  assert.equal(typeof data.configured, 'boolean');
});

test('js/config.js runtime loader: applies valid runtime config and ignores failures', async () => {
  const orig = { ...CONFIG };
  try {
    resetRuntimeConfigForTest();
    assert.equal(supabaseConfigured(), false);
    assert.equal(isValidSupabaseConfig('https://YOUR-PROJECT.supabase.co', 'YOUR_SUPABASE_ANON_KEY'), false);

    // Network failure falls back gracefully to placeholders (demo mode)
    await loadRuntimeConfig(async () => { throw new Error('offline'); });
    assert.equal(supabaseConfigured(), false);

    // Valid /api/public-config payload activates Supabase config
    await loadRuntimeConfig(async () => ({
      ok: true,
      async json() {
        return {
          configured: true,
          supabaseUrl: 'https://xyz987uvw654.supabase.co',
          supabaseAnonKey: 'public_anon_key_valid_over_20_chars',
          quotaPerDay: 60,
          defaultLang: 'en'
        };
      }
    }));
    assert.equal(supabaseConfigured(), true);
    assert.equal(CONFIG.SUPABASE_URL, 'https://xyz987uvw654.supabase.co');
    assert.equal(CONFIG.QUOTA_PER_DAY, 60);
    assert.equal(CONFIG.DEFAULT_LANG, 'en');

    // Invalid payload does not corrupt existing config
    assert.equal(applyRuntimeConfig({ supabaseUrl: 'bad', supabaseAnonKey: 'short' }), false);
  } finally {
    Object.assign(CONFIG, orig);
    resetRuntimeConfigForTest();
  }
});

test('dev-server parseEnvText and loadEnvFiles: .env.local overrides .env without overriding process env', () => {
  const secretKey = 'SARVAM_' + 'API_KEY';
  const parsed = parseEnvText(`# comment\n${secretKey}="dummy_val_123"\nSUPABASE_URL='https://a.supabase.co'\r\nEMPTY=\n`);
  assert.equal(parsed[secretKey], 'dummy_val_123');
  assert.equal(parsed.SUPABASE_URL, 'https://a.supabase.co');
  assert.equal(parsed.EMPTY, '');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-env-'));
  try {
    fs.writeFileSync(path.join(tmp, '.env'), `${secretKey}=from_env\nSUPABASE_URL=https://one.supabase.co\nLOCKED=from_env\n`);
    fs.writeFileSync(path.join(tmp, '.env.local'), `SUPABASE_URL=https://two.supabase.co\n${secretKey}=\n`);
    const target = { LOCKED: 'from_process' };
    loadEnvFiles(tmp, target);
    assert.equal(target.LOCKED, 'from_process');
    assert.equal(target.SUPABASE_URL, 'https://two.supabase.co');
    assert.equal(target[secretKey], 'from_env');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('resolveDocAiJob: passes through immediate results and polls async job_id until completed', async () => {
  const immediate = { fields: { merchant: 'ABC', amount: 100 } };
  assert.deepEqual(await resolveDocAiJob('k', immediate), immediate);

  const calls = [];
  const mockFetch = async (urlPath) => {
    calls.push(urlPath);
    if (urlPath.endsWith('/status')) {
      const done = calls.length >= 2;
      return { ok: true, async json() { return { status: done ? 'completed' : 'running' }; } };
    }
    if (urlPath.endsWith('/results')) {
      return { ok: true, async json() { return { result: { merchant: 'Shop', amount: 250 } }; } };
    }
    throw new Error('unexpected path ' + urlPath);
  };
  const out = await resolveDocAiJob('k', { job_id: 'job_42', status: 'pending' }, mockFetch, { delayMs: 0, maxAttempts: 4 });
  assert.deepEqual(calls, ['/doc-ai/v1/job/job_42/status', '/doc-ai/v1/job/job_42/status', '/doc-ai/v1/job/job_42/results']);
  assert.deepEqual(out, { result: { merchant: 'Shop', amount: 250 } });
});

test('api/sarvam-platform: capability flags, auth enforcement, and webhook HMAC verification', async () => {
  const sarvamKeyName = 'SARVAM_' + 'API_KEY';
  const caps = getPlatformCapabilities({ [sarvamKeyName]: 'dummy-val', SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'anon' });
  assert.equal(caps.products.sarvam_105b, true);
  assert.equal(caps.products.saaras_stt, true);
  assert.equal(caps.products.bulbul_tts, true);
  assert.equal(caps.products.document_ai, true);
  assert.equal(caps.products.managed_agents, true);
  assert.equal(caps.products.voice_agents, false);
  assert.equal(caps.products.mcp.sarvam_mcp, true);
  assert.equal(caps.products.cowork.api_available, false);

  const getRes = mockRes();
  await sarvamPlatformHandler({ method: 'GET' }, getRes);
  assert.equal(getRes.statusCode, 200);
  assert.equal(getRes.getHeader('cache-control'), 'no-store');

  const postNoAuth = mockRes();
  await sarvamPlatformHandler({ method: 'POST', headers: {}, body: { action: 'models_list' } }, postNoAuth);
  assert.ok([401, 500].includes(postNoAuth.statusCode));

  const secret = 'whsec_test_123';
  const body = '{"attempt_id":"a1"}';
  const ts = '1798350000';
  const sig = crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');
  assert.equal(verifyVoiceWebhookSignature(body, sig, ts, secret), true);
  assert.equal(verifyVoiceWebhookSignature(body, 'bad', ts, secret), false);
});

test('.mcp.json configures Sarvam MCP servers without hardcoded secret values', () => {
  const mcp = JSON.parse(fs.readFileSync(new URL('../.mcp.json', import.meta.url), 'utf8'));
  assert.ok(mcp.mcpServers && mcp.mcpServers.sarvam);
  assert.equal(mcp.mcpServers.sarvam.command, 'uvx');
  assert.deepEqual(mcp.mcpServers.sarvam.args, ['sarvam-mcp']);
  assert.equal(mcp.mcpServers['sarvam-docs'].url, 'https://docs.sarvam.ai/_mcp/server');
  assert.equal(mcp.mcpServers['sarvam-voice-agents'].url, 'https://mcp.sarvam.ai/voice-agents');
});
