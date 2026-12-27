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
    <section class="ds-hero-band ds-reveal">
      <canvas id="ds-hero-canvas" class="ds-hero-canvas" aria-hidden="true"></canvas>
      <div class="ds-patola-backdrop" aria-hidden="true"></div>
      <div class="ds-horizon-arc" aria-hidden="true"></div>
      <div class="ds-hero-inner">
        <div class="ds-eyebrow-pill">
          <span class="ds-eyebrow-tag">New</span>
          <span>Multilingual Voice-to-Action Companion · 11 Languages</span>
        </div>
        <h1 class="ds-hero-title">
          One Voice.<br>
          <span class="ds-hero-accent">Every Everyday Work, Handled.</span>
        </h1>
        <p class="ds-hero-lead">
          Speak one problem or dump everything at once (home repairs, office, warehouse, school meeting, bills, medical reports).
          DailySarvam organises, clarifies, executes with explicit approval, and keeps verified evidence.
        </p>
        ${renderVoiceOrb()}
        <div class="ds-row" style="justify-content:center;margin-top:.35rem">
          <button id="ds-hero-cta-primary" class="ds-btn ds-btn-primary" type="button">Organise Work Now</button>
          <button id="ds-hero-cta-demo" class="ds-btn" type="button">Try Gujarati Multi-Dump</button>
        </div>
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
