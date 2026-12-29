/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { store } from '../core/state-store.js';
import { escapeHtml } from '../core/html.js';

export function renderAppointmentsView() {
  const appts = (store.activeBatch?.items || []).filter((i) =>
    ['SCHOOL_MEETING', 'FAMILY_COMMITMENT', 'MEDICAL_DOCUMENT'].includes(i.category) || Boolean(i.preferred_date)
  );
  return `
    <div class="ds-card ds-glass-interactive ds-reveal">
      <h2>Appointments & Deadlines</h2>
      ${appts.length ? appts.map((a) => `<div class="ds-item-card"><strong>${escapeHtml(a.title)}</strong> — ${escapeHtml(a.preferred_date || 'Date needed')} ${escapeHtml(a.time_window || '')}</div>`).join('') : '<p class="ds-muted">No scheduled appointments in current batch yet.</p>'}
    </div>
  `;
}

