/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from '../core/api-client.js';

export async function updateItemQuick(itemId, { locationAlias, budgetInr, expectedVersion }) {
  const patch = { expected_batch_version: expectedVersion };
  if (locationAlias) patch.location_alias_hint = locationAlias;
  if (Number.isFinite(Number(budgetInr)) && Number(budgetInr) > 0) patch.budget_max_paise = Math.round(Number(budgetInr) * 100);
  return apiRequest(`/api/v1/intake/items/${itemId}`, { method: 'PATCH', body: patch });
}

