import test from 'node:test';
import assert from 'node:assert/strict';
import {
  weekRange, monthRange, tasksSummary, spendingByCategory, paymentsSummary,
  vendorSummary, learningTrend, buildReport
} from '../js/reports.js';

// Fixed clock: Sat 26 Dec 2026, 09:00 local time.
const NOW = new Date(2026, 11, 26, 9, 0, 0);

const day = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h, 0, 0).toISOString();

/* ------------------------------------------------------------------ ranges */

test('weekRange: Saturday 26 Dec 2026 → Mon 21 … Sun 27 Dec', () => {
  const r = weekRange(NOW);
  assert.deepEqual(day(r.start), [2026, 12, 21]);
  assert.deepEqual(day(r.end), [2026, 12, 27]);
  assert.equal(r.start.getHours(), 0);
  assert.equal(r.end.getHours(), 23);
  assert.equal(r.end.getMilliseconds(), 999);
  assert.deepEqual(day(r.now), [2026, 12, 26]);
});

test('weekRange: a Monday starts its own week, a Sunday ends it', () => {
  const mon = weekRange(new Date(2026, 11, 21, 8, 0, 0));
  assert.deepEqual(day(mon.start), [2026, 12, 21]);
  assert.deepEqual(day(mon.end), [2026, 12, 27]);

  const sun = weekRange(new Date(2026, 11, 27, 23, 30, 0));
  assert.deepEqual(day(sun.start), [2026, 12, 21]);
  assert.deepEqual(day(sun.end), [2026, 12, 27]);
});

test('weekRange: crosses a month and year boundary', () => {
  const r = weekRange(new Date(2026, 11, 31, 10, 0, 0)); // Thu 31 Dec 2026
  assert.deepEqual(day(r.start), [2026, 12, 28]);
  assert.deepEqual(day(r.end), [2027, 1, 3]);
});

test('monthRange: December 2026 is 1 → 31, February 2026 is 1 → 28', () => {
  const dec = monthRange(NOW);
  assert.deepEqual(day(dec.start), [2026, 12, 1]);
  assert.deepEqual(day(dec.end), [2026, 12, 31]);
  assert.equal(dec.end.getHours(), 23);

  const feb = monthRange(new Date(2026, 1, 14, 6, 0, 0));
  assert.deepEqual(day(feb.start), [2026, 2, 1]);
  assert.deepEqual(day(feb.end), [2026, 2, 28]);

  const leap = monthRange(new Date(2028, 1, 1, 0, 0, 0));
  assert.deepEqual(day(leap.end), [2028, 2, 29]);
});

/* ------------------------------------------------------------------- tasks */

const TASKS = [
  { kind: 'task', title: 'a', status: 'done', due_at: at(2026, 12, 21, 10) },
  { kind: 'task', title: 'b', status: 'verified', due_at: at(2026, 12, 23, 10) },
  { kind: 'task', title: 'c', status: 'pending', due_at: at(2026, 12, 24, 10) }, // overdue
  { kind: 'task', title: 'd', status: 'confirmed', due_at: at(2026, 12, 28, 10) }, // next week
  { kind: 'task', title: 'e', status: 'pending', due_at: at(2026, 12, 26, 18) }, // today, later
  { kind: 'expense', title: 'f', status: 'pending', amount: 100, category: 'food', due_at: at(2026, 12, 22) }
];

test('tasksSummary: counts done / pending / overdue inside the week only', () => {
  const s = tasksSummary(TASKS, weekRange(NOW));
  assert.deepEqual(s, { done: 2, pending: 2, overdue: 1 });
});

test('tasksSummary: next week sees only the task due on 28 Dec', () => {
  const next = weekRange(new Date(2026, 11, 29, 9, 0, 0));
  assert.deepEqual(tasksSummary(TASKS, next), { done: 0, pending: 1, overdue: 1 });
});

test('tasksSummary: no range means everything, empty input is safe', () => {
  const all = tasksSummary(TASKS, null);
  assert.equal(all.done, 2);
  assert.equal(all.pending, 3); // overdue here depends on the wall clock, so not asserted
  assert.deepEqual(tasksSummary([], weekRange(NOW)), { done: 0, pending: 0, overdue: 0 });
  assert.deepEqual(tasksSummary(undefined, weekRange(NOW)), { done: 0, pending: 0, overdue: 0 });
});

/* ---------------------------------------------------------------- spending */

const MONEY = [
  { kind: 'expense', amount: 450, category: 'groceries', due_at: at(2026, 12, 22) },
  { kind: 'expense', amount: 300, category: 'fuel', due_at: at(2026, 12, 23) },
  { kind: 'expense', amount: 250, category: 'food', due_at: at(2026, 12, 25) },
  { kind: 'expense', amount: 120.5, category: 'food', due_at: at(2026, 12, 26) },
  { kind: 'expense', amount: 999, category: 'food', due_at: at(2026, 11, 30) }, // last month
  { kind: 'payment', amount: 5000, due_at: at(2026, 12, 24), meta: { direction: 'payable' } },
  { kind: 'payment', amount: 1200, due_at: at(2026, 12, 23), meta: { direction: 'receivable' } }
];

test('spendingByCategory: groups the week, biggest first, excludes other months and kinds', () => {
  assert.deepEqual(spendingByCategory(MONEY, weekRange(NOW)), [
    { category: 'groceries', total: 450 },
    { category: 'food', total: 370.5 },
    { category: 'fuel', total: 300 }
  ]);
});

test('spendingByCategory: the month adds November-free December total; unknown category → other', () => {
  const dec = spendingByCategory(MONEY, monthRange(NOW));
  assert.deepEqual(dec, [
    { category: 'groceries', total: 450 },
    { category: 'food', total: 370.5 },
    { category: 'fuel', total: 300 }
  ]);
  const odd = spendingByCategory([{ kind: 'expense', amount: 80, due_at: at(2026, 12, 26) }], monthRange(NOW));
  assert.deepEqual(odd, [{ category: 'other', total: 80 }]);
});

/* ---------------------------------------------------------------- payments */

test('paymentsSummary: payable vs receivable inside the range', () => {
  assert.deepEqual(paymentsSummary(MONEY, weekRange(NOW)), { receivable: 1200, payable: 5000 });
  assert.deepEqual(paymentsSummary(MONEY, monthRange(new Date(2026, 10, 10))), { receivable: 0, payable: 0 });
  const split = paymentsSummary([
    { kind: 'payment', amount: 500, due_at: at(2026, 12, 22), meta: { direction: 'receivable' } },
    { kind: 'payment', amount: 200.25, due_at: at(2026, 12, 22) }, // no meta → receivable
    { kind: 'payment', amount: 300, due_at: at(2026, 12, 22), meta: { direction: 'payable' } }
  ], weekRange(NOW));
  assert.deepEqual(split, { receivable: 700.25, payable: 300 });
});

/* ----------------------------------------------------------------- vendors */

test('vendorSummary: counts calls, quotes and non-cancelled bookings', () => {
  const attempts = [{ status: 'COMPLETED' }, { status: 'NO_ANSWER' }, { status: 'RINGING' }];
  const quotes = [{ total_inr: 1200 }, { total_inr: 950 }];
  const bookings = [{ status: 'CONFIRMED' }, { status: 'CANCELLED' }, { status: 'PENDING_ADDRESS_APPROVAL' }];
  assert.deepEqual(vendorSummary(attempts, quotes, bookings), { calls: 3, quotes: 2, booked: 2 });
  assert.deepEqual(vendorSummary([], [], []), { calls: 0, quotes: 0, booked: 0 });
  assert.deepEqual(vendorSummary(undefined, undefined, undefined), { calls: 0, quotes: 0, booked: 0 });
});

/* ---------------------------------------------------------------- learning */

test('learningTrend: one point per day, averaged, oldest first', () => {
  const sessions = [
    { score: 80, created_at: at(2026, 12, 24, 9) },
    { score: 40, created_at: at(2026, 12, 24, 20) }, // same day → avg 60
    { score: 55, created_at: at(2026, 12, 22, 9) },
    { score: 90, created_at: at(2026, 12, 26, 9) },
    { created_at: at(2026, 12, 23, 9) }, // no score → skipped
    { score: 70 } // no date → skipped
  ];
  assert.deepEqual(learningTrend(sessions), [
    { date: '2026-12-22', score: 55 },
    { date: '2026-12-24', score: 60 },
    { date: '2026-12-26', score: 90 }
  ]);
  assert.deepEqual(learningTrend([]), []);
});

/* ------------------------------------------------------------------ report */

test('buildReport: one object with every section for the week', () => {
  const report = buildReport({
    commitments: [...TASKS, ...MONEY],
    sessions: [
      { score: 60, created_at: at(2026, 12, 22, 9) },
      { score: 80, created_at: at(2026, 12, 24, 9) }
    ],
    attempts: [{ status: 'COMPLETED' }, { status: 'NO_ANSWER' }],
    quotes: [{ total_inr: 1200 }],
    bookings: [{ status: 'CONFIRMED' }, { status: 'CANCELLED' }]
  }, weekRange(NOW));

  assert.deepEqual(Object.keys(report).sort(),
    ['learning', 'payments', 'range', 'spending', 'spendingTotal', 'tasks', 'vendors']);
  assert.deepEqual(day(report.range.start), [2026, 12, 21]);
  assert.deepEqual(day(report.range.end), [2026, 12, 27]);
  assert.deepEqual(report.tasks, { done: 2, pending: 2, overdue: 1 });
  assert.deepEqual(report.spending, [
    { category: 'food', total: 470.5 }, // 370.5 expenses + 100 from TASKS
    { category: 'groceries', total: 450 },
    { category: 'fuel', total: 300 }
  ]);
  assert.equal(report.spendingTotal, 1220.5);
  assert.deepEqual(report.payments, { receivable: 1200, payable: 5000 });
  assert.deepEqual(report.vendors, { calls: 2, quotes: 1, booked: 1 });
  assert.deepEqual(report.learning, [
    { date: '2026-12-22', score: 60 },
    { date: '2026-12-24', score: 80 }
  ]);
});

test('buildReport: empty data still returns every section', () => {
  const report = buildReport({}, weekRange(NOW));
  assert.deepEqual(report.tasks, { done: 0, pending: 0, overdue: 0 });
  assert.deepEqual(report.spending, []);
  assert.equal(report.spendingTotal, 0);
  assert.deepEqual(report.payments, { receivable: 0, payable: 0 });
  assert.deepEqual(report.vendors, { calls: 0, quotes: 0, booked: 0 });
  assert.deepEqual(report.learning, []);
  assert.equal(buildReport().learning.length, 0); // no args at all
});
