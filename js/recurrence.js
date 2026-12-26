/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — recurrence engine (pure functions, no DOM, zero dependencies).
// A recurrence lives in commitments.meta.recurrence:
//   { type: 'daily' | 'weekly' | 'monthly' | 'every_n_days', interval, weekday (0-6), day (1-31) }
//
// All date math is done in LOCAL calendar terms (IST has no DST): a rule advances
// the wall-clock day/month and keeps the time-of-day of the base date.
// Month-end clamps: 31 Jan + 1 month -> 28 Feb (29 Feb in a leap year).

export const RECURRENCE_TYPES = ['daily', 'weekly', 'monthly', 'every_n_days'];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MAX_INTERVAL = 366;
const MAX_STEPS = 10000; // safety cap when skipping missed occurrences

function isPlainObject(x) {
  return !!x && typeof x === 'object' && !Array.isArray(x);
}

function isIntInRange(v, lo, hi) {
  return typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi;
}

export function validateRule(rule) {
  if (!isPlainObject(rule)) return false;
  if (!RECURRENCE_TYPES.includes(rule.type)) return false;

  // interval: optional for daily/weekly/monthly (default 1), required for every_n_days.
  if (rule.interval !== undefined && rule.interval !== null) {
    if (!isIntInRange(rule.interval, 1, MAX_INTERVAL)) return false;
  } else if (rule.type === 'every_n_days') {
    return false;
  }

  if (rule.type === 'weekly') {
    if (!isIntInRange(rule.weekday, 0, 6)) return false;
  }
  if (rule.type === 'monthly') {
    if (!isIntInRange(rule.day, 1, 31)) return false;
  }
  return true;
}

function toDate(d) {
  if (d instanceof Date) return new Date(d.getTime());
  if (typeof d === 'number' || typeof d === 'string') {
    const dt = new Date(d);
    return dt;
  }
  return new Date(NaN);
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function intervalOf(rule) {
  return rule.interval == null ? 1 : rule.interval;
}

// Copy the wall-clock time of `timeSource` onto (year, month, day), local time.
function atTime(year, month, day, timeSource) {
  return new Date(
    year, month, day,
    timeSource.getHours(), timeSource.getMinutes(), timeSource.getSeconds(), timeSource.getMilliseconds()
  );
}

// Build the occurrence of `rule` that falls in (or, for monthly, on the clamped day of)
// the given calendar month, and is strictly after `from`.
function stepOnce(rule, from) {
  const interval = intervalOf(rule);

  if (rule.type === 'daily' || rule.type === 'every_n_days') {
    return atTime(from.getFullYear(), from.getMonth(), from.getDate() + interval, from);
  }

  if (rule.type === 'weekly') {
    const cur = from.getDay();
    let addDays = (rule.weekday - cur + 7) % 7;
    if (addDays === 0) addDays = 7; // strictly after
    addDays += 7 * (interval - 1);
    return atTime(from.getFullYear(), from.getMonth(), from.getDate() + addDays, from);
  }

  // monthly
  const y = from.getFullYear();
  const m = from.getMonth();
  const day = Math.min(rule.day, daysInMonth(y, m));
  const sameMonth = atTime(y, m, day, from);
  if (sameMonth.getTime() > from.getTime()) return sameMonth;
  const targetMonth = m + interval;
  const ty = y + Math.floor(targetMonth / 12);
  const tm = ((targetMonth % 12) + 12) % 12;
  const tday = Math.min(rule.day, daysInMonth(ty, tm));
  return atTime(ty, tm, tday, from);
}

// First occurrence of `rule` strictly after `fromDate`.
// Throws TypeError on an invalid rule or an invalid date.
export function nextOccurrence(rule, fromDate) {
  if (!validateRule(rule)) throw new TypeError('invalid recurrence rule');
  const from = fromDate === undefined ? new Date() : toDate(fromDate);
  if (Number.isNaN(from.getTime())) throw new TypeError('invalid fromDate');
  return stepOnce(rule, from);
}

export function describeRule(rule) {
  if (!validateRule(rule)) return '';
  const n = intervalOf(rule);
  if (rule.type === 'daily' || rule.type === 'every_n_days') {
    return n === 1 ? 'Every day' : `Every ${n} days`;
  }
  if (rule.type === 'weekly') {
    const name = WEEKDAY_NAMES[rule.weekday];
    return n === 1 ? `Every week on ${name}` : `Every ${n} weeks on ${name}`;
  }
  // monthly
  return n === 1 ? `Monthly on day ${rule.day}` : `Every ${n} months on day ${rule.day}`;
}

export function isRecurring(commitment) {
  if (!isPlainObject(commitment)) return false;
  const meta = commitment.meta;
  if (!isPlainObject(meta)) return false;
  return validateRule(meta.recurrence);
}

// Returns a NEW commitment with due_at moved to the next occurrence strictly after
// `now` (missed occurrences are skipped), meta.recurrence kept, and status reset to
// 'pending' when it was done/verified. Returns null when the commitment is not
// recurring. The input object is never mutated.
export function applyRecurrence(commitment, now = new Date()) {
  if (!isRecurring(commitment)) return null;
  const rule = commitment.meta.recurrence;
  const nowDate = toDate(now);
  if (Number.isNaN(nowDate.getTime())) throw new TypeError('invalid now');

  let due = commitment.due_at ? toDate(commitment.due_at) : new Date(NaN);
  if (Number.isNaN(due.getTime())) due = new Date(nowDate.getTime());

  let next = due;
  let steps = 0;
  while (next.getTime() <= nowDate.getTime()) {
    next = stepOnce(rule, next);
    if (++steps > MAX_STEPS) break;
  }

  const status = commitment.status === 'done' || commitment.status === 'verified' ? 'pending' : commitment.status;
  return {
    ...commitment,
    due_at: next.toISOString(),
    status,
    meta: { ...commitment.meta, recurrence: { ...rule } }
  };
}
