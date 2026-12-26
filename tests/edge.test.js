import test from 'node:test';
import assert from 'node:assert/strict';
import {
  localExtract, parseDue, parseExtractResponse, parsePaymentLine, summarize, draftFollowup, toInsert, isOverdue
} from '../js/commitments.js';
import {
  parseExpenseText, sumAmounts, sumByCategory, dailyTotals, budgetStatus, formatINR, parseAmount
} from '../js/expenses.js';

const NOW = new Date('2026-12-26T09:00:00.000Z');

test('empty and junk input never throws and never invents items', () => {
  for (const bad of ['', '   ', ',,,', null, undefined, '....', 'અને']) {
    assert.deepEqual(localExtract(bad, NOW), []);
    assert.deepEqual(parseExpenseText(bad, NOW), []);
  }
  assert.deepEqual(parseExtractResponse(null), []);
  assert.deepEqual(parseExtractResponse(undefined), []);
  assert.equal(parsePaymentLine('', NOW), null);
  assert.equal(parsePaymentLine('single', NOW), null);
});

test('parseDue: today without a time is late afternoon; a past clock time rolls to tomorrow', () => {
  const today = new Date(parseDue('આજે', NOW));
  assert.equal(today.getDate(), 26);
  assert.equal(today.getHours(), 18);
  const later = new Date(parseDue('સવારે 7 વાગ્યે', NOW)); // 07:00 has passed at 09:00
  assert.equal(later.getDate(), 27);
  assert.equal(later.getHours(), 7);
});

test('parseDue: ISO date, dd/mm, and month-name forms agree', () => {
  const iso = new Date(parseDue('2026-12-28', NOW));
  const slash = new Date(parseDue('28/12', NOW));
  const name = new Date(parseDue('28 Dec', NOW));
  for (const d of [iso, slash, name]) {
    assert.equal(d.getDate(), 28);
    assert.equal(d.getMonth(), 11);
  }
});

test('draftFollowup exists in all three UI languages and carries the figures', () => {
  const p = { counterparty: 'ABC Stores', amount: 12000, due_at: '2026-12-28T04:30:00.000Z', meta: { invoice: 'INV-001' } };
  for (const lang of ['gu', 'hi', 'en']) {
    const d = draftFollowup(p, lang);
    assert.match(d, /ABC Stores/);
    assert.match(d, /12,000/);
    assert.match(d, /INV-001/);
  }
  // a payment with nothing but an amount still drafts a polite message
  assert.ok(draftFollowup({ amount: 500 }, 'gu').length > 20);
});

test('summarize handles an empty list and rows without a date', () => {
  assert.deepEqual(summarize([], NOW), { total: 0, pending: 0, done: 0, overdue: 0, today: 0, amount: 0 });
  const s = summarize([{ kind: 'task', status: 'pending' }], NOW);
  assert.equal(s.pending, 1);
  assert.equal(s.overdue, 0);
  assert.equal(isOverdue({ status: 'pending' }, NOW), false);
});

test('toInsert trims a very long title and never returns an unknown kind', () => {
  const row = toInsert({ kind: 'nope', title: 'x'.repeat(500) }, { workspace_id: 'w' });
  assert.equal(row.kind, 'task');
  assert.equal(row.title.length, 200);
  assert.equal(row.status, 'pending');
});

test('money helpers tolerate missing or odd values', () => {
  assert.equal(sumAmounts([{ amount: null }, { amount: '50' }, {}]), 50);
  assert.deepEqual(sumByCategory([{ category: 'weird', amount: 10 }]), [{ category: 'other', total: 10 }]);
  assert.deepEqual(dailyTotals([{ amount: 10 }]), []);
  assert.equal(budgetStatus(0, 0).set, false);
  assert.equal(formatINR(1234.5), '₹1,234.5');
  assert.equal(parseAmount('₹ 1,20,000'), 120000);
});
