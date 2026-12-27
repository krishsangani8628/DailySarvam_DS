/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderPermissionsBanner(permissions = []) {
  if (!permissions.length) return '';
  return `<div class="ds-card" role="region" aria-label="Pending Permissions">
    <strong>Pending Approval (${permissions.length})</strong>
    <p class="ds-muted">No call, booking, complaint submission, payment, or exact address disclosure occurs without explicit confirmation.</p>
  </div>`;
}

