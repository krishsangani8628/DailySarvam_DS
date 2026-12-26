// Extra edge-case tests for js/reminders.js (DailySarvam).
// Written against the module as it exists: pure logic, no DOM.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as reminders from '../js/reminders.js';
import {
  REMINDER_STATUS, remindersForCommitments, isDue, dueReminders, upcomingReminders,
  snooze, markSent, nextReminder, countOpen
} from '../js/reminders.js';

const NOW = new Date('2026-12-26T10:00:00.000Z');
const HOUR = 3600 * 1000;

const at = (offsetMs) => new Date(NOW.getTime() + offsetMs).toISOString();

// ---------------------------------------------------------------- remindersForCommitments

test('remindersForCommitments: task with a due date produces one fully shaped reminder', () => {
  const out = remindersForCommitments(
    [{ id: 'c1', kind: 'task', title: 'દવા લેવી', due_at: at(2 * HOUR), workspace_id: 'w1' }],
    NOW
  );
  assert.equal(out.length, 1);
  assert.deepEqual(out[0], {
    workspace_id: 'w1',
    commitment_id: 'c1',
    title: 'દવા લેવી',
    remind_at: at(2 * HOUR),
    channel: 'in_app',
    status: 'scheduled'
  });
});

test('remindersForCommitments: task without a due date is skipped', () => {
  const rows = [
    { id: 'a', kind: 'task', title: 'no date', due_at: null, workspace_id: 'w1' },
    { id: 'b', kind: 'task', title: 'empty string', due_at: '', workspace_id: 'w1' },
    { id: 'c', kind: 'task', title: 'missing key', workspace_id: 'w1' }
  ];
  assert.deepEqual(remindersForCommitments(rows, NOW), []);
});

test('remindersForCommitments: expense rows are ignored even with a due date', () => {
  const rows = [
    { id: 'e1', kind: 'expense', title: 'દૂધ', amount: 60, due_at: at(1 * HOUR), workspace_id: 'w1' },
    { id: 'e2', kind: 'expense', due_at: at(-1 * HOUR), workspace_id: 'w1' }
  ];
  assert.deepEqual(remindersForCommitments(rows, NOW), []);
});

test('remindersForCommitments: long-past tasks are skipped, 24h boundary is kept', () => {
  const rows = [
    { id: 'old', kind: 'task', title: 'long past', due_at: at(-24 * HOUR - 1), workspace_id: 'w1' },
    { id: 'edge', kind: 'task', title: 'exactly 24h ago', due_at: at(-24 * HOUR), workspace_id: 'w1' },
    { id: 'now', kind: 'task', title: 'right now', due_at: at(0), workspace_id: 'w1' }
  ];
  const out = remindersForCommitments(rows, NOW);
  assert.deepEqual(out.map((r) => r.commitment_id), ['edge', 'now']);
});

test('remindersForCommitments: bad due dates and junk rows are skipped, title is defaulted and truncated', () => {
  const longTitle = 'x'.repeat(200);
  const rows = [
    null,
    undefined,
    { id: 'bad', kind: 'task', due_at: 'not-a-date', workspace_id: 'w1' },
    { id: 'noid', kind: 'task', due_at: at(1 * HOUR), workspace_id: 'w1' },
    { id: 'long', kind: 'task', title: longTitle, due_at: at(3 * HOUR), workspace_id: 'w2' }
  ];
  const out = remindersForCommitments(rows, NOW);
  assert.equal(out.length, 2);
  assert.equal(out[0].commitment_id, 'noid');
  assert.equal(out[0].title, 'કામ');
  assert.equal(out[1].title.length, 120);
  assert.equal(out[1].workspace_id, 'w2');
  // default `now` parameter is accepted (no second argument)
  const fromDefaults = remindersForCommitments([
    { id: 'f', kind: 'task', title: 'future', due_at: new Date(Date.now() + HOUR).toISOString(), workspace_id: 'w1' }
  ]);
  assert.equal(fromDefaults.length, 1);
  // null / undefined input
  assert.deepEqual(remindersForCommitments(null, NOW), []);
  assert.deepEqual(remindersForCommitments(undefined, NOW), []);
});

// ---------------------------------------------------------------- isDue boundaries

test('isDue: scheduled and snoozed are due at the exact remind_at instant, not a millisecond before', () => {
  const scheduled = { id: 'r1', status: 'scheduled', remind_at: at(0) };
  const snoozed = { id: 'r2', status: 'snoozed', remind_at: at(0) };
  assert.equal(isDue(scheduled, NOW), true);
  assert.equal(isDue(snoozed, NOW), true);
  assert.equal(isDue(scheduled, new Date(NOW.getTime() - 1)), false);
  assert.equal(isDue({ ...scheduled, remind_at: at(1) }, NOW), false);
});

test('isDue: sent, cancelled, unknown status, missing row and bad dates are never due', () => {
  assert.equal(isDue({ id: 's', status: 'sent', remind_at: at(-HOUR) }, NOW), false);
  assert.equal(isDue({ id: 'c', status: 'cancelled', remind_at: at(-HOUR) }, NOW), false);
  assert.equal(isDue({ id: 'u', status: 'pending', remind_at: at(-HOUR) }, NOW), false);
  assert.equal(isDue({ id: 'n', remind_at: at(-HOUR) }, NOW), false);
  assert.equal(isDue(null, NOW), false);
  assert.equal(isDue(undefined, NOW), false);
  assert.equal(isDue({ id: 'b', status: 'scheduled', remind_at: 'garbage' }, NOW), false);
  assert.equal(isDue({ id: 'm', status: 'scheduled' }, NOW), false);
  assert.deepEqual(REMINDER_STATUS, ['scheduled', 'sent', 'snoozed', 'cancelled']);
});

// ---------------------------------------------------------------- dueReminders sorting

test('dueReminders: sorts due reminders oldest-first and leaves the input untouched', () => {
  const list = [
    { id: 'late', status: 'scheduled', remind_at: at(-1 * HOUR) },
    { id: 'earliest', status: 'snoozed', remind_at: at(-5 * HOUR) },
    { id: 'mid', status: 'scheduled', remind_at: at(-3 * HOUR) },
    { id: 'future', status: 'scheduled', remind_at: at(1 * HOUR) },
    { id: 'sent', status: 'sent', remind_at: at(-6 * HOUR) }
  ];
  const before = list.map((r) => r.id);
  const due = dueReminders(list, NOW);
  assert.deepEqual(due.map((r) => r.id), ['earliest', 'mid', 'late']);
  assert.deepEqual(list.map((r) => r.id), before);
  assert.deepEqual(dueReminders(null, NOW), []);
  assert.deepEqual(dueReminders([], NOW), []);
});

// ---------------------------------------------------------------- upcomingReminders 24h window

test('upcomingReminders: 24h window is exclusive at now and inclusive at now+24h', () => {
  const list = [
    { id: 'now', status: 'scheduled', remind_at: at(0) },
    { id: 'past', status: 'scheduled', remind_at: at(-HOUR) },
    { id: 'in1', status: 'scheduled', remind_at: at(1 * HOUR) },
    { id: 'edge', status: 'snoozed', remind_at: at(24 * HOUR) },
    { id: 'beyond', status: 'scheduled', remind_at: at(24 * HOUR + 1) },
    { id: 'sent', status: 'sent', remind_at: at(2 * HOUR) },
    { id: 'cancelled', status: 'cancelled', remind_at: at(2 * HOUR) }
  ];
  assert.deepEqual(upcomingReminders(list, NOW).map((r) => r.id), ['in1', 'edge']);
  // custom window
  assert.deepEqual(upcomingReminders(list, NOW, 2).map((r) => r.id), ['in1']);
  assert.deepEqual(upcomingReminders(list, NOW, 0), []);
  assert.deepEqual(upcomingReminders(null, NOW), []);
});

// ---------------------------------------------------------------- snooze

test('snooze: keeps other fields, is immutable, and defaults to 30 minutes', () => {
  const original = { id: 'r1', status: 'scheduled', remind_at: at(-1 * HOUR), title: 'દવા', workspace_id: 'w1' };
  const snapshot = { ...original };

  const byDefault = snooze(original, undefined, NOW);
  assert.equal(byDefault.status, 'snoozed');
  assert.equal(byDefault.remind_at, at(30 * 60000));
  assert.equal(byDefault.id, 'r1');
  assert.equal(byDefault.title, 'દવા');
  assert.equal(byDefault.workspace_id, 'w1');
  // the input object is not mutated
  assert.deepEqual(original, snapshot);

  // snoozed reminder is not due at now, but is due one minute later
  assert.equal(isDue(byDefault, NOW), false);
  assert.equal(isDue(byDefault, new Date(NOW.getTime() + 30 * 60000)), true);
  assert.equal(isDue(byDefault, new Date(NOW.getTime() + 29 * 60000)), false);
});

test('snooze: custom minutes are honoured and repeated snoozes count from the new now', () => {
  const r = { id: 'r2', status: 'scheduled', remind_at: at(0) };
  const first = snooze(r, 15, NOW);
  assert.equal(first.remind_at, at(15 * 60000));
  const later = new Date(NOW.getTime() + 15 * 60000);
  const second = snooze(first, 45, later);
  assert.equal(second.status, 'snoozed');
  assert.equal(second.remind_at, at(60 * 60000));
  // zero-minute snooze stays due immediately
  const zero = snooze(r, 0, NOW);
  assert.equal(zero.remind_at, at(0));
  assert.equal(isDue(zero, NOW), true);
});


// ---------------------------------------------------------------- markSent

test('markSent: returns a sent copy, is immutable, and drops the reminder out of every open query', () => {
  const r = { id: 'r4', status: 'snoozed', remind_at: at(-HOUR), title: 't' };
  const sent = markSent(r);
  assert.equal(sent.status, 'sent');
  assert.equal(sent.id, 'r4');
  assert.equal(sent.remind_at, r.remind_at);
  assert.equal(r.status, 'snoozed'); // input untouched
  assert.equal(isDue(sent, NOW), false);
  assert.equal(countOpen([sent]), 0);
  assert.deepEqual(dueReminders([sent], NOW), []);
  assert.equal(nextReminder([sent], NOW), null);
  // idempotent
  assert.deepEqual(markSent(sent), sent);
});

// ---------------------------------------------------------------- nextReminder

test('nextReminder: earliest strictly-future scheduled/snoozed reminder, ignoring past and closed ones', () => {
  const list = [
    { id: 'past', status: 'scheduled', remind_at: at(-HOUR) },
    { id: 'now', status: 'scheduled', remind_at: at(0) },
    { id: 'sent', status: 'sent', remind_at: at(10 * 60000) },
    { id: 'cancelled', status: 'cancelled', remind_at: at(10 * 60000) },
    { id: 'soon', status: 'snoozed', remind_at: at(20 * 60000) },
    { id: 'later', status: 'scheduled', remind_at: at(2 * HOUR) }
  ];
  assert.equal(nextReminder(list, NOW).id, 'soon');
  assert.equal(nextReminder([list[0], list[1]], NOW), null);
  assert.equal(nextReminder(null, NOW), null);
  assert.equal(nextReminder([], NOW), null);
});

// ---------------------------------------------------------------- countOpen

test('countOpen: counts scheduled + snoozed only and tolerates missing input', () => {
  const list = [
    { id: '1', status: 'scheduled' },
    { id: '2', status: 'snoozed' },
    { id: '3', status: 'sent' },
    { id: '4', status: 'cancelled' },
    { id: '5', status: 'unknown' }
  ];
  assert.equal(countOpen(list), 2);
  assert.equal(countOpen([]), 0);
  assert.equal(countOpen(null), 0);
  assert.equal(countOpen(undefined), 0);
});

// ---------------------------------------------------------------- openRemindersFor

