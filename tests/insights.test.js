// Tests for the SAVE insights module. Run: node --test insights.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  topCategoryDelta, avgDailySpend, daysLeftInBudget, biggestExpense,
  recurringDueSoon, savingsGoalProgress, buildInsights
} from '../js/insights.js';

const exp = (amount, category, due_at, extra = {}) => ({ kind: 'expense', amount, category, due_at, ...extra });
const local = (y, m, d, h = 10) => new Date(y, m - 1, d, h, 0, 0, 0).toISOString();

test('empty data: every function stays safe and quiet', () => {
  const now = new Date(2026, 11, 15, 12);
  assert.deepEqual(topCategoryDelta([], now), { category: null, thisMonth: 0, lastMonth: 0, pct: 0 });
  assert.equal(avgDailySpend([], now), 0);
  assert.equal(biggestExpense([], now), null);
  assert.deepEqual(recurringDueSoon([], now), []);
  assert.equal(savingsGoalProgress(0, 0), 0);

  // non-array / missing input is treated as empty, never throws
  assert.equal(avgDailySpend(null, now), 0);
  assert.deepEqual(recurringDueSoon(undefined, now), []);
  const cards = buildInsights({}, now);
  assert.ok(Array.isArray(cards));
  assert.deepEqual(cards.map((c) => c.key), ['avg_daily']);
  assert.equal(cards[0].value, 0);
});

test('topCategoryDelta picks the biggest category this month and its change vs last month', () => {
  const now = new Date(2026, 11, 20, 12); // Dec 2026
  const expenses = [
    exp(500, 'food', local(2026, 12, 3)),
    exp(200, 'food', local(2026, 12, 9)),
    exp(300, 'groceries', local(2026, 12, 4)),
    exp(400, 'food', local(2026, 11, 5)), // last month
    exp(900, 'fuel', local(2026, 11, 8)) // last month, bigger but irrelevant now
  ];
  const d = topCategoryDelta(expenses, now);
  assert.equal(d.category, 'food');
  assert.equal(d.thisMonth, 700);
  assert.equal(d.lastMonth, 400);
  assert.equal(d.pct, 75);
});

test('topCategoryDelta: month boundary — Dec 31 belongs to last month, Jan 1 to this month', () => {
  const now = new Date(2027, 0, 1, 9); // 1 Jan 2027
  const expenses = [
    exp(1200, 'groceries', local(2026, 12, 31, 23)), // 31 Dec 2026, local time
    exp(400, 'groceries', local(2027, 1, 1, 8))
  ];
  const d = topCategoryDelta(expenses, now);
  assert.equal(d.category, 'groceries');
  assert.equal(d.thisMonth, 400);
  assert.equal(d.lastMonth, 1200);
  assert.equal(d.pct, -67);
});

test('topCategoryDelta: new category with no last-month baseline has pct null', () => {
  const now = new Date(2026, 11, 10, 12);
  const d = topCategoryDelta([exp(250, 'medicine', local(2026, 12, 2))], now);
  assert.deepEqual(d, { category: 'medicine', thisMonth: 250, lastMonth: 0, pct: null });
});

test('topCategoryDelta ignores other kinds (tasks/payments) and undated rows', () => {
  const now = new Date(2026, 11, 10, 12);
  const rows = [
    { kind: 'task', amount: 9999, category: 'food', due_at: local(2026, 12, 2) },
    { kind: 'payment', amount: 5000, category: 'food', due_at: local(2026, 12, 2) },
    exp(100, 'food', null),
    exp(150, 'groceries', local(2026, 12, 5))
  ];
  const d = topCategoryDelta(rows, now);
  assert.equal(d.category, 'groceries');
  assert.equal(d.thisMonth, 150);
});

test('avgDailySpend divides month-to-date spend by the day of the month', () => {
  const now = new Date(2026, 11, 10, 18); // day 10
  const expenses = [
    exp(300, 'food', local(2026, 12, 1)),
    exp(700, 'groceries', local(2026, 12, 9)),
    exp(1000, 'fuel', local(2026, 11, 15)) // last month, excluded
  ];
  assert.equal(avgDailySpend(expenses, now), 100);
  assert.equal(avgDailySpend([exp(250, 'food', local(2026, 12, 2))], new Date(2026, 11, 1, 12)), 250);
});

test('daysLeftInBudget: null without a budget, 0 when over budget', () => {
  const now = new Date(2026, 11, 10, 12); // 10 days spent of 31 → 22 days remain
  assert.equal(daysLeftInBudget(500, 0, now), null);
  assert.equal(daysLeftInBudget(500, null, now), null);
  assert.equal(daysLeftInBudget(500, -100, now), null);

  // spent 1000 of 1000 → nothing left
  assert.equal(daysLeftInBudget(1000, 1000, now), 0);
  // spent 1500 of 1000 → over budget, still 0 days
  assert.equal(daysLeftInBudget(1500, 1000, now), 0);
});

test('daysLeftInBudget: budget lasts to month end when spending is light, else at pace', () => {
  const now = new Date(2026, 11, 10, 12); // day 10, 22 days left in December
  // spent 100 in 10 days → rate 10/day, remaining 400 → 40 days, capped at 22
  assert.equal(daysLeftInBudget(100, 500, now), 22);
  // spent 500 in 10 days → rate 50/day, remaining 500 → 10 days
  assert.equal(daysLeftInBudget(500, 1000, now), 10);
  // nothing spent → full month remains
  assert.equal(daysLeftInBudget(0, 1000, now), 22);
});

test('biggestExpense returns the largest expense this month only', () => {
  const now = new Date(2026, 11, 20, 12);
  const big = exp(2500, 'fuel', local(2026, 12, 12));
  const expenses = [
    exp(200, 'food', local(2026, 12, 2)),
    big,
    exp(9000, 'bill', local(2026, 11, 2)), // last month, ignored
    exp(2500, 'food', local(2026, 12, 14)) // same amount, later date → loses
  ];
  const top = biggestExpense(expenses, now);
  assert.equal(top.amount, 2500);
  assert.equal(top.category, 'fuel');
  assert.equal(top.due_at, big.due_at);
});

test('recurringDueSoon returns open commitments in the window, soonest first', () => {
  const now = new Date(2026, 11, 26, 9);
  const soon = (offsetDays, extra = {}) => ({
    kind: 'expense', amount: 500, category: 'bill', status: 'pending',
    due_at: new Date(now.getTime() + offsetDays * 86400000).toISOString(), ...extra
  });
  const rows = [
    soon(5, { title: 'electricity' }),
    soon(1, { title: 'rent' }),
    soon(-2, { title: 'overdue' }), // before now → excluded
    soon(10, { title: 'too far' }), // outside 7 days → excluded
    soon(2, { title: 'done', status: 'done' }), // closed → excluded
    soon(3, { title: 'no recur', meta: { recurring: false } }), // explicitly off
    { kind: 'task', title: 'no date', due_at: null }
  ];
  const due = recurringDueSoon(rows, now);
  assert.deepEqual(due.map((r) => r.title), ['rent', 'electricity']);
  // custom window
  const wider = recurringDueSoon(rows, now, 14);
  assert.deepEqual(wider.map((r) => r.title), ['rent', 'electricity', 'too far']);
});

test('savingsGoalProgress returns a clamped whole percent', () => {
  assert.equal(savingsGoalProgress(0, 10000), 0);
  assert.equal(savingsGoalProgress(2500, 10000), 25);
  assert.equal(savingsGoalProgress(10000, 10000), 100);
  assert.equal(savingsGoalProgress(15000, 10000), 100);
  assert.equal(savingsGoalProgress(-500, 10000), 0);
  assert.equal(savingsGoalProgress(5000, 0), 0);
  assert.equal(savingsGoalProgress(3333, 10000), 33);
});

test('buildInsights over budget: reports 0 days left and the overspend', () => {
  const now = new Date(2026, 11, 10, 12);
  const expenses = [
    exp(800, 'food', local(2026, 12, 3), { title: 'બહારનું ખાવાનું' }),
    exp(700, 'groceries', local(2026, 12, 6), { title: 'કરિયાણું' })
  ];
  const cards = buildInsights({ expenses, budget: 1000, goal: 5000, saved: 1250 }, now);
  const byKey = Object.fromEntries(cards.map((c) => [c.key, c]));

  assert.equal(byKey.top_category.value, 'food');
  assert.match(byKey.top_category.note, /₹800 this month/);
  assert.equal(byKey.avg_daily.value, 150);
  assert.equal(byKey.budget_days.value, 0);
  assert.match(byKey.budget_days.note, /Over budget by ₹500/);
  assert.equal(byKey.biggest_expense.value, 800);
  assert.equal(byKey.goal_progress.value, 25);
  for (const c of cards) {
    assert.deepEqual(Object.keys(c).sort(), ['key', 'note', 'value']);
  }
});

test('buildInsights inside budget and with a goal object', () => {
  const now = new Date(2026, 11, 10, 12);
  const expenses = [exp(500, 'groceries', local(2026, 12, 5))];
  const cards = buildInsights({ expenses, budget: 1000, goal: { saved: 5000, goal: 20000 } }, now);
  const byKey = Object.fromEntries(cards.map((c) => [c.key, c]));
  assert.equal(byKey.budget_days.value, 10); // rate 50/day, 500 left
  assert.equal(byKey.goal_progress.value, 25);
  assert.equal(byKey.avg_daily.value, 50);
  // no budget / no goal → those cards are absent
  const slim = buildInsights({ expenses }, now).map((c) => c.key);
  assert.ok(!slim.includes('budget_days'));
  assert.ok(!slim.includes('goal_progress'));
});

test('buildInsights works across a month boundary with mixed-month data', () => {
  const now = new Date(2027, 0, 2, 12);
  const expenses = [
    exp(600, 'food', local(2026, 12, 28)),
    exp(300, 'food', local(2027, 1, 2))
  ];
  const cards = buildInsights({ expenses, budget: 3000 }, now);
  const byKey = Object.fromEntries(cards.map((c) => [c.key, c]));
  assert.equal(byKey.top_category.value, 'food');
  assert.equal(byKey.avg_daily.value, 150); // 300 over 2 days
  assert.equal(byKey.biggest_expense.value, 300); // December's 600 is not this month
  assert.equal(byKey.budget_days.value, 18); // ₹2700 left at ₹150/day → 18 days
});
