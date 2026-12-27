import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { localExtract, parsePaymentLine } from '../js/commitments.js';
import { parseExpenseText, splitSegments } from '../js/expenses.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const NOW = new Date('2026-12-26T09:00:00.000Z');

test('regression: the comma inside ₹1,200 / ₹1,20,000 is not a list separator', () => {
  assert.deepEqual(splitSegments('દૂધ ₹1,200, પેટ્રોલ ₹300'), ['દૂધ ₹1,200', ' પેટ્રોલ ₹300']);
  const one = parseExpenseText('દૂધ ₹1,200 થયું', NOW);
  assert.equal(one.length, 1);
  assert.equal(one[0].amount, 1200);
  const two = localExtract('પેટ્રોલ ₹1,500 અને દૂધ ₹450', NOW);
  assert.deepEqual(two.map((x) => x.amount), [1500, 450]);
  const lakh = parseExpenseText('બિલ ₹1,20,000 થયું', NOW);
  assert.equal(lakh[0].amount, 120000);
});

test('regression: a structured payment line goes through parsePaymentLine', () => {
  const line = 'ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending';
  const items = localExtract(line, NOW);
  assert.equal(items.length, 1);
  assert.equal(items[0].kind, 'payment');
  assert.equal(items[0].amount, 12000);
  assert.equal(items[0].counterparty, 'ABC Stores');
  assert.equal(items[0].meta.invoice, 'INV-001');
  assert.equal(new Date(items[0].due_at).getDate(), 28);
  assert.deepEqual(items[0], parsePaymentLine(line, NOW));
});

test('regression: a slash date alone is not mistaken for a payment line', () => {
  const items = localExtract('10/12 મિટિંગ છે', NOW);
  assert.equal(items.length, 1);
  assert.equal(items[0].kind, 'task');
});

test('regression: nav landmark has its own label in all three languages', () => {
  for (const l of ['gu', 'hi', 'en']) {
    const d = JSON.parse(read(`i18n/${l}.json`));
    assert.ok(d.nav_main && d.nav_main.trim().length > 0, l);
    assert.notEqual(d.nav_main, d.nav_home, l);
  }
  const app = read('js/app.js');
  assert.match(app, /t\('nav_main'\)/);
  assert.doesNotMatch(app, /aria-label', t\('nav_home'\)/);
});

test('regression: dashboard.html marks the Home nav item as the current page', () => {
  const app = read('js/app.js');
  assert.match(app, /rawPage === 'dashboard' \? 'home' : rawPage/);
});

test('regression: the report page mic button resets its aria-label after recording stops', () => {
  const report = read('js/report.js');
  // the label is set to "stop" while recording and must be put back to "start" on stop
  assert.match(report, /setAttribute\('aria-label', t\('mic_record_stop'\)\)/);
  const stopBranch = report.slice(report.indexOf("if (recorder && recorder.isRecording())"), report.indexOf('const blob = await recorder.stop()'));
  assert.match(stopBranch, /setAttribute\('aria-label', t\('mic_record_start'\)\)/);
});

test('regression: a bare day/date count is not read as a rupee amount', async () => {
  const { parseAmounts, localIssueExtraction } = await import('../js/issue-ai.js');
  assert.deepEqual(parseAmounts('સોસાયટીમાં 3 દિવસથી પાણી નથી'), []);
  assert.deepEqual(parseAmounts('બિલ 28 ડિસેમ્બરે આવવાનું છે'), []);
  assert.deepEqual(parseAmounts('2 વાર આવ્યો'), []);
  // a currency-marked amount is still read
  assert.deepEqual(parseAmounts('પહેલાં ₹1,500 પછી ₹2,500'), [1500, 2500]);
  assert.deepEqual(localIssueExtraction('સોસાયટીમાં 3 દિવસથી પાણી નથી', NOW).amounts, []);
});
