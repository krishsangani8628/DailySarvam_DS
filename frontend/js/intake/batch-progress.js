/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderBatchProgressSummary(batch) {
  if (!batch || !batch.items) return '';
  const items = batch.items;
  const executing = items.filter((i) => i.status === 'EXECUTING').length;
  const waiting = items.filter((i) => i.status === 'NEEDS_CLARIFICATION').length;
  const ready = items.filter((i) => i.status === 'READY').length;
  const completed = items.filter((i) => i.status === 'COMPLETED').length;
  return `
    <div class="ds-card ds-glass-interactive ds-reveal">
      <strong>Batch Status Summary:</strong>
      <span class="ds-badge ds-badge-executing">Working on ${executing}</span>
      <span class="ds-badge ds-badge-waiting">Ready ${ready} · Waiting details ${waiting}</span>
      <span class="ds-badge ds-badge-verified">Completed ${completed}</span>
    </div>
  `;
}

