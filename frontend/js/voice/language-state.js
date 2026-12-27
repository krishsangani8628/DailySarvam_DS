/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { FRONTEND_CONFIG } from '../config.js';
import { store } from '../core/state-store.js';

export function getSelectedLanguageMeta() {
  return FRONTEND_CONFIG.LANGUAGES.find((l) => l.code === store.language) || FRONTEND_CONFIG.LANGUAGES[0];
}
