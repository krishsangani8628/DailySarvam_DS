/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — local notifications (thin, safe wrapper around the browser Notification API).
// Pure ES module, no dependencies, no DOM. Safe to import in Node where Notification is undefined:
// every export degrades to a no-op / 'unsupported' instead of throwing.

const PERMISSIONS = ['granted', 'denied', 'default'];

// The Notification constructor, or null when the platform does not provide one.
function NotificationCtor() {
  const N = typeof globalThis !== 'undefined' ? globalThis.Notification : undefined;
  return typeof N === 'function' ? N : null;
}

// True when a usable Notification constructor exists (false in Node / unsupported browsers).
export function isSupported() {
  return NotificationCtor() !== null;
}

// 'granted' | 'denied' | 'default' | 'unsupported'
export function permissionState() {
  const N = NotificationCtor();
  if (!N) return 'unsupported';
  const p = N.permission;
  return PERMISSIONS.includes(p) ? p : 'default';
}

// Resolves to the resulting permission state; 'unsupported' when Notification is missing.
export function requestPermission() {
  const N = NotificationCtor();
  if (!N) return Promise.resolve('unsupported');
  if (typeof N.requestPermission !== 'function') return Promise.resolve(permissionState());
  try {
    // Modern browsers return a Promise, older Safari used a callback.
    const result = N.requestPermission((value) => value);
    if (result && typeof result.then === 'function') {
      return Promise.resolve(result)
        .then((value) => (PERMISSIONS.includes(value) ? value : permissionState()))
        .catch(() => permissionState());
    }
    return Promise.resolve(permissionState());
  } catch {
    return Promise.resolve(permissionState());
  }
}

// Shows a local notification. Returns true only when one was actually shown.
export function showNotification(title, body = '', tag = '') {
  const N = NotificationCtor();
  if (!N) return false;
  if (permissionState() !== 'granted') return false;
  const text = title === undefined || title === null ? '' : String(title);
  if (!text.trim()) return false;
  try {
    const n = new N(text, { body: body === undefined || body === null ? '' : String(body), tag: String(tag || '') });
    if (n && typeof n === 'object' && 'onclick' in n) n.onclick = null;
    return true;
  } catch {
    return false;
  }
}

function nowMs(now) {
  if (now === undefined || now === null) return Date.now();
  if (now instanceof Date) return now.getTime();
  if (typeof now === 'number') return now;
  const t = new Date(now).getTime();
  return Number.isFinite(t) ? t : Date.now();
}

// A stable identity for a reminder, used as the key in the caller's seenSet.
function reminderKey(r, index) {
  if (r.id !== undefined && r.id !== null && r.id !== '') return String(r.id);
  if (r.commitment_id !== undefined && r.commitment_id !== null && r.commitment_id !== '') {
    return `${r.commitment_id}@${r.remind_at || ''}`;
  }
  return `${r.remind_at || ''}#${r.title || ''}#${index}`;
}

function isDueReminder(r, now) {
  if (!r || typeof r !== 'object') return false;
  if (r.status !== 'scheduled' && r.status !== 'snoozed') return false;
  const t = new Date(r.remind_at).getTime();
  return Number.isFinite(t) && t <= now;
}

// Shows a notification for every reminder that is due and not yet in seenSet.
// Returns the number shown; keys of shown reminders are added to seenSet.
export function notifyDue(reminders, now = Date.now(), seenSet = new Set()) {
  const t = nowMs(now);
  const seen = seenSet && typeof seenSet.has === 'function' && typeof seenSet.add === 'function' ? seenSet : new Set();
  let shown = 0;
  const list = Array.isArray(reminders) ? reminders : [];
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    if (!isDueReminder(r, t)) continue;
    const key = reminderKey(r, i);
    if (seen.has(key)) continue;
    const title = r.title || 'રિમાઇન્ડર';
    const body = r.body || r.remind_at || '';
    if (!showNotification(title, body, key)) continue;
    seen.add(key);
    shown += 1;
  }
  return shown;
}
