/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { renderTextIntakeBox } from '../voice/text-intake.js';
import { renderBatchReview } from '../intake/batch-review.js';
import { renderClarificationPanel } from '../intake/clarification-panel.js';
import { store } from '../core/state-store.js';

export function renderRequestsView(nextClarification = null) {
  return `
    <h1>Multi-Problem Voice & Text Intake</h1>
    ${renderTextIntakeBox()}
    ${renderClarificationPanel(nextClarification)}
    ${renderBatchReview(store.activeBatch)}
  `;
}

