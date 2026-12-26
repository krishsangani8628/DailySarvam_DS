import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateRule, nextOccurrence, describeRule, isRecurring, applyRecurrence
} from '../js/recurrence.js';

// All dates are built with local-time constructors and checked with local getters,
// so the suite passes in any timezone (the app runs in IST, which has no DST).
const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];
const hm = (d) => [d.getHours(), d.getMinutes()];

test('validateRule: accepts the four valid shapes', () => {
  assert.equal(validateRule({ type: 'daily' }), true);
  assert.equal(validateRule({ type: 'weekly', weekday: 1 }), true);
  assert.equal(validateRule({ type: 'monthly', day: 31 }), true);
  assert.equal(validateRule({ type: 'every_n_days', interval: 3 }), true);
  assert.equal(validateRule({ type: 'weekly', weekday: 0, interval: 2 }), true);
});

test('validateRule: rejects invalid rules', () => {
  for (const bad of [
    null, undefined, 'daily', 42, [], {},
    { type: 'yearly' },
    { type: 'every_n_days' },                    // interval required
    { type: 'every_n_days', interval: 0 },
    { type: 'every_n_days', interval: -2 },
    { type: 'every_n_days', interval: 1.5 },
    { type: 'every_n_days', interval: '3' },
    { type: 'daily', interval: 0 },
    { type: 'weekly' },                          // weekday required
    { type: 'weekly', weekday: 7 },
    { type: 'weekly', weekday: -1 },
    { type: 'monthly' },                         // day required
    { type: 'monthly', day: 0 },
    { type: 'monthly', day: 32 }
  ]) {
    assert.equal(validateRule(bad), false, JSON.stringify(bad));
  }
});

test('daily: next day, same time of day', () => {
  const from = new Date(2027, 0, 31, 9, 30);
  const next = nextOccurrence({ type: 'daily' }, from);
  assert.deepEqual(ymd(next), [2027, 2, 1]);
  assert.deepEqual(hm(next), [9, 30]);
  assert.ok(next > from);
});

test('daily with interval 2 crosses month and year boundaries', () => {
  const next = nextOccurrence({ type: 'daily', interval: 2 }, new Date(2026, 11, 31, 8, 0));
  assert.deepEqual(ymd(next), [2027, 1, 2]);
  assert.deepEqual(hm(next), [8, 0]);
});

test('every_n_days: interval respected, time preserved', () => {
  const from = new Date(2027, 5, 10, 18, 45);
  const next = nextOccurrence({ type: 'every_n_days', interval: 5 }, from);
  assert.deepEqual(ymd(next), [2027, 6, 15]);
  assert.deepEqual(hm(next), [18, 45]);
});

test('every_n_days interval 1 behaves like daily', () => {
  const from = new Date(2027, 2, 1, 7, 0);
  const a = nextOccurrence({ type: 'every_n_days', interval: 1 }, from);
  const b = nextOccurrence({ type: 'daily' }, from);
  assert.equal(a.getTime(), b.getTime());
  assert.deepEqual(ymd(a), [2027, 3, 2]);
});

test('weekly: lands on the requested weekday, strictly after fromDate', () => {
  // 26 Dec 2026 is a Saturday (6); next Monday is 28 Dec 2026.
  const from = new Date(2026, 11, 26, 10, 0);
  assert.equal(from.getDay(), 6);
  const next = nextOccurrence({ type: 'weekly', weekday: 1 }, from);
  assert.deepEqual(ymd(next), [2026, 12, 28]);
  assert.equal(next.getDay(), 1);
  assert.deepEqual(hm(next), [10, 0]);
});

test('weekly: same weekday as fromDate moves a full week ahead', () => {
  const from = new Date(2026, 11, 26, 10, 0); // Saturday
  const next = nextOccurrence({ type: 'weekly', weekday: 6 }, from);
  assert.deepEqual(ymd(next), [2027, 1, 2]);
  assert.equal(next.getDay(), 6);
});

test('weekly with interval 2 skips a week', () => {
  const from = new Date(2026, 11, 26, 10, 0); // Saturday
  const next = nextOccurrence({ type: 'weekly', weekday: 1, interval: 2 }, from);
  assert.deepEqual(ymd(next), [2027, 1, 4]);
  assert.equal(next.getDay(), 1);
});

test('monthly on day 31 clamps to the end of a short month (31 Jan -> 28 Feb)', () => {
  const next = nextOccurrence({ type: 'monthly', day: 31 }, new Date(2027, 0, 31, 9, 0));
  assert.deepEqual(ymd(next), [2027, 2, 28]);
  assert.deepEqual(hm(next), [9, 0]);
});

test('monthly day 31 clamps to 29 Feb in a leap year, and 30-day months clamp to 30', () => {
  const leapFeb = nextOccurrence({ type: 'monthly', day: 31 }, new Date(2028, 0, 31, 9, 0));
  assert.deepEqual(ymd(leapFeb), [2028, 2, 29]);
  const apr = nextOccurrence({ type: 'monthly', day: 31 }, new Date(2027, 2, 31, 9, 0));
  assert.deepEqual(ymd(apr), [2027, 4, 30]);
});

test('monthly: later day in the same month is used when still ahead', () => {
  const next = nextOccurrence({ type: 'monthly', day: 15 }, new Date(2027, 3, 3, 12, 0));
  assert.deepEqual(ymd(next), [2027, 4, 15]);
});

test('monthly: same day as fromDate moves to the next month', () => {
  const next = nextOccurrence({ type: 'monthly', day: 15 }, new Date(2027, 3, 15, 12, 0));
  assert.deepEqual(ymd(next), [2027, 5, 15]);
});

test('monthly with interval 3 steps three months ahead', () => {
  const next = nextOccurrence({ type: 'monthly', day: 10, interval: 3 }, new Date(2027, 10, 20, 9, 0));
  assert.deepEqual(ymd(next), [2028, 2, 10]);
});

test('Feb 29 base date: yearly-style monthly rule keeps clamping safely', () => {
  const from = new Date(2028, 1, 29, 9, 0); // leap day
  const next = nextOccurrence({ type: 'monthly', day: 29 }, from);
  assert.deepEqual(ymd(next), [2028, 3, 29]);
  // 29 Feb 2028 + 12 monthly steps from day 29 lands on 28 Feb 2029 (non-leap clamp).
  let d = from;
  for (let i = 0; i < 12; i++) d = nextOccurrence({ type: 'monthly', day: 29 }, d);
  assert.deepEqual(ymd(d), [2029, 2, 28]);
});

test('nextOccurrence throws on an invalid rule or date', () => {
  assert.throws(() => nextOccurrence({ type: 'yearly' }, new Date()), TypeError);
  assert.throws(() => nextOccurrence({ type: 'monthly', day: 40 }, new Date()), TypeError);
  assert.throws(() => nextOccurrence({ type: 'daily' }, new Date('not a date')), TypeError);
});

test('describeRule returns short readable strings, empty for invalid', () => {
  assert.equal(describeRule({ type: 'daily' }), 'Every day');
  assert.equal(describeRule({ type: 'every_n_days', interval: 3 }), 'Every 3 days');
  assert.equal(describeRule({ type: 'every_n_days', interval: 1 }), 'Every day');
  assert.equal(describeRule({ type: 'weekly', weekday: 1 }), 'Every week on Monday');
  assert.equal(describeRule({ type: 'weekly', weekday: 6, interval: 2 }), 'Every 2 weeks on Saturday');
  assert.equal(describeRule({ type: 'monthly', day: 5 }), 'Monthly on day 5');
  assert.equal(describeRule({ type: 'monthly', day: 31, interval: 2 }), 'Every 2 months on day 31');
  assert.equal(describeRule({ type: 'nope' }), '');
  assert.equal(describeRule(null), '');
});

test('isRecurring reads meta.recurrence and tolerates missing/odd meta', () => {
  assert.equal(isRecurring({ id: 1, meta: { recurrence: { type: 'daily' } } }), true);
  assert.equal(isRecurring({ id: 1, meta: { recurrence: { type: 'weekly', weekday: 3 } } }), true);
  assert.equal(isRecurring({ id: 1, meta: {} }), false);
  assert.equal(isRecurring({ id: 1, meta: { recurrence: { type: 'monthly', day: 0 } } }), false);
  assert.equal(isRecurring({ id: 1, meta: null }), false);
  assert.equal(isRecurring({ id: 1 }), false);
  assert.equal(isRecurring(null), false);
});

test('applyRecurrence returns a new commitment and leaves the original untouched', () => {
  const now = new Date(2027, 0, 31, 12, 0);
  const c = {
    id: 'c1', kind: 'task', title: 'દવા લેવી', amount: null,
    due_at: new Date(2027, 0, 31, 9, 0).toISOString(), status: 'done',
    meta: { tag: 'health', recurrence: { type: 'monthly', day: 31 } }
  };
  const snapshot = JSON.stringify(c);
  const next = applyRecurrence(c, now);
  assert.notEqual(next, c);
  assert.equal(JSON.stringify(c), snapshot, 'original must not be mutated');
  assert.equal(next.id, 'c1');
  assert.equal(next.title, 'દવા લેવી');
  assert.equal(next.status, 'pending', 'done recurring commitment reopens as pending');
  assert.deepEqual(next.meta.recurrence, { type: 'monthly', day: 31 });
  assert.equal(next.meta.tag, 'health');
  assert.deepEqual(ymd(new Date(next.due_at)), [2027, 2, 28]);
  assert.deepEqual(hm(new Date(next.due_at)), [9, 0]);
});

test('applyRecurrence skips missed occurrences up to the next future date', () => {
  const now = new Date(2027, 5, 20, 8, 0); // 20 Jun 2027
  const c = {
    id: 'c2', due_at: new Date(2027, 5, 5, 8, 0).toISOString(), status: 'pending',
    meta: { recurrence: { type: 'every_n_days', interval: 5 } }
  };
  const next = applyRecurrence(c, now);
  const d = new Date(next.due_at);
  assert.deepEqual(ymd(d), [2027, 6, 25]);
  assert.ok(d > now);
});

test('applyRecurrence keeps a future due_at as-is (does not push it forward)', () => {
  const now = new Date(2027, 0, 1, 8, 0);
  const due = new Date(2027, 0, 10, 8, 0);
  const c = { id: 'c3', due_at: due.toISOString(), status: 'pending', meta: { recurrence: { type: 'weekly', weekday: 0 } } };
  const next = applyRecurrence(c, now);
  assert.equal(next.due_at, due.toISOString());
});

test('applyRecurrence returns null for non-recurring commitments', () => {
  assert.equal(applyRecurrence({ id: 'x', due_at: new Date().toISOString(), meta: {} }, new Date()), null);
  assert.equal(applyRecurrence({ id: 'x', due_at: new Date().toISOString() }, new Date()), null);
  assert.equal(applyRecurrence({ id: 'x', meta: { recurrence: { type: 'weekly' } } }, new Date()), null);
  assert.equal(applyRecurrence(null, new Date()), null);
});

test('applyRecurrence falls back to `now` when due_at is missing, and accepts ISO now', () => {
  const now = new Date(2027, 2, 1, 10, 0);
  const c = { id: 'c4', due_at: null, status: 'pending', meta: { recurrence: { type: 'daily' } } };
  const next = applyRecurrence(c, now.toISOString());
  const d = new Date(next.due_at);
  assert.deepEqual(ymd(d), [2027, 3, 2]);
  assert.deepEqual(hm(d), [10, 0]);
  assert.equal(next.due_at, next.due_at && new Date(next.due_at).toISOString());
});
