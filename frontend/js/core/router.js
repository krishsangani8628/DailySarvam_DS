/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { setState } from './state-store.js';

export const ROUTES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'requests', label: 'Multi-Problem Intake' },
  { id: 'services', label: 'Services & Calls' },
  { id: 'bookings', label: 'Bookings & Calendar' },
  { id: 'complaints', label: 'Complaints' },
  { id: 'medical', label: 'Medical & Docs' },
  { id: 'family', label: 'Family & Business' },
  { id: 'finance', label: 'Finance & Savings' },
  { id: 'learning', label: 'Learning' },
  { id: 'memory', label: 'Memory & Sites' },
  { id: 'settings', label: 'Privacy & Settings' }
];

export function resolveRoute(routeId) {
  return ROUTES.some((r) => r.id === routeId) ? routeId : 'dashboard';
}

export function navigate(routeId) {
  const target = resolveRoute(routeId);
  setState({ route: target });
  if (typeof window !== 'undefined') window.location.hash = `#${target}`;
}

