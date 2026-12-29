/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { statusBadgeClass } from '../core/progress-ui.js';
import { escapeHtml } from '../core/html.js';

export function renderBatchReview(batch) {
  if (!batch || !Array.isArray(batch.items) || !batch.items.length) return '';
  const groups = {};
  for (const item of batch.items) {
    if (item.status === 'CANCELLED') continue;
    const site = item.location_alias_hint || 'Site Clarification Needed';
    if (!groups[site]) groups[site] = [];
    groups[site].push(item);
  }
  const relHtml = (batch.relations || [])
    .map((r) => `<li class="ds-muted">${escapeHtml(r.relation_type)} (${escapeHtml(r.confirmation_state)}): ${escapeHtml(r.explanation)}</li>`)
    .join('');

  return `
    <div class="ds-card ds-glass-interactive ds-reveal">
      <div class="ds-between">
        <h2>Batch v${batch.version} — Grouped Plan (${batch.items.filter((i) => i.status !== 'CANCELLED').length} active)</h2>
        <div class="ds-row">
          <button class="ds-btn ds-btn-primary" data-action="execute-ready" data-batch-id="${escapeHtml(batch.id)}" type="button">Execute Ready Items</button>
          <button class="ds-btn" data-action="confirm-batch" data-batch-id="${escapeHtml(batch.id)}" type="button">Confirm Grouping</button>
        </div>
      </div>
      <p class="ds-muted">${escapeHtml(batch.summary || '')}</p>
      ${Object.entries(groups).map(([site, items]) => `
        <section class="ds-site-group">
          <h3>${escapeHtml(site)} (${items.length})</h3>
          ${items.map((it) => `
            <article class="ds-item-card ${it.urgency === 'emergency' ? 'is-emergency' : ''}">
              <div class="ds-between">
                <strong>${escapeHtml(it.title)}</strong>
                <span class="ds-badge ${statusBadgeClass(it.status)}">${escapeHtml(it.status)}</span>
              </div>
              <div class="ds-muted">
                Category: ${escapeHtml(it.category)} · Priority: ${escapeHtml(it.priority_score)} ·
                Budget: ${it.budget_max_paise ? `₹${Math.round(it.budget_max_paise / 100)}` : 'Not specified'} ·
                ${it.preferred_date ? `Date: ${escapeHtml(it.preferred_date)} (${escapeHtml(it.original_date_phrase || '')})` : ''}
              </div>
              ${it.safety_flags?.length ? `<p class="ds-badge ds-badge-blocked">SAFETY: ${escapeHtml(it.safety_flags.join(', '))}</p>` : ''}
              <div class="ds-row" style="margin-top:.45rem">
                <button class="ds-btn" data-action="edit-item" data-item-id="${escapeHtml(it.id)}" type="button">Edit Site/Budget</button>
                <button class="ds-btn ds-btn-danger" data-action="cancel-item" data-item-id="${escapeHtml(it.id)}" type="button">Cancel Item</button>
              </div>
            </article>
          `).join('')}
        </section>
      `).join('')}
      ${relHtml ? `<ul class="ds-timeline">${relHtml}</ul>` : ''}
    </div>
  `;
}

