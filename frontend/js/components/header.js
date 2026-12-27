/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { FRONTEND_CONFIG } from '../config.js';
import { store } from '../core/state-store.js';

const HEADER_ROUTES = [
  { id: 'dashboard', label: 'Home' },
  { id: 'requests', label: 'Intake' },
  { id: 'services', label: 'Services' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'memory', label: 'Sites' }
];

export function renderHeader() {
  const isLive = store.guestSession && !store.guestSession.static_preview;
  const statusClass = isLive ? 'ds-badge-verified' : 'ds-badge-executing';
  const statusText = !store.guestSession
    ? 'Connecting...'
    : isLive
      ? 'Workspace Live'
      : 'Preview Ready';

  return `
    <div class="ds-brand" data-route="dashboard" role="button" tabindex="0" aria-label="DailySarvam home">
      <img src="./assets/brand/dailysarvam-mark.svg" width="28" height="28" alt="DailySarvam logo">
      <strong>DailySarvam</strong>
    </div>
    <nav class="ds-header-nav" aria-label="Primary quick navigation">
      ${HEADER_ROUTES.map(
        (r) => `<button class="ds-header-link ${store.route === r.id ? 'is-active' : ''}" data-route="${r.id}" type="button">${r.label}</button>`
      ).join('')}
    </nav>
    <div class="ds-row">
      <label for="ds-lang-select" class="sr-only">Language</label>
      <select id="ds-lang-select" class="ds-select-pill" aria-label="Language switcher">
        ${FRONTEND_CONFIG.LANGUAGES.map((l) => `<option value="${l.code}" ${store.language === l.code ? 'selected' : ''}>${l.label}</option>`).join('')}
      </select>
      <span class="ds-badge ${statusClass}">${statusText}</span>
      <button id="ds-hdr-cta" class="ds-btn ds-btn-primary" style="min-height:36px;padding:0.35rem 0.95rem;font-size:0.84rem" type="button">Speak / Intake</button>
    </div>
  `;
}
