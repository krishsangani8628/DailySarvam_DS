/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderFinanceView() {
  return `
    <h1>Finance & Evidence-Backed Savings</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <p class="ds-muted">Savings require a baseline price, chosen action, and verified evidence.</p>
      <div class="ds-grid">
        <input id="ds-exp-title" type="text" placeholder="Expense title" aria-label="Expense title">
        <input id="ds-exp-amt" type="number" placeholder="Amount in ₹" aria-label="Expense amount">
      </div>
      <button id="ds-exp-add" class="ds-btn ds-btn-primary" style="margin-top:.5rem" type="button">Record Expense</button>
      <div id="ds-fin-out" style="margin-top:.5rem"></div>
    </div>
  `;
}

