/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Reports page logic (pure functions, no DOM, zero dependencies).
// The helpers below mirror js/expenses.js (dateKey, sumByCategory, paymentDirection)
// and js/commitments.js (isOverdue), kept local so this module runs standalone.

/* ------------------------------------------------------------------ helpers */

function toDate(v) {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (v == null || v === '') return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function dateKey(v) {
  const d = toDate(v);
  if (!d) return '';
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function endOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function arr(v) {
  return Array.isArray(v) ? v : [];
}

// Date an item belongs to: due date first, then created date (same as expenses.js).
function itemDate(c) {
  return toDate(c && (c.due_at || c.created_at));
}

// A range is {start, end, now}. `now` is the reference clock for "overdue";
// weekRange/monthRange fill it in, a plain {start, end} falls back to the wall clock.
function normRange(range) {
  if (!range) return null;
  const start = toDate(range.start);
  const end = toDate(range.end);
  if (!start || !end) return null;
  return { start, end, now: toDate(range.now) || new Date() };
}

function inRange(date, r) {
  if (!r) return true;
  if (!date) return false;
  return date.getTime() >= r.start.getTime() && date.getTime() <= r.end.getTime();
}

function isDone(c) {
  return c.status === 'done' || c.status === 'verified';
}

function isOverdue(c, now) {
  if (!c || !c.due_at || isDone(c)) return false;
  const t = toDate(c.due_at);
  return !!t && t.getTime() < now.getTime();
}

function paymentDirection(c) {
  return (c && c.meta && c.meta.direction === 'payable') ? 'payable' : 'receivable';
}

/* -------------------------------------------------------------------- ranges */

// Monday → Sunday week containing `now`, local time, both ends inclusive.
export function weekRange(now = new Date()) {
  const n = toDate(now) || new Date();
  const back = (n.getDay() + 6) % 7; // days since Monday (Sun=0 → 6)
  const monday = new Date(n.getFullYear(), n.getMonth(), n.getDate() - back);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  return { start: startOfDay(monday), end: endOfDay(sunday), now: n };
}

// Calendar month containing `now`, local time, both ends inclusive.
export function monthRange(now = new Date()) {
  const n = toDate(now) || new Date();
  const first = new Date(n.getFullYear(), n.getMonth(), 1);
  const last = new Date(n.getFullYear(), n.getMonth() + 1, 0);
  return { start: startOfDay(first), end: endOfDay(last), now: n };
}

/* ------------------------------------------------------------------ sections */

// Task counts inside the range. Tasks without a date fall outside a range.
export function tasksSummary(commitments, range) {
  const r = normRange(range);
  const ref = r ? r.now : new Date();
  const list = arr(commitments).filter((c) => c && c.kind === 'task' && inRange(itemDate(c), r));
  const done = list.filter(isDone).length;
  return {
    done,
    pending: list.length - done,
    overdue: list.filter((c) => isOverdue(c, ref)).length
  };
}

// Expenses in the range grouped by category, biggest first → [{category, total}].
export function spendingByCategory(commitments, range) {
  const r = normRange(range);
  const map = {};
  for (const c of arr(commitments)) {
    if (!c || c.kind !== 'expense' || !inRange(itemDate(c), r)) continue;
    const key = c.category || 'other';
    map[key] = (map[key] || 0) + (Number(c.amount) || 0);
  }
  return Object.keys(map)
    .map((category) => ({ category, total: round2(map[category]) }))
    .sort((a, b) => b.total - a.total);
}

// Payments in the range: meta.direction === 'payable' → payable, everything else receivable.
export function paymentsSummary(commitments, range) {
  const r = normRange(range);
  let receivable = 0;
  let payable = 0;
  for (const c of arr(commitments)) {
    if (!c || c.kind !== 'payment' || !inRange(itemDate(c), r)) continue;
    const amount = Number(c.amount) || 0;
    if (paymentDirection(c) === 'payable') payable += amount;
    else receivable += amount;
  }
  return { receivable: round2(receivable), payable: round2(payable) };
}

// Vendor funnel: call attempts made, quotes received, bookings that were not cancelled.
export function vendorSummary(attempts, quotes, bookings) {
  return {
    calls: arr(attempts).length,
    quotes: arr(quotes).length,
    booked: arr(bookings).filter((b) => b && b.status !== 'CANCELLED').length
  };
}

// Learning scores by day, oldest first → [{date: 'YYYY-MM-DD', score}].
// Several sessions on one day are averaged and rounded.
export function learningTrend(sessions) {
  const map = {};
  for (const s of arr(sessions)) {
    const d = toDate(s && s.created_at);
    if (!d) continue;
    const k = dateKey(d);
    const score = Number(s.score);
    if (!Number.isFinite(score)) continue;
    if (!map[k]) map[k] = { sum: 0, n: 0 };
    map[k].sum += score;
    map[k].n += 1;
  }
  return Object.keys(map).sort().map((date) => ({
    date,
    score: Math.round(map[date].sum / map[date].n)
  }));
}

/* -------------------------------------------------------------------- report */

export function buildReport(data = {}, range) {
  const d = data || {};
  const r = normRange(range) || monthRange(new Date());
  const spending = spendingByCategory(d.commitments, r);
  return {
    range: { start: r.start, end: r.end },
    tasks: tasksSummary(d.commitments, r),
    spending,
    spendingTotal: round2(spending.reduce((a, s) => a + s.total, 0)),
    payments: paymentsSummary(d.commitments, r),
    vendors: vendorSummary(d.attempts, d.quotes, d.bookings),
    learning: learningTrend(d.sessions)
  };
}
