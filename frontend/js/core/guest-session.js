/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from './api-client.js';
import { setState, store } from './state-store.js';
import { applyCelestialTheme, CELESTIAL_THEME } from '../ts/theme/celestial-theme.js';

const IDB_NAME = 'dailysarvam_guest_v2';
const IDB_STORE = 'kv';
const KEY_SESSION = 'guest_session';
const KEY_PREFS = 'ui_prefs';

function openIdb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function idbGet(key) {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => resolve(null);
  });
}

async function idbSet(key, val) {
  const db = await openIdb();
  if (!db) return;
  await new Promise((resolve) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(val, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

async function idbClear() {
  const db = await openIdb();
  if (!db) return;
  await new Promise((resolve) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function ensureGuestSession(preferredLanguage = 'gu') {
  applyCelestialTheme(document);
  const prefs = await idbGet(KEY_PREFS);
  if (prefs?.language) {
    setState({ theme: CELESTIAL_THEME.id, language: prefs.language || preferredLanguage });
  }
  const cached = await idbGet(KEY_SESSION);
  if (cached?.access_token && new Date(cached.expires_at).getTime() > Date.now() + 60_000) {
    setState({ guestSession: cached });
    try {
      await apiRequest('/api/v1/guest/sessions/current');
      return cached;
    } catch { /* re-issue if server reset */ }
  }
  try {
    const created = await apiRequest('/api/v1/guest/sessions', {
      method: 'POST',
      body: { preferred_language: store.language || preferredLanguage }
    });
    await idbSet(KEY_SESSION, created);
    setState({ guestSession: created });
    return created;
  } catch {
    // Honest static-host fallback when FastAPI /api/v1 host is not yet connected
    const localOnly = {
      guest_session_id: 'local_preview_only',
      workspace_id: 'local_workspace',
      preferred_language: store.language || preferredLanguage,
      access_token: '',
      static_preview: true,
      expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString()
    };
    setState({
      guestSession: localOnly,
      lastError: 'Static Preview Mode: FastAPI backend (/api/v1) is not connected on this static URL yet.'
    });
    return localOnly;
  }
}

export async function saveUiPreferences({ language } = {}) {
  const next = { theme: CELESTIAL_THEME.id, language: language || store.language };
  await idbSet(KEY_PREFS, next);
}

export async function exportLocalGuestState() {
  const prefs = await idbGet(KEY_PREFS);
  return { exported_at: new Date().toISOString(), prefs, active_batch_id: store.activeBatch?.id || null };
}

export async function clearLocalGuestState() {
  try { await apiRequest('/api/v1/guest/sessions/current', { method: 'DELETE' }); } catch { /* ok */ }
  await idbClear();
  setState({ guestSession: null, activeBatch: null });
}

