/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
const CACHE = 'dailysarvam-celestial-v4';
const SHELL = [
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/theme.css',
  './css/base.css',
  './css/layout.css',
  './css/components.css',
  './css/modules.css',
  './css/responsive.css',
  './css/accessibility.css',
  './js/config.js',
  './js/app.js',
  './js/ts/theme/celestial-theme.js',
  './js/ts/motion/constellation-canvas.js',
  './js/ts/motion/soft-motion.js',
  './js/ts/voice/vad-engine.js',
  './js/ts/voice/microphone-controller.js',
  './js/ts/voice/voice-loop-helpers.js',
  './js/ts/voice/voice-loop-helpers.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.url.includes('/api/')) return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
