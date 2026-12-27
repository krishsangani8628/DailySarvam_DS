/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderSettingsView() {
  return `
    <h1>Privacy, Guest Session & Integrations</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <p class="ds-muted">Guest mode uses a signed server session token for remote background jobs and IndexedDB for local UI state.</p>
      <div class="ds-row">
        <button id="ds-export-local" class="ds-btn" type="button">Export Local Data (JSON)</button>
        <button id="ds-clear-local" class="ds-btn ds-btn-danger" type="button">Clear Guest Session & Local Data</button>
      </div>
      <pre id="ds-settings-out" style="margin-top:.75rem"></pre>
    </div>
  `;
}

