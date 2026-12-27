/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderFamilyView() {
  return `
    <h1>Family & Micro-Business Workspaces</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <input id="ds-fam-task" type="text" placeholder="Shared family/business task..." aria-label="Shared task">
      <button id="ds-fam-add" class="ds-btn ds-btn-primary" style="margin-top:.5rem" type="button">Add Shared Task</button>
      <div id="ds-fam-out" style="margin-top:.5rem"></div>
    </div>
  `;
}

