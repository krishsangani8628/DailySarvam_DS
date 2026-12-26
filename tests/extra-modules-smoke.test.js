// Integration smoke test for the 8 new modules (reports, insights, export, search,
// recurrence, receipt, notify, locale). Verifies the modules load together, expose
// a usable API surface, and cooperate on one realistic sample of workspace data.

import test from 'node:test';
import assert from 'node:assert/strict';

import * as reports from '../js/reports.js';
import * as insights from '../js/insights.js';
import * as exp from '../js/export.js';
import * as search from '../js/search.js';
import * as recurrence from '../js/recurrence.js';
import * as receipt from '../js/receipt.js';
import * as notify from '../js/notify.js';
import * as locale from '../js/locale.js';

// Fixed clock: Sat 26 Dec 2026, 09:00 local time.
const NOW = new Date(2026, 11, 26, 9, 0, 0);
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0, 0).toISOString();

const countFunctions = (mod) => Object.values(mod).filter((v) => typeof v === 'function').length;

// --- realistic sample: 3 expenses, 2 tasks, 1 learning session -----------------

const EXPENSES = [
  {
    id: 'e1', kind: 'expense', title: 'Shreeji Kirana Store',
    category: 'groceries', amount: 1250.5, due_at: at(2026, 12, 20), status: 'done'
  },
  {
    id: 'e2', kind: 'expense', title: 'Indian Oil Petrol Pump',
    category: 'fuel', amount: 2000, due_at: at(2026, 12, 22), status: 'done'
  },
  {
    id: 'e3', kind: 'expense', title: 'Apollo Pharmacy',
    category: 'medicine', amount: 345, due_at: at(2026, 12, 24), status: 'pending'
  }
];

const TASKS = [
  {
    id: 't1', kind: 'task', title: 'Pay electricity bill',
    due_at: at(2026, 12, 27), status: 'pending'
  },
  {
    id: 't2', kind: 'task', title: 'Call the plumber',
    due_at: at(2026, 12, 15), status: 'done'
  }
];

const SESSIONS = [
  {
    id: 's1', lesson_id: 'money-basics', score: 80,
    feedback: 'Good understanding of budgeting basics',
    created_at: at(2026, 12, 23)
  }
];

const SAMPLE = {
  commitments: [...EXPENSES, ...TASKS],
  sessions: SESSIONS,
  attempts: [{ id: 'a1' }],
  quotes: [{ id: 'q1' }],
  bookings: [{ id: 'b1', status: 'CONFIRMED' }]
};

// --- module surface ----------------------------------------------------------

test('reports exports at least 3 functions', () => {
  assert.ok(countFunctions(reports) >= 3);
  assert.equal(typeof reports.buildReport, 'function');
});

test('insights exports at least 3 functions', () => {
  assert.ok(countFunctions(insights) >= 3);
  assert.equal(typeof insights.buildInsights, 'function');
});

test('export exports at least 3 functions', () => {
  assert.ok(countFunctions(exp) >= 3);
  assert.equal(typeof exp.buildExport, 'function');
  assert.equal(typeof exp.validateExport, 'function');
});

test('search exports at least 3 functions', () => {
  assert.ok(countFunctions(search) >= 3);
  assert.equal(typeof search.searchAll, 'function');
});

test('recurrence exports at least 3 functions', () => {
  assert.ok(countFunctions(recurrence) >= 3);
  assert.equal(typeof recurrence.nextOccurrence, 'function');
});

test('receipt exports at least 3 functions', () => {
  assert.ok(countFunctions(receipt) >= 3);
  assert.equal(typeof receipt.receiptToExpense, 'function');
});

test('notify exports at least 3 functions', () => {
  assert.ok(countFunctions(notify) >= 3);
  assert.equal(typeof notify.isSupported, 'function');
});

test('locale exports at least 3 functions', () => {
  assert.ok(countFunctions(locale) >= 3);
  assert.equal(typeof locale.localeFor, 'function');
});

// --- main builders tolerate empty input --------------------------------------

test('main builders do not throw on empty input', () => {
  assert.doesNotThrow(() => reports.buildReport({}, reports.monthRange(NOW)));
  assert.doesNotThrow(() => insights.buildInsights({}, NOW));
  assert.doesNotThrow(() => exp.buildExport({}, { now: NOW }));
  assert.doesNotThrow(() => exp.buildExport(null, {}));
  assert.doesNotThrow(() => search.searchAll({}, ''));
  assert.doesNotThrow(() => receipt.receiptToExpense({}, NOW));
  assert.doesNotThrow(() => recurrence.nextOccurrence({ type: 'daily' }, NOW));
  assert.doesNotThrow(() => locale.formatDate('2026-12-26', 'or'));
});

test('empty report and empty insights return sane shapes', () => {
  const report = reports.buildReport({}, reports.monthRange(NOW));
  assert.equal(report.spendingTotal, 0);
  assert.deepEqual(report.spending, []);
  assert.deepEqual(report.tasks, { done: 0, pending: 0, overdue: 0 });
  assert.deepEqual(report.learning, []);

  const cards = insights.buildInsights({}, NOW);
  assert.ok(Array.isArray(cards));
  // Only avg_daily is always present when there is nothing to report.
  assert.ok(cards.some((c) => c.key === 'avg_daily'));
});

// --- realistic sample flows --------------------------------------------------

test('sample flows through reports.buildReport', () => {
  const report = reports.buildReport(SAMPLE, reports.monthRange(NOW));
  assert.equal(report.spendingTotal, 3595.5);
  assert.deepEqual(report.spending, [
    { category: 'fuel', total: 2000 },
    { category: 'groceries', total: 1250.5 },
    { category: 'medicine', total: 345 }
  ]);
  assert.deepEqual(report.tasks, { done: 1, pending: 1, overdue: 0 });
  assert.deepEqual(report.vendors, { calls: 1, quotes: 1, booked: 1 });
  assert.deepEqual(report.learning, [{ date: '2026-12-23', score: 80 }]);
});

test('sample flows through insights.buildInsights', () => {
  const cards = insights.buildInsights(
    { expenses: EXPENSES, budget: 5000, goal: 10000, saved: 4000 },
    NOW
  );
  const byKey = Object.fromEntries(cards.map((c) => [c.key, c]));
  assert.equal(byKey.top_category.value, 'fuel');
  assert.equal(byKey.top_category.note, '₹2000 this month, new this month');
  assert.ok(byKey.avg_daily);
  assert.equal(byKey.goal_progress.value, 40);
  assert.ok('budget_days' in byKey);
  assert.equal(typeof byKey.avg_daily.value, 'number');
});

// --- export round-trip -------------------------------------------------------

test('export.buildExport produces JSON accepted by validateExport', () => {
  const json = exp.buildExport(SAMPLE, { workspace: 'ws-1', now: NOW });
  assert.equal(typeof json, 'string');
  assert.equal(exp.validateExport(json), true);
  const parsed = JSON.parse(json);
  assert.equal(parsed.schema, exp.EXPORT_SCHEMA);
  assert.equal(parsed.data.commitments.length, 5);
  assert.equal(parsed.data.sessions.length, 1);
  // A tampered envelope is rejected.
  assert.equal(exp.validateExport(JSON.stringify({ schema: 'wrong' })), false);
});

test('export.expensesToCsv lists the 3 sample expenses', () => {
  const csv = exp.expensesToCsv(SAMPLE.commitments);
  const lines = csv.replace(/^\uFEFF/, '').trim().split('\r\n');
  assert.equal(lines[0], 'date,title,category,amount');
  assert.equal(lines.length, 4);
});

// --- search ------------------------------------------------------------------

test('search.searchAll finds a commitment by title', () => {
  const hits = search.searchAll(SAMPLE, 'electricity');
  assert.ok(hits.length >= 1);
  assert.equal(hits[0].kind, 'commitment');
  assert.equal(hits[0].id, 't1');
  assert.equal(hits[0].title, 'Pay electricity bill');
  assert.ok(hits[0].score > 0);
});

test('search.searchAll finds the sample expense and learning session too', () => {
  const petrol = search.searchAll(SAMPLE, 'petrol');
  assert.ok(petrol.some((h) => h.id === 'e2'));

  const lesson = search.searchAll(SAMPLE, 'money');
  assert.ok(lesson.some((h) => h.kind === 'learning' && h.id === 's1'));

  assert.deepEqual(search.searchAll(SAMPLE, ''), []);
  assert.deepEqual(search.searchAll(SAMPLE, 'zzzznotfound'), []);
});

// --- recurrence --------------------------------------------------------------

test('recurrence.nextOccurrence returns a future date', () => {
  const next = recurrence.nextOccurrence({ type: 'daily' }, NOW);
  assert.ok(next instanceof Date);
  assert.ok(next.getTime() > NOW.getTime());
  assert.equal(next.getFullYear(), 2026);
  assert.equal(next.getMonth(), 11);
  assert.equal(next.getDate(), 27);

  const weekly = recurrence.nextOccurrence({ type: 'weekly', weekday: 1 }, NOW); // next Monday
  assert.ok(weekly.getTime() > NOW.getTime());
  assert.equal(weekly.getDay(), 1);

  const monthly = recurrence.nextOccurrence({ type: 'monthly', day: 5, interval: 1 }, NOW);
  assert.ok(monthly.getTime() > NOW.getTime());
  assert.equal(monthly.getDate(), 5);
  assert.equal(monthly.getMonth(), 0); // January 2027
  assert.equal(monthly.getFullYear(), 2027);

  assert.throws(() => recurrence.nextOccurrence({ type: 'nope' }, NOW), TypeError);
});

// --- receipt -----------------------------------------------------------------

test('receipt.receiptToExpense returns kind "expense"', () => {
  const fields = receipt.parseReceiptFields({
    merchant: 'Shreeji Kirana Store',
    date: '2026-12-20',
    amount: '₹1,250.50',
    items: [{ name: 'Milk 1L', amount: '₹60' }, { name: 'Rice 5kg', amount: 590.5 }]
  });
  const draft = receipt.receiptToExpense(fields, NOW);
  assert.equal(draft.kind, 'expense');
  assert.equal(draft.amount, 1250.5);
  assert.equal(draft.title, 'Shreeji Kirana Store');
  assert.equal(draft.category, 'groceries');
  assert.equal(draft.due_at, '2026-12-20T00:00:00.000Z');
  // A receipt without an amount cannot become an expense.
  assert.equal(receipt.receiptToExpense({ merchant: 'X' }, NOW), null);
});

// --- notify ------------------------------------------------------------------

test('notify.isSupported() is false in Node and degrades safely', async () => {
  assert.equal(notify.isSupported(), false);
  assert.equal(notify.permissionState(), 'unsupported');
  assert.equal(await notify.requestPermission(), 'unsupported');
  assert.equal(notify.showNotification('Hello', 'Body'), false);
  assert.equal(notify.notifyDue([], Date.now()), 0);
});

// --- locale ------------------------------------------------------------------

test('locale.localeFor maps languages to BCP-47 locales', () => {
  assert.equal(locale.localeFor('or'), 'or-IN');
  assert.equal(locale.localeFor('od'), 'or-IN');
  assert.equal(locale.localeFor('gu'), 'gu-IN');
  assert.equal(locale.localeFor('hi-IN'), 'hi-IN');
  assert.equal(locale.localeFor('unknown'), 'en-IN');
  assert.equal(locale.localeFor(''), 'en-IN');
  assert.equal(locale.localeFor(null), 'en-IN');
});

test('locale formatting helpers return non-empty strings for the sample dates', () => {
  const d = '2026-12-26T09:00:00.000Z';
  assert.ok(locale.formatDate(d, 'or').length > 0);
  assert.ok(locale.formatTime(d, 'gu').length > 0);
  assert.ok(locale.formatDateTime(d, 'en').length > 0);
  assert.equal(typeof locale.formatNumber(1250.5, 'hi'), 'string');
  assert.equal(locale.formatDate('not-a-date', 'or'), '');
});

// --- cross-module smoke ------------------------------------------------------

test('one sample row can travel receipt -> export -> search -> report -> insights', () => {
  const draft = receipt.receiptToExpense(
    receipt.parseReceiptFields({ merchant: 'Indian Oil Petrol Pump', date: '2026-12-22', amount: '2000' }),
    NOW
  );
  assert.equal(draft.kind, 'expense');
  const commitments = [...EXPENSES, ...TASKS, { id: 'e4', ...draft, status: 'done' }];

  const json = exp.buildExport({ commitments, sessions: SESSIONS }, { now: NOW });
  assert.equal(exp.validateExport(json), true);

  const hits = search.searchAll({ commitments }, 'petrol');
  assert.ok(hits.length >= 2);

  const report = reports.buildReport({ commitments, sessions: SESSIONS }, reports.monthRange(NOW));
  assert.equal(report.spendingTotal, 5595.5);
  assert.equal(report.tasks.done, 1);

  const cards = insights.buildInsights({ expenses: commitments.filter((c) => c.kind === 'expense') }, NOW);
  assert.ok(cards.some((c) => c.key === 'top_category' && c.value === 'fuel'));
});
