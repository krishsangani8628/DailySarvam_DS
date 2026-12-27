/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { FRONTEND_CONFIG } from '../config.js';
import { store, setState } from './state-store.js';

function randomCorrelationId() {
  return `cor_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function apiRequest(path, { method = 'GET', body = null, headers = {} } = {}) {
  const token = store.guestSession?.access_token || '';
  const reqHeaders = {
    'X-Correlation-ID': randomCorrelationId(),
    ...headers
  };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  if (body !== null && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  const url = `${FRONTEND_CONFIG.API_BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers: reqHeaders,
    body: body === null ? undefined : (body instanceof FormData ? body : JSON.stringify(body))
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) {
    const msg = data?.detail?.message || data?.detail || data?.message || `HTTP_${res.status}`;
    setState({ lastError: msg });
    const err = new Error(String(msg));
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  setState({ lastError: null });
  return data;
}

