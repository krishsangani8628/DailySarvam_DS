/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderLearningView() {
  return `
    <h1>Voice-Guided Learning</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <input id="ds-lrn-topic" type="text" placeholder="Topic (e.g. Negotiating plumbing quote politely)" aria-label="Learning topic">
      <button id="ds-lrn-start" class="ds-btn ds-btn-primary" style="margin-top:.5rem" type="button">Create Practice Lesson</button>
      <div id="ds-lrn-out" style="margin-top:.5rem"></div>
    </div>
  `;
}

