// DailySarvam — in-app reminders (pure logic, no DOM).
// A task with a due date gets one reminder at that time; the dashboard shows what is due.

export const REMINDER_STATUS = ['scheduled', 'sent', 'snoozed', 'cancelled'];

// Build the reminder rows for newly saved commitments (tasks with a due date only).
export function remindersForCommitments(rows, now = new Date()) {
  const out = [];
  for (const r of rows || []) {
    if (!r || r.kind !== 'task' || !r.due_at) continue;
    const at = new Date(r.due_at);
    if (Number.isNaN(at.getTime())) continue;
    if (at.getTime() < now.getTime() - 24 * 3600 * 1000) continue; // a long-past task needs no ping
    out.push({
      workspace_id: r.workspace_id,
      commitment_id: r.id || null,
      title: String(r.title || 'કામ').slice(0, 120),
      remind_at: at.toISOString(),
      channel: 'in_app',
      status: 'scheduled'
    });
  }
  return out;
}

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

export function snooze(reminder, minutes = 30, now = new Date()) {
  return { ...reminder, status: 'snoozed', remind_at: new Date(now.getTime() + minutes * 60000).toISOString() };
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
