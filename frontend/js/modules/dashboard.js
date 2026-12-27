/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { renderVoiceOrb } from '../components/voice-orb.js';
import { renderTextIntakeBox } from '../voice/text-intake.js';
import { renderBatchProgressSummary } from '../intake/batch-progress.js';
import { renderBatchReview } from '../intake/batch-review.js';
import { renderClarificationPanel } from '../intake/clarification-panel.js';
import { renderPermissionsBanner } from '../core/permissions-ui.js';
import { store } from '../core/state-store.js';

export function renderDashboardView(nextClarification = null) {
  return `
    <section class="ds-hero-band">
      <div class="ds-patola-backdrop" aria-hidden="true"></div>
      <div style="position:relative">
        <h1>DailySarvam — Your voice, your everyday work, handled.</h1>
        <p>Speak one problem or dump everything at once (home repairs, office, warehouse, school meeting, bills, reports). DailySarvam organises, clarifies, executes safely, and preserves verified evidence.</p>
        ${renderVoiceOrb()}
      </div>
    </section>
    <div class="ds-patola-divider" aria-hidden="true"></div>
    ${renderPermissionsBanner(store.pendingApprovals)}
    ${renderTextIntakeBox()}
    ${renderClarificationPanel(nextClarification)}
    ${renderBatchProgressSummary(store.activeBatch)}
    ${renderBatchReview(store.activeBatch)}
  `;
}

