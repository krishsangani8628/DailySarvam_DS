/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { renderDocumentsView } from './documents.js';

export function renderMedicalView() {
  return `
    <h1>Medical Documents & Doctor Questions</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <p class="ds-muted">Privacy & safety rule: extracts structured lab dates, values, units, and page numbers. Never diagnoses or prescribes. Incompatible units are flagged rather than compared.</p>
    </div>
    ${renderDocumentsView()}
  `;
}

