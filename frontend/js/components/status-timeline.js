/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export function renderStatusTimeline(events = []) {
  return `<ul class="ds-timeline">${events.map((e) => `<li>${e}</li>`).join('')}</ul>`;
}

