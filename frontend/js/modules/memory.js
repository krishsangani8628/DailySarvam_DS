/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { store } from '../core/state-store.js';
import { escapeHtml } from '../core/html.js';

export function renderMemoryView() {
  return `
    <h1>Multi-Site Locations & Memory</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <h3>Add Site (Exact Address Encrypted in Vault)</h3>
      <div class="ds-grid">
        <input id="ds-loc-alias" type="text" placeholder="Alias (Home / Office / Warehouse / School)" aria-label="Site alias">
        <input id="ds-loc-city" type="text" placeholder="City" aria-label="City">
        <input id="ds-loc-area" type="text" placeholder="Coarse locality" aria-label="Locality">
        <input id="ds-loc-exact" type="text" placeholder="Exact address (stored encrypted, never shown to LLM)" aria-label="Exact address">
      </div>
      <button id="ds-loc-save" class="ds-btn ds-btn-primary" style="margin-top:.6rem" type="button">Save Site</button>
    </div>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <h3>Saved Sites (${store.locations.length})</h3>
      ${store.locations.map((l) => `<div class="ds-item-card"><strong>${escapeHtml(l.alias)}</strong> (${escapeHtml(l.location_type)}) — ${escapeHtml(l.locality)}, ${escapeHtml(l.city)} · Encrypted secret: ${l.has_encrypted_secret ? 'Yes' : 'No'}</div>`).join('') || '<p class="ds-muted">No sites saved yet.</p>'}
    </div>
  `;
}

