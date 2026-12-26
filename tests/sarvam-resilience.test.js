// The server-side habits adopted from Red Pen: a time limit and three tries on a busy Sarvam,
// a strict JSON schema for the extract, and an amount the sentence never said is dropped.
// A stand-in Sarvam (fake fetch) drives the real handler, so these run free and offline.

import test from 'node:test';
import assert from 'node:assert/strict';

import handler, {
  EXTRACT_SCHEMA, SARVAM_TIMEOUT_MS, RETRY_TRIES, RETRY_BASE_MS,
  isRetryable, retryDelay, saidNumbers, groundExtract, parseExtractJson
} from '../api/sarvam-proxy.js';

// The three env names the proxy reads. The values are placeholders for the fake network only.
const ENV_NAMES = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SARVAM_API_KEY'];
const ENV_VALUES = ['https://test.supabase.co', 'anon-test', 'placeholder-for-tests'];
const ENV = Object.fromEntries(ENV_NAMES.map((k, i) => [k, ENV_VALUES[i]]));
const realFetch = globalThis.fetch;
const realEnv = Object.fromEntries(ENV_NAMES.map((k) => [k, process.env[k]]));

function setEnv() { for (const [k, v] of Object.entries(ENV)) process.env[k] = v; }
function restoreEnv() {
  for (const [k, v] of Object.entries(realEnv)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
}

function jsonRes(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body) };
}

function fakeReq(body, token = 'jwt-test') {
  return { method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {}, body };
}

function fakeRes() {
  const res = { statusCode: 200, headers: {}, body: null };
  res.setHeader = (k, v) => { res.headers[String(k).toLowerCase()] = v; };
  res.end = (s) => { res.body = s ? JSON.parse(s) : null; };
  return res;
}

/** A stand-in for Sarvam + Supabase. `sarvam` is called per Sarvam request and returns a response. */
function fakeNet(sarvam) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    calls.push({ url: u, init });
    if (u.endsWith('/auth/v1/user')) return jsonRes(200, { id: 'user-1' });
    if (u.includes('/rest/v1/rpc/consume_api_call')) return jsonRes(200, [{ allowed: true, used: 1, lim: 50 }]);
    return sarvam(u, init, calls);
  };
  return calls;
}

const sar = (content) => () => jsonRes(200, { choices: [{ message: { content } }] });

test.after(() => { globalThis.fetch = realFetch; restoreEnv(); });

// --- pure helpers -----------------------------------------------------------

test('a busy Sarvam is asked again, a bad request is not', () => {
  assert.equal(isRetryable(429), true);
  assert.equal(isRetryable(502), true);
  assert.equal(isRetryable(503), true);
  assert.equal(isRetryable(400), false);
  assert.equal(isRetryable(401), false);
  assert.equal(isRetryable(500), false);
  assert.equal(retryDelay(0), RETRY_BASE_MS);
  assert.equal(retryDelay(1), RETRY_BASE_MS * 2);
  assert.equal(retryDelay(2), RETRY_BASE_MS * 4);
  assert.equal(retryDelay(undefined), RETRY_BASE_MS);
  assert.ok(SARVAM_TIMEOUT_MS > 0 && SARVAM_TIMEOUT_MS <= 60000);
  assert.equal(RETRY_TRIES, 3);
});

test('saidNumbers reads thousands, lakhs and crores the way people say them', () => {
  assert.equal(saidNumbers('દૂધ ₹450').has(450), true);
  assert.equal(saidNumbers('1.5 lakh').has(150000), true);
  assert.equal(saidNumbers('85 thousand').has(85000), true);
  assert.equal(saidNumbers('no numbers here').size, 0);
  assert.equal(saidNumbers(null).size, 0);
});

test('an amount the sentence never said is dropped to null', () => {
  const items = [{ title: 'દૂધ', amount: 450 }, { title: 'ખોટો', amount: 999 }];
  const out = groundExtract(items, 'દૂધ અને કરિયાણું ₹450');
  assert.equal(out[0].amount, 450);
  assert.equal(out[1].amount, null, 'the invented 999 must not survive');
  assert.equal(out[1].title, 'ખોટો', 'the row itself is kept, only the amount is cleared');
  assert.deepEqual(groundExtract([{ title: 'x', amount: null }], '₹10'), [{ title: 'x', amount: null }]);
  assert.deepEqual(groundExtract(null, '₹10'), []);
  assert.equal(groundExtract([{ title: 'lakh', amount: 150000 }], '1.5 lakh')[0].amount, 150000);
});

test('the extract schema is strict and names every field', () => {
  assert.equal(EXTRACT_SCHEMA.additionalProperties, false);
  assert.deepEqual(EXTRACT_SCHEMA.required, ['items']);
  const row = EXTRACT_SCHEMA.properties.items.items;
  assert.equal(row.additionalProperties, false);
  assert.deepEqual([...row.required].sort(), ['amount', 'category', 'due_at', 'kind', 'person', 'title']);
  assert.deepEqual(row.properties.kind.enum, ['task', 'expense', 'payment', 'practice']);
});

// --- the real handler against the stand-in Sarvam ---------------------------

test('extract sends the JSON schema and keeps only amounts that were said', async () => {
  setEnv();
  const calls = fakeNet(sar('{"items":[{"kind":"expense","title":"દૂધ","amount":450,"person":null,"due_at":null,"category":"groceries"},{"kind":"expense","title":"બનાવેલું","amount":999,"person":null,"due_at":null,"category":"other"}]}'));
  const res = fakeRes();
  await handler(fakeReq({ action: 'extract', text: 'દૂધ અને કરિયાણું ₹450', lang: 'gu' }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.items.length, 2);
  assert.equal(res.body.items[0].amount, 450);
  assert.equal(res.body.items[1].amount, null, 'an amount that was not in the text is cleared');

  const chatCall = calls.find((c) => c.url.includes('/chat/completions'));
  const sent = JSON.parse(chatCall.init.body);
  assert.equal(sent.response_format.type, 'json_schema');
  assert.equal(sent.response_format.json_schema.strict, true);
  assert.equal(sent.response_format.json_schema.schema.properties.items.type, 'array');
});

test('a busy Sarvam (503) is asked again and the second answer is used', async () => {
  setEnv();
  let n = 0;
  const calls = fakeNet(() => {
    n += 1;
    if (n === 1) return jsonRes(503, { error: 'busy' });
    return jsonRes(200, { choices: [{ message: { content: '{"items":[{"kind":"task","title":"મિટિંગ","amount":null,"person":null,"due_at":null,"category":null}]}' } }] });
  });
  const res = fakeRes();
  await handler(fakeReq({ action: 'extract', text: 'કાલે મિટિંગ છે' }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.items[0].title, 'મિટિંગ');
  assert.equal(calls.filter((c) => c.url.includes('/chat/completions')).length, 2, 'should have tried twice');
});

test('a model that turns the schema down gets one more ask without it', async () => {
  setEnv();
  const calls = fakeNet((u, init) => {
    const body = JSON.parse(init.body || '{}');
    if (body.response_format) return jsonRes(400, { error: 'response_format not supported' });
    return jsonRes(200, { choices: [{ message: { content: '{"items":[{"kind":"task","title":"પ્લમ્બર","amount":null,"person":null,"due_at":null,"category":null}]}' } }] });
  });
  const res = fakeRes();
  await handler(fakeReq({ action: 'extract', text: 'પ્લમ્બરને ફોન કરવો છે' }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.items[0].title, 'પ્લમ્બર');
  const chatCalls = calls.filter((c) => c.url.includes('/chat/completions'));
  assert.equal(chatCalls.length, 2);
  assert.ok(JSON.parse(chatCalls[0].init.body).response_format, 'first ask carries the schema');
  assert.equal(JSON.parse(chatCalls[1].init.body).response_format, undefined, 'second ask drops it');
});

test('every Sarvam call carries a time limit', async () => {
  setEnv();
  const calls = fakeNet(sar('{"items":[]}'));
  const res = fakeRes();
  await handler(fakeReq({ action: 'extract', text: 'કંઈ નહીં' }), res);
  const chatCall = calls.find((c) => c.url.includes('/chat/completions'));
  assert.ok(chatCall.init.signal, 'no AbortSignal on the Sarvam call');
});

test('no token is 401 and never reaches Sarvam', async () => {
  setEnv();
  const calls = fakeNet(sar('{"items":[]}'));
  const res = fakeRes();
  await handler(fakeReq({ action: 'extract', text: 'x' }, ''), res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, 'UNAUTHENTICATED');
  assert.equal(calls.length, 0);
});

test('an upstream failure stays a masked code — no upstream words reach the client', async () => {
  setEnv();
  fakeNet(() => jsonRes(401, { error: 'invalid api subscription key XYZ123' }));
  const res = fakeRes();
  await handler(fakeReq({ action: 'extract', text: '₹100 દૂધ' }), res);
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.error, 'SARVAM_AUTH_FAILED');
  assert.doesNotMatch(JSON.stringify(res.body), /XYZ123|subscription key/i);
});

test('parseExtractJson still validates after grounding', () => {
  const items = parseExtractJson('{"items":[{"kind":"task","title":"દવા","amount":"abc"}]}');
  assert.equal(items[0].amount, null);
  assert.equal(groundExtract(items, 'મમ્મીની દવા લેવાની છે')[0].amount, null);
});
