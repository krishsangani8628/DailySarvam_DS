/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { escapeHtml } from '../core/html.js';

export function renderLocationSelector(locations = []) {
  return `
    <select id="ds-site-select" aria-label="Select site">
      <option value="">Select site (Home / Office / Warehouse / School)</option>
      ${locations.map((l) => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.alias)} — ${escapeHtml(l.locality || l.city)}</option>`).join('')}
    </select>
  `;
}

