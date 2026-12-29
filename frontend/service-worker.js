/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
const CACHE = 'dailysarvam-celestial-v6';
const SHELL = [
  './assets/brand/dailysarvam-mark.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/patola/border-repeat.svg',
  './assets/patola/diamond-grid.svg',
  './assets/patola/navratna-star.svg',
  './assets/patola/parrot-flower.svg',
  './css/accessibility.css',
  './css/base.css',
  './css/components.css',
  './css/layout.css',
  './css/modules.css',
  './css/responsive.css',
  './css/theme.css',
  './css/tokens.css',
  './index.html',
  './js/app.js',
  './js/components/approval-dialog.js',
  './js/components/empty-state.js',
  './js/components/header.js',
  './js/components/sidebar.js',
  './js/components/status-timeline.js',
  './js/components/voice-orb.js',
  './js/config.js',
  './js/core/api-client.js',
  './js/core/error-ui.js',
  './js/core/event-bus.js',
  './js/core/guest-session.js',
  './js/core/html.js',
  './js/core/permissions-ui.js',
  './js/core/progress-ui.js',
  './js/core/router.js',
  './js/core/state-store.js',
  './js/intake/batch-progress.js',
  './js/intake/batch-review.js',
  './js/intake/clarification-panel.js',
  './js/intake/evidence-viewer.js',
  './js/intake/item-editor.js',
  './js/intake/location-selector.js',
  './js/modules/appointments.js',
  './js/modules/bookings.js',
  './js/modules/business.js',
  './js/modules/calls.js',
  './js/modules/commitments.js',
  './js/modules/complaints.js',
  './js/modules/dashboard.js',
  './js/modules/documents.js',
  './js/modules/family.js',
  './js/modules/finance.js',
  './js/modules/followups.js',
  './js/modules/learning.js',
  './js/modules/medical.js',
  './js/modules/memory.js',
  './js/modules/requests.js',
  './js/modules/service-workboard.js',
  './js/modules/services.js',
  './js/modules/settings.js',
  './js/ts/motion/constellation-canvas.js',
  './js/ts/motion/soft-motion.js',
  './js/ts/theme/celestial-theme.js',
  './js/ts/voice/microphone-controller.js',
  './js/ts/voice/vad-engine.js',
  './js/ts/voice/voice-loop-helpers.js',
  './js/voice/intake-capture.js',
  './js/voice/language-state.js',
  './js/voice/text-intake.js',
  './js/voice/voice-agent.js',
  './manifest.webmanifest'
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
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/api/')) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request)).catch(() => {
      if (e.request.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    })
  );
});
