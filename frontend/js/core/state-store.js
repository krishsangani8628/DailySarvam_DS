/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { emit } from './event-bus.js';

export const store = {
  theme: 'blended',
  language: 'gu',
  route: 'dashboard',
  guestSession: null,
  activeBatch: null,
  activePlan: null,
  locations: [],
  pendingApprovals: [],
  lastError: null
};

export function setState(patch) {
  Object.assign(store, patch);
  emit('state:changed', store);
}

