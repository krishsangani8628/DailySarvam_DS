/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { renderBatchReview } from '../intake/batch-review.js';
import { store } from '../core/state-store.js';

export function renderServiceWorkboard() {
  return `<h2>Service Workboard by Site</h2>${renderBatchReview(store.activeBatch)}`;
}

