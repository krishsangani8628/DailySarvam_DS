/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { submitIntakeTurn } from './intake-capture.js';

export function renderTextIntakeBox() {
  return `
    <div class="ds-card">
      <label for="ds-intake-text"><strong>Speak or describe one or many problems in any Indian language</strong></label>
      <p class="ds-muted">Example: "ઘરમાં પાણીની પાઇપ લીક છે, TV blur થાય છે under ₹4,000, કાલે school meeting છે."</p>
      <textarea id="ds-intake-text" placeholder="લખો અથવા માઇક વાપરો..."></textarea>
      <div class="ds-row" style="margin-top:.6rem">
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

