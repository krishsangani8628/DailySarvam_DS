/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { ROUTES } from '../core/router.js';
import { store } from '../core/state-store.js';

export function renderSidebar() {
  return ROUTES.map(
    (r) => `<button class="ds-nav-btn ${store.route === r.id ? 'is-active' : ''}" data-route="${r.id}" type="button">${r.label}</button>`
  ).join('');
}

