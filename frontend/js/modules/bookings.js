/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { renderAppointmentsView } from './appointments.js';

export function renderBookingsView() {
  return `
    <h1>Bookings & Reservations</h1>
    <div class="ds-card ds-glass-interactive ds-reveal">
      <p class="ds-muted">Bookings always follow Preview → Explicit Approval → Provider Confirmation Reference.</p>
    </div>
    ${renderAppointmentsView()}
  `;
}

