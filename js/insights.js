/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — SAVE insights (pure functions, no DOM, zero dependencies).
// Expenses are commitment rows: { kind: 'expense', amount, category, due_at }.
// Every function takes `now` explicitly so it stays deterministic and testable.
// Budget lives in localStorage under `ds_budget_<workspaceId>`; the caller reads it
// and passes the number in — nothing here touches storage or the DOM.

const MS_DAY = 24 * 60 * 60 * 1000;
const CLOSED = new Set(['done', 'verified', 'cancelled', 'deleted']);

function r2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function toDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function toNow(now) {
  const d = toDate(now);
  return d || new Date();
}

// An expense row is kind 'expense'; rows without a kind are accepted as expenses too,
// so a caller that already filtered the list can pass it straight in.
function isExpense(row) {
  return !!row && (row.kind === undefined || row.kind === null || row.kind === 'expense');
}

function expenseDate(row) {
  return toDate(row && (row.due_at || row.created_at));
}

// monthIndex may be -1 or 12; Date normalises it to the right calendar month.
function inMonth(row, year, monthIndex) {
  const d = expenseDate(row);
  if (!d) return false;
  const target = new Date(year, monthIndex, 1);
  return d.getFullYear() === target.getFullYear() && d.getMonth() === target.getMonth();
}

function totalOf(list) {
  return r2(list.reduce((a, c) => a + (Number(c && c.amount) || 0), 0));
}

function categoryTotals(list) {
  const map = {};
  for (const c of list) {
    const cat = (c && typeof c.category === 'string' && c.category) || 'other';
    map[cat] = (map[cat] || 0) + (Number(c.amount) || 0);
  }
  return map;
}

// Largest category of this calendar month, compared with the same category last month.
// Returns { category, thisMonth, lastMonth, pct }.
// pct is the percent change vs last month, or null when there is no last-month
// baseline (0 → something). With no expenses at all: { category: null, 0, 0, 0 }.
export function topCategoryDelta(expenses, now = new Date()) {
  const n = toNow(now);
  const list = (Array.isArray(expenses) ? expenses : []).filter(isExpense);
  const y = n.getFullYear();
  const m = n.getMonth();

  const thisMap = categoryTotals(list.filter((c) => inMonth(c, y, m)));
  const lastMap = categoryTotals(list.filter((c) => inMonth(c, y, m - 1)));

  const categories = [...new Set([...Object.keys(thisMap), ...Object.keys(lastMap)])];
  if (categories.length === 0) return { category: null, thisMonth: 0, lastMonth: 0, pct: 0 };

  categories.sort((a, b) => {
    const ta = thisMap[a] || 0;
    const tb = thisMap[b] || 0;
    if (tb !== ta) return tb - ta;
    const la = lastMap[a] || 0;
    const lb = lastMap[b] || 0;
    if (lb !== la) return lb - la;
    return a < b ? -1 : a > b ? 1 : 0;
  });

  const category = categories[0];
  const thisMonth = r2(thisMap[category] || 0);
  const lastMonth = r2(lastMap[category] || 0);
  let pct;
  if (lastMonth > 0) pct = Math.round(((thisMonth - lastMonth) / lastMonth) * 100);
  else if (thisMonth > 0) pct = null;
  else pct = 0;

  return { category, thisMonth, lastMonth, pct };
}

// Average spend per day so far this calendar month (month-to-date total ÷ day of month).
export function avgDailySpend(expenses, now = new Date()) {
  const n = toNow(now);
  const list = (Array.isArray(expenses) ? expenses : []).filter(isExpense)
    .filter((c) => inMonth(c, n.getFullYear(), n.getMonth()));
  if (list.length === 0) return 0;
  const dayOfMonth = n.getDate();
  return r2(totalOf(list) / dayOfMonth);
}

// How many days the remaining budget lasts at the current pace (spent ÷ day of month).
// null when no budget is set (budget <= 0). 0 once the budget is spent or exceeded.
// Never more than the days left in the month (including today): a full budget
// comfortably lasts to month end.
export function daysLeftInBudget(spent, budget, now = new Date()) {
  const n = toNow(now);
  const b = Number(budget) || 0;
  if (b <= 0) return null;

  const daysInMonth = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
  const daysRemaining = daysInMonth - n.getDate() + 1;
  const s = Math.max(0, Number(spent) || 0);
  if (s <= 0) return daysRemaining;
  if (s >= b) return 0;

  const rate = s / n.getDate();
  const raw = (b - s) / rate;
  return Math.max(0, Math.min(daysRemaining, Math.floor(raw)));
}

// The single largest expense of this calendar month, or null.
// Ties go to the earlier due date.
export function biggestExpense(expenses, now = new Date()) {
  const n = toNow(now);
  const list = (Array.isArray(expenses) ? expenses : []).filter(isExpense)
    .filter((c) => inMonth(c, n.getFullYear(), n.getMonth()));
  let best = null;
  let bestAt = 0;
  for (const c of list) {
    const amount = Number(c.amount) || 0;
    const at = (expenseDate(c) || n).getTime();
    if (!best || amount > (Number(best.amount) || 0)
      || (amount === (Number(best.amount) || 0) && at < bestAt)) {
      best = c;
      bestAt = at;
    }
  }
  return best;
}

// Open commitments due between now and `days` days from now (inclusive), soonest first.
// A row explicitly marked recurring: false (or meta.recurring: false) is skipped;
// commitments have no recurring field yet, so every upcoming open one counts.
export function recurringDueSoon(commitments, now = new Date(), days = 7) {
  const n = toNow(now);
  const span = (Number.isFinite(Number(days)) ? Number(days) : 7) * MS_DAY;
  const from = n.getTime();
  const to = from + span;

  return (Array.isArray(commitments) ? commitments : [])
    .filter((c) => {
      if (!c) return false;
      if (c.status && CLOSED.has(c.status)) return false;
      if (c.recurring === false || (c.meta && c.meta.recurring === false)) return false;
      const d = toDate(c.due_at);
      if (!d) return false;
      const t = d.getTime();
      return t >= from && t <= to;
    })
    .sort((a, b) => toDate(a.due_at).getTime() - toDate(b.due_at).getTime());
}

// Savings goal progress as a whole percent, clamped to 0..100. 0 when no goal is set.
export function savingsGoalProgress(saved, goal) {
  const g = Number(goal) || 0;
  if (g <= 0) return 0;
  const s = Math.max(0, Number(saved) || 0);
  return Math.max(0, Math.min(100, Math.round((s / g) * 100)));
}

function money(n) {
  const v = r2(n);
  return '₹' + (Number.isInteger(v) ? v : v.toFixed(2));
}

// The insight cards for the SAVE page: [{ key, value, note }].
// Keys: top_category, avg_daily, budget_days, biggest_expense, goal_progress.
// Cards with nothing to say are left out (no budget → no budget_days, no goal → no goal_progress).
export function buildInsights({ expenses, budget, goal, saved } = {}, now = new Date()) {
  const n = toNow(now);
  const list = (Array.isArray(expenses) ? expenses : []).filter(isExpense);
  const out = [];

  const top = topCategoryDelta(list, n);
  if (top.category) {
    const change = top.pct === null ? 'new this month'
      : top.pct === 0 ? 'same as last month'
        : `${top.pct > 0 ? 'up' : 'down'} ${Math.abs(top.pct)}% vs last month`;
    out.push({
      key: 'top_category',
      value: top.category,
      note: `${money(top.thisMonth)} this month, ${change}`
    });
  }

  const daily = avgDailySpend(list, n);
  out.push({
    key: 'avg_daily',
    value: daily,
    note: `Average daily spend this month: ${money(daily)}`
  });

  const b = Number(budget) || 0;
  if (b > 0) {
    const spent = totalOf(list.filter((c) => inMonth(c, n.getFullYear(), n.getMonth())));
    const daysLeft = daysLeftInBudget(spent, b, n);
    const over = spent > b;
    out.push({
      key: 'budget_days',
      value: daysLeft,
      note: over
        ? `Over budget by ${money(spent - b)} (${money(spent)} of ${money(b)})`
        : `${money(spent)} of ${money(b)} spent, ${daysLeft} day${daysLeft === 1 ? '' : 's'} left at this pace`
    });
  }

  const biggest = biggestExpense(list, n);
  if (biggest) {
    const label = biggest.title || biggest.category || 'expense';
    out.push({
      key: 'biggest_expense',
      value: r2(biggest.amount),
      note: `Biggest expense this month: ${label} (${money(biggest.amount)})`
    });
  }

  // goal may be a number (target) with `saved` alongside, or an object { saved, goal }
  const goalObj = goal && typeof goal === 'object' ? goal : null;
  const g = Number(goalObj ? (goalObj.goal ?? goalObj.target ?? goalObj.amount) : goal) || 0;
  const sv = Math.max(0, Number(goalObj ? (goalObj.saved ?? 0) : (saved ?? 0)) || 0);
  if (g > 0) {
    const pct = savingsGoalProgress(sv, g);
    out.push({
      key: 'goal_progress',
      value: pct,
      note: `${money(sv)} of the ${money(g)} savings goal (${pct}%)`
    });
  }

  return out;
}
