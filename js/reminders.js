/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — in-app reminders (pure logic, no DOM).
// A task or a payment with a due date gets one reminder at that time; the dashboard shows what is due.

export const REMINDER_STATUS = ['scheduled', 'sent', 'snoozed', 'cancelled'];

// Build one reminder row for a commitment (a task, or a payment) that has a due date.
export function reminderFor(row, now = new Date()) {  // task, or a payment, with a due date
  if (!row || !row.id || !row.due_at || (row.kind !== 'task' && row.kind !== 'payment')) return null;
  const at = new Date(row.due_at);
  if (Number.isNaN(at.getTime()) || at.getTime() < now.getTime() - 24 * 3600 * 1000) return null; // long-past needs no ping
  return {
    workspace_id: row.workspace_id,
    commitment_id: row.id,
    title: String(row.title || 'કામ').slice(0, 120),
    remind_at: at.toISOString(),
    channel: 'in_app',
    status: 'scheduled'
  };
}

// Build the reminder rows for newly saved commitments.
export const remindersForCommitments = (rows, now = new Date()) => (rows || []).map((r) => reminderFor(r, now)).filter(Boolean);

// The still-open reminders (scheduled or snoozed) of one commitment — used to cancel them when
// the task is marked done. Returns [] for a missing id, so a null commitment_id never matches.
export const openRemindersFor = (list, id) => !id ? [] : (list || []).filter((r) => r.commitment_id === id && (r.status === 'scheduled' || r.status === 'snoozed'));

export function isDue(reminder, now = new Date()) {
  if (!reminder) return false;
  if (reminder.status !== 'scheduled' && reminder.status !== 'snoozed') return false;
  const t = new Date(reminder.remind_at).getTime();
  return Number.isFinite(t) && t <= now.getTime();
}

export function dueReminders(list, now = new Date()) {
  return (list || []).filter((r) => isDue(r, now)).sort((a, b) => new Date(a.remind_at) - new Date(b.remind_at));
}

export function upcomingReminders(list, now = new Date(), hours = 24) {
  const end = now.getTime() + hours * 3600 * 1000;
  return (list || [])
    .filter((r) => (r.status === 'scheduled' || r.status === 'snoozed') && new Date(r.remind_at).getTime() > now.getTime() && new Date(r.remind_at).getTime() <= end)
    .sort((a, b) => new Date(a.remind_at) - new Date(b.remind_at));
}

// Snoozing moves remind_at forward but keeps the first remind_at in original_remind_at (set once,
// so a second snooze does not overwrite the original time).
export function snooze(reminder, minutes = 30, now = new Date()) {
  return { ...reminder, status: 'snoozed',
    original_remind_at: reminder.original_remind_at || reminder.remind_at, // set once
    remind_at: new Date(now.getTime() + minutes * 60000).toISOString() };
}

export function markSent(reminder) {
  return { ...reminder, status: 'sent' };
}

export function nextReminder(list, now = new Date()) {
  const future = (list || [])
    .filter((r) => (r.status === 'scheduled' || r.status === 'snoozed') && new Date(r.remind_at).getTime() > now.getTime())
    .sort((a, b) => new Date(a.remind_at) - new Date(b.remind_at));
  return future[0] || null;
}

export function countOpen(list) {
  return (list || []).filter((r) => r.status === 'scheduled' || r.status === 'snoozed').length;
}
