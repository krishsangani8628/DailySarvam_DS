/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { escapeHtml } from './html.js';

export function renderErrorBox(err) {
  if (!err) return '';
  const text = String(err);
  const isStaticNotice = text.startsWith('Static Preview Mode:');
  const cls = isStaticNotice ? 'ds-card ds-notice-preview ds-reveal' : 'ds-card ds-badge-blocked ds-reveal';
  return `<div class="${cls}" role="${isStaticNotice ? 'status' : 'alert'}">${escapeHtml(text)}</div>`;
}
