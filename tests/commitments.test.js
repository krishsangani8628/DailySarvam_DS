import test from 'node:test';
import assert from 'node:assert/strict';
import {
  localExtract, parseDue, parseExtractResponse, parsePaymentLine, summarize, isOverdue,
  draftFollowup, toInsert
} from '../js/commitments.js';

// Fixed clock: 26 Dec 2026, 09:00 IST
const NOW = new Date('2026-12-26T03:30:00.000Z');

test('acceptance 1: one sentence → 3 task commitments with due date and person', () => {
  const text = 'કાલે સવારે 10 વાગ્યે મિટિંગ છે, મમ્મીની દવા લેવાની છે અને Plumberને ફોન કરવો છે.';
  const items = localExtract(text, NOW);
  assert.equal(items.length, 3);
  assert.ok(items.every((i) => i.kind === 'task'));
  assert.match(items[0].title, /મિટિંગ/);
  assert.equal(new Date(items[0].due_at).getDate(), 27);
  assert.equal(new Date(items[0].due_at).getHours(), 10);
  assert.match(items[1].title, /દવા/);
  assert.equal(items[1].person, 'મમ્મી');
  assert.equal(items[2].person, 'Plumber');
  assert.match(items[2].title, /ફોન/);
});

test('acceptance 2: expenses parse via parseExpenseText-equivalent path (amount + category)', () => {
  const items = localExtract('આજે દૂધ અને કરિયાણું ₹450, પેટ્રોલ ₹300 અને બહારનું ખાવાનું ₹250 થયું.', NOW);
  assert.equal(items.length, 3);
  assert.deepEqual(items.map((i) => i.amount), [450, 300, 250]);
  assert.deepEqual(items.map((i) => i.kind), ['expense', 'expense', 'expense']);
  assert.deepEqual(items.map((i) => i.category), ['groceries', 'fuel', 'food']);
  assert.equal(items.reduce((a, i) => a + i.amount, 0), 1000);
});

test('parseDue: day words, evening shift, explicit date, no date', () => {
  assert.equal(new Date(parseDue('કાલે સવારે 10 વાગ્યે', NOW)).getDate(), 27);
  const eve = new Date(parseDue('આજે સાંજે 7 વાગ્યે', NOW));
  assert.equal(eve.getHours(), 19);
  const dec28 = new Date(parseDue('due 28 Dec', NOW));
  assert.equal(dec28.getDate(), 28);
  assert.equal(dec28.getMonth(), 11);
  assert.equal(parseDue('કંઈ નહીં', NOW), null);
  // a past date rolls to next year
  const rolled = new Date(parseDue('5 Jan', NOW));
  assert.equal(rolled.getFullYear(), 2027);
});

test('parseExtractResponse: fenced JSON, bare array, junk', () => {
  const fenced = '```json\n{"items":[{"kind":"task","title":"મિટિંગ","due_at":"2026-12-27T04:30:00.000Z"}]}\n```';
  assert.equal(parseExtractResponse(fenced).length, 1);
  assert.equal(parseExtractResponse(fenced)[0].title, 'મિટિંગ');
  assert.equal(parseExtractResponse('[{"kind":"expense","title":"ચા","amount":"20"}]')[0].amount, 20);
  assert.deepEqual(parseExtractResponse('not json at all'), []);
  assert.deepEqual(parseExtractResponse('{"items":[]}'), []);
});

test('acceptance 3: payment line parses into a pending receivable', () => {
  const p = parsePaymentLine('ABC Stores / INV-001 / ₹12,000 / due 28 Dec / Pending', NOW);
  assert.equal(p.kind, 'payment');
  assert.equal(p.counterparty, 'ABC Stores');
  assert.equal(p.amount, 12000);
  assert.equal(p.meta.invoice, 'INV-001');
  assert.equal(p.status, 'pending');
  assert.equal(new Date(p.due_at).getDate(), 28);
  const draft = draftFollowup(p, 'gu');
  assert.match(draft, /ABC Stores/);
  assert.match(draft, /12,000/);
  assert.match(draft, /INV-001/);
  assert.match(draftFollowup(p, 'en'), /due on 28 Dec 2026/);
});

test('summarize + isOverdue', () => {
  const list = [
    { kind: 'task', status: 'pending', due_at: '2026-12-25T10:00:00.000Z' },
    { kind: 'task', status: 'done', due_at: '2026-12-25T10:00:00.000Z' },
    { kind: 'expense', status: 'confirmed', amount: 450, due_at: '2026-12-26T05:00:00.000Z' },
    { kind: 'task', status: 'pending', due_at: '2026-12-28T05:00:00.000Z' }
  ];
  const s = summarize(list, NOW);
  assert.equal(s.total, 4);
  assert.equal(s.pending, 3);
  assert.equal(s.done, 1);
  assert.equal(s.overdue, 1);
  assert.equal(s.today, 1);
  assert.equal(s.amount, 450);
  assert.equal(isOverdue(list[0], NOW), true);
  assert.equal(isOverdue(list[1], NOW), false);
  assert.equal(isOverdue(list[3], NOW), false);
});

test('toInsert builds a valid commitments row', () => {
  const row = toInsert({ kind: 'expense', title: 'દૂધ', amount: 60, category: 'groceries' }, { workspace_id: 'ws1', created_by: 'u1', source: 'voice' });
  assert.equal(row.workspace_id, 'ws1');
  assert.equal(row.kind, 'expense');
  assert.equal(row.status, 'confirmed');
  assert.equal(row.source, 'voice');
  assert.equal(row.created_by, 'u1');
  assert.equal(toInsert({ kind: 'weird', title: 'x' }).kind, 'task');
});
