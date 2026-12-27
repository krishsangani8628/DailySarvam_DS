/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { FRONTEND_CONFIG } from '../config.js';
import { store } from '../core/state-store.js';

export function renderHeader() {
  return `
    <div class="ds-row">
      <img src="./assets/brand/dailysarvam-mark.svg" width="32" height="32" alt="DailySarvam logo">
      <strong>DailySarvam</strong>
      <span class="ds-badge">${store.guestSession ? 'Guest Workspace Active' : 'Connecting...'}</span>
    </div>
    <div class="ds-row">
      <label for="ds-theme-select" class="sr-only">Theme</label>
      <select id="ds-theme-select" aria-label="Theme switcher" style="width:auto">
        ${FRONTEND_CONFIG.THEMES.map((th) => `<option value="${th.id}" ${store.theme === th.id ? 'selected' : ''}>${th.label}</option>`).join('')}
      </select>
      <label for="ds-lang-select" class="sr-only">Language</label>
      <select id="ds-lang-select" aria-label="Language switcher" style="width:auto">
        ${FRONTEND_CONFIG.LANGUAGES.map((l) => `<option value="${l.code}" ${store.language === l.code ? 'selected' : ''}>${l.label}</option>`).join('')}
      </select>
    </div>
  `;
}

