/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderErrorBox(err) {
  if (!err) return '';
  return `<div class="ds-card ds-badge-blocked" role="alert">${String(err)}</div>`;
}

