/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function statusBadgeClass(status = '') {
  const s = String(status).toUpperCase();
  if (['COMPLETED', 'CONFIRMED', 'VERIFIED', 'MATCHED'].includes(s)) return 'ds-badge-verified';
  if (['WAITING_APPROVAL', 'NEEDS_CLARIFICATION', 'NEEDS_REVIEW', 'PREVIEW'].includes(s)) return 'ds-badge-waiting';
  if (['BLOCKED', 'FAILED', 'CANCELLED', 'NEEDS_TRIAGE', 'BLOCKED_HANDOFF'].includes(s)) return 'ds-badge-blocked';
  return 'ds-badge-executing';
}

