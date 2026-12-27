/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from '../core/api-client.js';
import { setState, store } from '../core/state-store.js';

export async function submitIntakeTurn(text, { appendToExisting = false } = {}) {
  const clean = String(text || '').trim();
  if (!clean) throw new Error('Please speak or type your problem first.');
  if (appendToExisting && store.activeBatch?.id) {
    await apiRequest(`/api/v1/intake/batches/${store.activeBatch.id}/append-message`, {
      method: 'POST',
      body: { message: clean, language: store.language, expected_version: store.activeBatch.version }
    });
    const updated = await apiRequest(`/api/v1/intake/batches/${store.activeBatch.id}`);
    setState({ activeBatch: updated });
    return updated;
  }
  const created = await apiRequest('/api/v1/intake/batches', {
    method: 'POST',
    body: {
      original_message: clean,
      language: store.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
    }
  });
  const batch = await apiRequest(`/api/v1/intake/batches/${created.batch_id}`);
  setState({ activeBatch: batch });
  return batch;
}

