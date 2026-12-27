/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { ROUTES } from '../core/router.js';
import { store } from '../core/state-store.js';

const ROUTE_GLYPHS = {
  dashboard: '✦',
  requests: '◈',
  services: '◎',
  bookings: '◷',
  complaints: '◇',
  medical: '✚',
  family: '❖',
  finance: '₹',
  learning: '◔',
  memory: '⌖',
  settings: '⚙'
};

export function renderSidebar() {
  return ROUTES.map(
    (r) => `
      <button class="ds-nav-btn ${store.route === r.id ? 'is-active' : ''}" data-route="${r.id}" type="button">
        <span aria-hidden="true" style="opacity:.78;width:1.1rem;text-align:center">${ROUTE_GLYPHS[r.id] || '•'}</span>
        <span>${r.label}</span>
      </button>
    `
  ).join('');
}
