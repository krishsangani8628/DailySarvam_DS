/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from '../core/api-client.js';

export async function discoverDemoService(payload) {
  return apiRequest('/api/v1/services/discover', {
    method: 'POST',
    body: { ...payload, include_synthetic_demo: true }
  });
}

export function renderServicesView() {
  return `
    <h1>Vendor Discovery & Sequential Calling</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <p class="ds-muted">Only one active outbound vendor call per service request/workspace is allowed. Synthetic demo fixtures are clearly marked DEMO_ONLY.</p>
      <div class="ds-grid">
        <input id="ds-srv-cat" type="text" value="plumbing" aria-label="Service category">
        <input id="ds-srv-loc" type="text" value="Satellite, Ahmedabad" aria-label="Coarse location">
        <input id="ds-srv-exp" type="number" value="5" aria-label="Minimum years experience">
      </div>
      <button id="ds-srv-discover" class="ds-btn ds-btn-primary" style="margin-top:.6rem" type="button">Screen Candidates (Demo Fixture)</button>
      <div id="ds-srv-results" style="margin-top:.75rem"></div>
    </div>
  `;
}

