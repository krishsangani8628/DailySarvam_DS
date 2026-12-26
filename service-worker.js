/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
/* DailySarvam service worker — cached shell, network-first API, offline-safe reads */
const VERSION = 'ds-shell-v10';
const SHELL = [
  '/', '/index.html', '/dashboard.html', '/money.html', '/family.html', '/business.html',
  '/organisation.html', '/learn.html', '/more.html', '/service.html',
  '/report.html', '/issues.html', '/issue.html', '/records.html',
  '/css/style.css', '/css/dashboard.css', '/css/mobile.css',
  '/js/config.js', '/js/app.js', '/js/i18n.js', '/js/supabase.js', '/js/sarvam.js',
  '/js/voice.js', '/js/commitments.js', '/js/expenses.js', '/js/workspace.js', '/js/learning.js',
  '/js/service.js', '/js/service-engine.js', '/js/memory.js', '/js/reminders.js',
  '/js/reports.js', '/js/insights.js', '/js/export.js', '/js/search.js',
  '/js/recurrence.js', '/js/receipt.js', '/js/notify.js', '/js/locale.js', '/js/reports-ui.js', '/reports.html',
  '/js/issue-engine.js', '/js/issue-ai.js', '/js/issue-store.js',
  '/js/report.js', '/js/issues-ui.js', '/js/issue-detail.js', '/js/records.js', '/js/demo-seed.js',
  '/i18n/gu.json', '/i18n/hi.json', '/i18n/en.json', '/i18n/bn.json', '/i18n/ta.json',
  '/i18n/te.json', '/i18n/mr.json', '/i18n/kn.json', '/i18n/ml.json', '/i18n/pa.json', '/i18n/or.json',
  '/learn-content/lessons.json', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png'
];

// The shell list is written from the site root. Resolve it against this worker's scope so the
// same file works at https://host/ and at https://user.github.io/repo/ alike.
function shellUrl(path) {
  return new URL(String(path).replace(/^\//, ''), self.registration.scope).href;
}
const SHELL_URLS = SHELL.map(shellUrl);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                       // writes go through the offline queue in the app
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;         // third-party (fonts, Supabase CDN) → browser default
  if (url.pathname.startsWith('/api/')) {                  // API: network-first, never cached
    event.respondWith(fetch(req).catch(() => new Response(JSON.stringify({ error: 'OFFLINE' }), { status: 503, headers: { 'Content-Type': 'application/json' } })));
    return;
  }
  if (req.mode === 'navigate') {                           // pages: cache-first shell, then network
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }  // never cache a 404/5xx page
        return res;
      }).catch(() => caches.match(req).then((page) => page || caches.match(shellUrl('/dashboard.html')))))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => new Response('', { status: 504, statusText: 'OFFLINE' })))
  );
});
