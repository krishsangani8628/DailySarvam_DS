import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateQuota, clampText, isAllowedAction, maskError, istDayString,
  parseExtractJson, buildExtractMessages, buildEmbedInputs, ALLOWED_ACTIONS, QUOTA_PER_DAY, MAX_TEXT
} from '../api/sarvam-proxy.js';

test('quota: under limit is allowed, at limit is blocked', () => {
  assert.equal(evaluateQuota(0).allowed, true);
  assert.equal(evaluateQuota(49).allowed, true);
  assert.equal(evaluateQuota(50).allowed, false);
  assert.equal(evaluateQuota(51).remaining, 0);
  assert.equal(evaluateQuota(50).limit, QUOTA_PER_DAY);
  assert.equal(evaluateQuota('7').used, 7);
  assert.equal(evaluateQuota(NaN).allowed, true);
  assert.equal(evaluateQuota(10, 5).allowed, false);
  assert.equal(evaluateQuota(10, 0).limit, QUOTA_PER_DAY);
});

test('actions: only the allow-listed proxy actions pass', () => {
  for (const a of ALLOWED_ACTIONS) assert.equal(isAllowedAction(a), true);
  assert.equal(isAllowedAction('chat'), false);
  assert.equal(isAllowedAction(''), false);
  assert.equal(isAllowedAction(null), false);
  assert.equal(isAllowedAction('__proto__'), false);
});

test('input size limit: long text is cut, non-strings become empty', () => {
  assert.equal(clampText('a'.repeat(MAX_TEXT + 500)).length, MAX_TEXT);
  assert.equal(clampText('  હેલો  '), 'હેલો');
  assert.equal(clampText(null), '');
  assert.equal(clampText(12345), '');
  assert.equal(clampText('x\u0000y'), 'xy');
});

test('errors are masked — no upstream detail leaks', () => {
  assert.equal(maskError(401), 'SARVAM_AUTH_FAILED');
  assert.equal(maskError(429), 'SARVAM_QUOTA_EXCEEDED');
  assert.equal(maskError(500), 'SARVAM_UNAVAILABLE');
  assert.equal(maskError(undefined), 'SARVAM_UNAVAILABLE');
});

test('istDayString uses the IST calendar day', () => {
  assert.equal(istDayString(new Date('2026-12-26T18:29:00.000Z')), '2026-12-26');
  assert.equal(istDayString(new Date('2026-12-26T18:31:00.000Z')), '2026-12-27');
});

test('extract JSON is validated server-side', () => {
  const ok = parseExtractJson('```json\n{"items":[{"kind":"task","title":"મિટિંગ","due_at":"2026-12-27T04:30:00.000Z"}]}\n```');
  assert.equal(ok.length, 1);
  assert.equal(ok[0].kind, 'task');
  assert.deepEqual(parseExtractJson('{"items":[]}'), []);
  assert.deepEqual(parseExtractJson('hello'), []);
  assert.deepEqual(parseExtractJson(null), []);
  const bad = parseExtractJson('{"items":[{"kind":"hack","title":"x","amount":"abc"}]}');
  assert.equal(bad[0].kind, 'task');
  assert.equal(bad[0].amount, null);
  const noTitle = parseExtractJson('{"items":[{"kind":"task"}]}');
  assert.equal(noTitle.length, 0);
});

test('extract prompt asks for strict JSON and carries the current time', () => {
  const msgs = buildExtractMessages('કાલે મિટિંગ', 'gu', '2026-12-26T03:30:00.000Z');
  assert.equal(msgs.length, 2);
  assert.match(msgs[0].content, /strict JSON/i);
  assert.match(msgs[0].content, /2026-12-26T03:30:00.000Z/);
  assert.match(msgs[1].content, /કાલે મિટિંગ/);
});

test('embeddings: inputs get the document prefix and empty strings are dropped', () => {
  const out = buildEmbedInputs(['દૂધ લાવવું છે', '', null, 'x'.repeat(5000)]);
  assert.equal(out.length, 2);
  assert.ok(out[0].startsWith('title: none | text: '));
  assert.ok(out[1].length <= 'title: none | text: '.length + 2000);
  assert.deepEqual(buildEmbedInputs('not-an-array'), []);
  assert.equal(buildEmbedInputs(Array.from({ length: 50 }, (_, i) => 'text ' + i)).length, 32);
});
