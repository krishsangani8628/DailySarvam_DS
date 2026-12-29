/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from '../core/api-client.js';
import { escapeHtml } from '../core/html.js';

export async function fetchNextClarification(batchId) {
  return apiRequest(`/api/v1/intake/batches/${batchId}/clarifications/next`);
}

export async function submitClarificationAnswer(itemId, fieldName, answerText) {
  return apiRequest(`/api/v1/intake/items/${itemId}/clarifications/answer`, {
    method: 'POST',
    body: { field_name: fieldName, answer_text: answerText }
  });
}

export function renderClarificationPanel(clar) {
  if (!clar || !clar.pending) return '';
  return `
    <div class="ds-card ds-glass-interactive ds-reveal" role="region" aria-label="Next Question">
      <h3>One Focused Question</h3>
      <p>${escapeHtml(clar.question_text)}</p>
      <div class="ds-row">
        <input id="ds-clar-answer" type="text" placeholder="Type or speak your answer...">
        <button id="ds-clar-submit" class="ds-btn ds-btn-primary" data-item-id="${escapeHtml(clar.item_id)}" data-field="${escapeHtml(clar.field_name)}" type="button">Save Answer</button>
      </div>
    </div>
  `;
}

