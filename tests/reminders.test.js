import test from 'node:test';
import assert from 'node:assert/strict';
import {
  remindersForCommitments, isDue, dueReminders, upcomingReminders, snooze, markSent, nextReminder, countOpen
} from '../js/reminders.js';

const NOW = new Date('2026-12-26T10:00:00.000Z');

test('remindersForCommitments: only tasks with a due date get a reminder', () => {
  const rows = [
    { id: 'c1', kind: 'task', title: 'મિટિંગ', due_at: '2026-12-27T04:30:00.000Z', workspace_id: 'w1' },
    { id: 'c2', kind: 'task', title: 'no date', due_at: null, workspace_id: 'w1' },
    { id: 'c3', kind: 'expense', title: 'દૂધ', amount: 60, due_at: '2026-12-26T10:00:00.000Z', workspace_id: 'w1' },
    { id: 'c4', kind: 'task', title: 'long past', due_at: '2026-12-01T04:30:00.000Z', workspace_id: 'w1' }
  ];
  const out = remindersForCommitments(rows, NOW);
  assert.equal(out.length, 1);
  assert.equal(out[0].commitment_id, 'c1');
  assert.equal(out[0].title, 'મિટિંગ');
  assert.equal(out[0].status, 'scheduled');
  assert.equal(out[0].channel, 'in_app');
  assert.equal(out[0].remind_at, '2026-12-27T04:30:00.000Z');
  assert.deepEqual(remindersForCommitments([], NOW), []);
  assert.deepEqual(remindersForCommitments(null, NOW), []);
});

test('isDue + dueReminders pick only scheduled/snoozed reminders that are due', () => {
  const list = [
    { id: 'r1', status: 'scheduled', remind_at: '2026-12-26T09:00:00.000Z' },
    { id: 'r2', status: 'sent', remind_at: '2026-12-26T09:00:00.000Z' },
    { id: 'r3', status: 'scheduled', remind_at: '2026-12-26T12:00:00.000Z' },
    { id: 'r4', status: 'snoozed', remind_at: '2026-12-26T09:30:00.000Z' },
    { id: 'r5', status: 'cancelled', remind_at: '2026-12-26T09:00:00.000Z' }
  ];
  assert.equal(isDue(list[0], NOW), true);
  assert.equal(isDue(list[1], NOW), false);
  assert.equal(isDue(list[2], NOW), false);
  assert.deepEqual(dueReminders(list, NOW).map((r) => r.id), ['r1', 'r4']);
});

test('snooze moves a reminder 30 minutes ahead and marks it snoozed; markSent closes it', () => {
  const r = { id: 'r1', status: 'scheduled', remind_at: '2026-12-26T09:00:00.000Z' };
  const s = snooze(r, 30, NOW);
  assert.equal(s.status, 'snoozed');
  assert.equal(s.remind_at, '2026-12-26T10:30:00.000Z');
  assert.equal(isDue(s, NOW), false);
  assert.equal(isDue(s, new Date('2026-12-26T10:31:00.000Z')), true);
  assert.equal(markSent(r).status, 'sent');
});

test('upcomingReminders looks 24 hours ahead; nextReminder returns the earliest future one', () => {
  const list = [
    { id: 'a', status: 'scheduled', remind_at: '2026-12-26T11:00:00.000Z' },
    { id: 'b', status: 'scheduled', remind_at: '2026-12-28T11:00:00.000Z' },
    { id: 'c', status: 'snoozed', remind_at: '2026-12-26T10:30:00.000Z' },
    { id: 'd', status: 'sent', remind_at: '2026-12-26T10:45:00.000Z' }
  ];
  assert.deepEqual(upcomingReminders(list, NOW).map((r) => r.id), ['c', 'a']);
  assert.equal(nextReminder(list, NOW).id, 'c');
  assert.equal(countOpen(list), 3);
  assert.equal(nextReminder([], NOW), null);
});
