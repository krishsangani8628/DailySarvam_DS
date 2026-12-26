// Tests for notify.js — run with: node --test notify.test.js
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { isSupported, permissionState, requestPermission, showNotification, notifyDue } from '../js/notify.js';

const realNotification = globalThis.Notification;

afterEach(() => {
  if (realNotification === undefined) delete globalThis.Notification;
  else globalThis.Notification = realNotification;
});

// A fake Notification constructor that records every call.
function installFake(permission = 'granted', requestResult = permission) {
  const calls = [];
  class FakeNotification {
    constructor(title, options) {
      calls.push({ title, options });
      this.title = title;
      this.options = options;
      this.onclick = null;
    }
  }
  FakeNotification.permission = permission;
  FakeNotification.requestPermission = () => Promise.resolve(requestResult);
  globalThis.Notification = FakeNotification;
  return calls;
}

// --- unsupported path (no Notification global, as in Node) ---

test('without Notification: isSupported is false', () => {
  delete globalThis.Notification;
  assert.equal(isSupported(), false);
});

test('without Notification: permissionState is unsupported', () => {
  delete globalThis.Notification;
  assert.equal(permissionState(), 'unsupported');
});

test('without Notification: requestPermission resolves unsupported', async () => {
  delete globalThis.Notification;
  assert.equal(await requestPermission(), 'unsupported');
});

test('without Notification: showNotification is a false no-op', () => {
  delete globalThis.Notification;
  assert.equal(showNotification('Title', 'Body', 'tag'), false);
});

test('without Notification: notifyDue shows nothing and leaves seenSet untouched', () => {
  delete globalThis.Notification;
  const seen = new Set();
  const reminders = [{ id: 'r1', title: 'Pay rent', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' }];
  assert.equal(notifyDue(reminders, new Date('2026-01-01T10:00:00Z'), seen), 0);
  assert.equal(seen.size, 0);
});

// --- supported path with a fake Notification ---

test('with fake Notification: isSupported is true', () => {
  installFake('granted');
  assert.equal(isSupported(), true);
});

test('permissionState maps granted/denied/default', () => {
  installFake('granted');
  assert.equal(permissionState(), 'granted');
  installFake('denied');
  assert.equal(permissionState(), 'denied');
  installFake('default');
  assert.equal(permissionState(), 'default');
});

test('permissionState falls back to default for unknown values', () => {
  installFake('weird');
  assert.equal(permissionState(), 'default');
});

test('requestPermission resolves the browser answer', async () => {
  installFake('default', 'granted');
  assert.equal(await requestPermission(), 'granted');
});

test('requestPermission supports a callback-only implementation', async () => {
  function Legacy() {}
  Legacy.permission = 'default';
  Legacy.requestPermission = (cb) => { cb('granted'); };
  globalThis.Notification = Legacy;
  assert.equal(await requestPermission(), 'default'); // state unchanged by the fake, no throw
});

test('requestPermission falls back to the current state when Notification lacks requestPermission', async () => {
  function Bare() {}
  Bare.permission = 'granted';
  globalThis.Notification = Bare;
  assert.equal(await requestPermission(), 'granted');
});

test('requestPermission resolves default when the browser rejects', async () => {
  function Failing() {}
  Failing.permission = 'default';
  Failing.requestPermission = () => Promise.reject(new Error('blocked'));
  globalThis.Notification = Failing;
  assert.equal(await requestPermission(), 'default');
});

test('showNotification builds a Notification with title, body and tag', () => {
  const calls = installFake('granted');
  assert.equal(showNotification('Pay rent', 'Due today', 'rent-1'), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].title, 'Pay rent');
  assert.equal(calls[0].options.body, 'Due today');
  assert.equal(calls[0].options.tag, 'rent-1');
});

test('showNotification defaults body and tag to empty strings', () => {
  const calls = installFake('granted');
  assert.equal(showNotification('Hello'), true);
  assert.equal(calls[0].options.body, '');
  assert.equal(calls[0].options.tag, '');
});

test('showNotification is false when permission is denied', () => {
  const calls = installFake('denied');
  assert.equal(showNotification('Pay rent', 'Due today', 'rent-1'), false);
  assert.equal(calls.length, 0);
});

test('showNotification is false when permission is still default', () => {
  const calls = installFake('default');
  assert.equal(showNotification('Pay rent', 'Due today', 'rent-1'), false);
  assert.equal(calls.length, 0);
});

test('showNotification is false when the constructor throws', () => {
  class Throwing {
    constructor() { throw new Error('blocked'); }
  }
  Throwing.permission = 'granted';
  globalThis.Notification = Throwing;
  assert.equal(showNotification('Pay rent', 'Due today', 'rent-1'), false);
});

test('showNotification is false for an empty title', () => {
  const calls = installFake('granted');
  assert.equal(showNotification('   ', 'body', 'tag'), false);
  assert.equal(calls.length, 0);
});

test('notifyDue shows only due, unnotified reminders and counts them', () => {
  const calls = installFake('granted');
  const now = new Date('2026-01-01T10:00:00Z');
  const reminders = [
    { id: 'past', title: 'Past task', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' },
    { id: 'future', title: 'Future task', remind_at: '2026-01-01T11:00:00Z', status: 'scheduled' },
    { id: 'sent', title: 'Already sent', remind_at: '2026-01-01T08:00:00Z', status: 'sent' },
    { id: 'snoozed', title: 'Snoozed task', remind_at: '2026-01-01T09:30:00Z', status: 'snoozed' },
    { id: 'cancelled', title: 'Cancelled', remind_at: '2026-01-01T08:00:00Z', status: 'cancelled' },
    { id: 'badtate', title: 'Bad date', remind_at: 'not-a-date', status: 'scheduled' }
  ];
  const seen = new Set();
  assert.equal(notifyDue(reminders, now, seen), 2);
  assert.deepEqual(calls.map((c) => c.title), ['Past task', 'Snoozed task']);
  assert.equal(seen.size, 2);
});

test('notifyDue does not repeat reminders already in seenSet', () => {
  const calls = installFake('granted');
  const now = new Date('2026-01-01T10:00:00Z');
  const reminders = [{ id: 'r1', title: 'Pay rent', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' }];
  const seen = new Set();
  assert.equal(notifyDue(reminders, now, seen), 1);
  assert.equal(notifyDue(reminders, now, seen), 0);
  assert.equal(calls.length, 1);
});

test('notifyDue uses the tag of the reminder and accepts a numeric now', () => {
  const calls = installFake('granted');
  const reminders = [{ id: 'r1', title: 'Pay rent', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' }];
  assert.equal(notifyDue(reminders, Date.parse('2026-01-01T10:00:00Z'), new Set()), 1);
  assert.equal(calls[0].options.tag, 'r1');
});

test('notifyDue derives a key when the reminder has no id', () => {
  const calls = installFake('granted');
  const now = new Date('2026-01-01T10:00:00Z');
  const reminders = [{ commitment_id: 'c9', title: 'Call home', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' }];
  const seen = new Set();
  assert.equal(notifyDue(reminders, now, seen), 1);
  assert.equal(seen.has('c9@2026-01-01T09:00:00Z'), true);
  assert.equal(notifyDue(reminders, now, seen), 0);
  assert.equal(calls.length, 1);
});

test('notifyDue shows nothing when permission is denied and does not mark seen', () => {
  const calls = installFake('denied');
  const now = new Date('2026-01-01T10:00:00Z');
  const reminders = [{ id: 'r1', title: 'Pay rent', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' }];
  const seen = new Set();
  assert.equal(notifyDue(reminders, now, seen), 0);
  assert.equal(seen.size, 0);
  assert.equal(calls.length, 0);
});

test('notifyDue tolerates bad input', () => {
  installFake('granted');
  const now = new Date('2026-01-01T10:00:00Z');
  assert.equal(notifyDue(null, now, new Set()), 0);
  assert.equal(notifyDue([null, undefined, {}], now, new Set()), 0);
  assert.equal(notifyDue([{ id: 'r1', remind_at: '2026-01-01T09:00:00Z', status: 'scheduled' }], now, null), 1);
});
