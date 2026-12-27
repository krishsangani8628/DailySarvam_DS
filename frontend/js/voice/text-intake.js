/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { QUICK_INTAKE_PROMPTS } from '../ts/theme/celestial-theme.js';
import { submitIntakeTurn } from './intake-capture.js';

export function renderTextIntakeBox() {
  return `
    <div id="ds-intake-card" class="ds-card ds-card-accent ds-glass-interactive ds-reveal">
      <div class="ds-between">
        <label for="ds-intake-text"><strong>Speak or describe one or many problems in any Indian language</strong></label>
        <span class="ds-badge ds-badge-executing">Multi-Problem Parser</span>
      </div>
      <p class="ds-muted" style="margin-top:.35rem">Example: "ઘરમાં પાણીની પાઇપ લીક છે, TV blur થાય છે under ₹4,000, કાલે school meeting છે."</p>
      <div class="ds-chip-row" aria-label="Quick sample dumps">
        ${QUICK_INTAKE_PROMPTS.map(
          (chip) => `<button class="ds-chip" type="button" data-quick-prompt="${chip.text.replace(/"/g, '&quot;')}">${chip.label}</button>`
        ).join('')}
      </div>
      <textarea id="ds-intake-text" placeholder="લખો અથવા માઇક વાપરો... (एक સાથે ઘણા કામ લખો)"></textarea>
      <div class="ds-row" style="margin-top:.75rem">
        <button id="ds-intake-submit" class="ds-btn ds-btn-primary" type="button">Organise Everything</button>
        <button id="ds-intake-append" class="ds-btn ds-btn-accent" type="button">Add Another Thing to Batch</button>
      </div>
    </div>
  `;
}

export async function handleIntakeSubmit(append = false) {
  const el = document.getElementById('ds-intake-text');
  return submitIntakeTurn(el ? el.value : '', { appendToExisting: append });
}
