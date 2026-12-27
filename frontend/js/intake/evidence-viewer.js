/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderEvidenceViewer(evidence = {}) {
  return `
    <div class="ds-card">
      <h3>Verification Evidence</h3>
      <pre style="overflow-x:auto">${JSON.stringify(evidence, null, 2)}</pre>
    </div>
  `;
}

