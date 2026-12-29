/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { escapeHtml } from '../core/html.js';

export function renderApprovalDialog(approval) {
  if (!approval) return '';
  return `
    <div class="ds-card" role="dialog" aria-label="Action Approval Required">
      <h3>${escapeHtml(approval.risk_class)} Approval Required</h3>
      <p>${escapeHtml(approval.summary)}</p>
      <div class="ds-row">
        <button class="ds-btn ds-btn-primary" data-approval-id="${escapeHtml(approval.id)}" data-decision="APPROVED" type="button">Approve</button>
        <button class="ds-btn ds-btn-danger" data-approval-id="${escapeHtml(approval.id)}" data-decision="REJECTED" type="button">Reject</button>
      </div>
    </div>
  `;
}

