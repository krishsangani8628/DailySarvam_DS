/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Service Execution Engine (pure logic, no DOM, zero dependencies).
// Source of truth: docs/architecture/docs/04_SERVICE_EXECUTION_STATE_MACHINE.md
//
// Invariants enforced here:
//  - one active call per workspace (the caller checks canStartCall)
//  - hard gates are deterministic and never relaxed silently
//  - an unknown mandatory field is PARTIAL_MATCH, never MATCH
//  - the budget maximum is a hard cap; a language model cannot raise it

export const SERVICE_TYPES = ['plumbing', 'electrical', 'ac', 'tv', 'supplier', 'other'];

export const REQUEST_STATES = [
  'DRAFT', 'NEEDS_CONFIRMATION', 'READY', 'DISCOVERING', 'SCREENING', 'CALLING', 'EVALUATING',
  'MATCH_FOUND', 'NEEDS_USER_REVIEW', 'EXHAUSTED', 'BOOKING_PENDING', 'BOOKED', 'CANCELLED'
];

export const CANDIDATE_STATES = [
  'DISCOVERED', 'ELIGIBILITY_CHECKED', 'QUEUED', 'CALL_INITIATING', 'CALL_ACTIVE',
  'CALL_FINISHED', 'EVALUATING', 'MATCH', 'PARTIAL_MATCH', 'NOT_MATCH',
  'NO_ANSWER', 'BUSY', 'FAILED', 'SKIPPED', 'NOT_CALLED_AFTER_MATCH'
];

export const ATTEMPT_ACTIVE = ['INITIATING', 'RINGING', 'CONNECTED'];
export const ATTEMPT_TERMINAL = ['COMPLETED', 'NO_ANSWER', 'BUSY', 'FAILED', 'CANCELLED'];

// Soft ranking weights (docs/04 §5). They never override a hard gate.
export const RANK_WEIGHTS = { reputation: 0.20, experience: 0.15, price: 0.20, arrival: 0.20, clarity: 0.15, responsiveness: 0.10 };

const REQUIRED_QUOTE_FIELDS = ['visit_fee_inr', 'labour_inr', 'materials_inr', 'travel_inr', 'tax_inr', 'total_inr'];

/* ------------------------------------------------------------------ demo vendor catalog */

// Test vendors used by the demo and the tests. No real phone numbers are stored —
// only the last 4 digits of a made-up number.
export function testVendors() {
  return [
    { id: 'v-ganesh', name: 'શ્રી ગણેશ પ્લમ્બિંગ', phone_last4: '1001', service_types: ['plumbing'], locality: 'સેટેલાઇટ', distance_km: 3.2, experience_years: 8, rating: 4.6, review_count: 120, is_test: true, suppressed: false },
    { id: 'v-jay', name: 'જય અંબે પ્લમ્બર્સ', phone_last4: '1002', service_types: ['plumbing'], locality: 'મણિનગર', distance_km: 6.5, experience_years: 5, rating: 4.2, review_count: 40, is_test: true, suppressed: false },
    { id: 'v-shah', name: 'શાહ પ્લમ્બિંગ વર્ક્સ', phone_last4: '1003', service_types: ['plumbing'], locality: 'નવરંગપુરા', distance_km: 2.1, experience_years: 2, rating: 4.9, review_count: 15, is_test: true, suppressed: false },
    { id: 'v-mehta', name: 'મહેતા પ્લમ્બર', phone_last4: '1004', service_types: ['plumbing'], locality: 'બોપલ', distance_km: 18.5, experience_years: 12, rating: 4.1, review_count: 65, is_test: true, suppressed: false },
    { id: 'v-patel', name: 'પટેલ પ્લમ્બિંગ', phone_last4: '1005', service_types: ['plumbing'], locality: 'વસ્ત્રાપુર', distance_km: 4.0, experience_years: 12, rating: 3.9, review_count: 30, is_test: true, suppressed: true },
    { id: 'v-krishna', name: 'કૃષ્ણ પ્લમ્બિંગ સર્વિસ', phone_last4: '1006', service_types: ['plumbing'], locality: 'થલતેજ', distance_km: 5.5, experience_years: 6, rating: 4.4, review_count: 60, is_test: true, suppressed: false },
    { id: 'v-ac', name: 'એસી કેર અમદાવાદ', phone_last4: '1007', service_types: ['ac'], locality: 'સેટેલાઇટ', distance_km: 4.5, experience_years: 9, rating: 4.5, review_count: 88, is_test: true, suppressed: false },
    { id: 'v-new', name: 'ન્યુ પ્લમ્બર', phone_last4: '1008', service_types: ['plumbing'], locality: 'ગોતા', distance_km: 7.0, experience_years: 6, rating: null, review_count: null, is_test: true, suppressed: false }
  ];
}

/* ------------------------------------------------------------------ hard gates */

export function hardGates(vendor, request) {
  const reasons = [];
  const types = Array.isArray(vendor.service_types) ? vendor.service_types : [];
  if (!types.includes(request.service_type)) reasons.push('SERVICE_MISMATCH');
  if (vendor.suppressed) reasons.push('SUPPRESSED');
  if (vendor.distance_km == null || Number(vendor.distance_km) > Number(request.radius_km)) reasons.push('OUT_OF_RADIUS');
  if (Number(vendor.experience_years || 0) < Number(request.min_experience_years || 0)) reasons.push('EXPERIENCE_BELOW_MIN');
  return { pass: reasons.length === 0, reasons };
}

/* ------------------------------------------------------------------ soft ranking */

function clamp01(x) { return Math.max(0, Math.min(1, x)); }

// Reputation uses the public rating only when it exists; "not available" scores 0
// (it is never invented).
export function scoreVendor(vendor, request) {
  const rating = vendor.rating == null ? 0 : clamp01((Number(vendor.rating) - 3) / 2);
  const reviews = vendor.review_count == null ? 0 : clamp01(Math.log10(Number(vendor.review_count) + 1) / 2);
  const reputation = (rating + reviews) / 2;

  const minExp = Number(request.min_experience_years || 0);
  const experience = clamp01((Number(vendor.experience_years || 0) - minExp) / 10);

  const radius = Math.max(1, Number(request.radius_km || 10));
  const arrival = clamp01(1 - (Number(vendor.distance_km || 0) / radius));

  const score = (RANK_WEIGHTS.reputation * reputation)
    + (RANK_WEIGHTS.experience * experience)
    + ((RANK_WEIGHTS.arrival + RANK_WEIGHTS.responsiveness) * arrival)
    + (RANK_WEIGHTS.price * 0.5) + (RANK_WEIGHTS.clarity * 0.5); // filled in after the call (see quoteScore)
  return Math.round(score * 100) / 100;
}

// Score after the call, using the real quote fields.
export function quoteScore(vendor, request, quote) {
  const base = scoreVendor(vendor, request);
  const total = quoteTotal(quote);
  const cap = Number(request.budget_max_inr || 0);
  const target = Number(request.budget_target_inr || cap);
  const price = cap > 0 && total != null ? clamp01(1 - (Math.max(0, total - target) / Math.max(1, cap - target))) : 0;
  const clarity = quote && quote.is_fixed ? 1 : 0.4;
  const arrival = quote && quote.availability_overlaps ? 1 : 0;
  const score = (base - (RANK_WEIGHTS.price * 0.5) - (RANK_WEIGHTS.clarity * 0.5))
    + (RANK_WEIGHTS.price * price) + (RANK_WEIGHTS.clarity * clarity) + (RANK_WEIGHTS.arrival * arrival * 0.5);
  return Math.round(Math.max(0, Math.min(1, score)) * 100) / 100;
}

/* ------------------------------------------------------------------ screening */

export function screenCandidates(request, vendors) {
  const rows = (Array.isArray(vendors) ? vendors : []).map((v) => {
    const gate = hardGates(v, request);
    return {
      vendor_id: v.id,
      vendor: v,
      gate_status: gate.pass ? 'PASS' : 'FAIL',
      gate_reasons: gate.reasons,
      score: gate.pass ? scoreVendor(v, request) : 0,
      status: gate.pass ? 'QUEUED' : 'SKIPPED'
    };
  });
  rows.sort((a, b) => (b.score - a.score) || String(a.vendor_id).localeCompare(String(b.vendor_id)));
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

export function nextQueued(candidates) {
  const queue = (candidates || []).filter((c) => c.status === 'QUEUED' && c.gate_status === 'PASS');
  queue.sort((a, b) => a.rank - b.rank);
  return queue[0] || null;
}

/* ------------------------------------------------------------------ single-active-call invariant */

export function canStartCall(attempts) {
  return !(attempts || []).some((a) => ATTEMPT_ACTIVE.includes(a.status));
}

export function activeAttempt(attempts) {
  return (attempts || []).find((a) => ATTEMPT_ACTIVE.includes(a.status)) || null;
}

/* ------------------------------------------------------------------ demo call simulator */

function hash(str) {
  let h = 0;
  for (let i = 0; i < String(str).length; i++) h = (h * 31 + String(str).charCodeAt(i)) % 100000;
  return h;
}

// Deterministic fake call outcome for the demo. No phone call is made.
export function simulateCall(vendor, request) {
  const h = hash(`${vendor.id}:${request.service_type}`);
  const bucket = h % 10;
  if (bucket === 9) return { status: 'NO_ANSWER' };
  if (bucket === 8) return { status: 'BUSY' };

  const visit = 100 + (h % 5) * 25;
  const labour = 300 + (h % 7) * 60;
  const materials = (h % 3) * 150;
  const travel = 50 + (h % 3) * 25;
  const tax = Math.round((visit + labour + materials + travel) * 0.18);
  const total = visit + labour + materials + travel + tax;

  return {
    status: 'COMPLETED',
    quote: {
      visit_fee_inr: visit,
      labour_inr: labour,
      materials_inr: materials,
      travel_inr: travel,
      tax_inr: tax,
      total_inr: total,
      is_fixed: (h % 2) === 0,
      availability: 'કાલે સવારે 10 થી 12',
      availability_overlaps: (h % 5) !== 0,
      warranty: '15 દિવસ',
      consent_to_record: true,
      clarity: 'clear'
    }
  };
}

/* ------------------------------------------------------------------ evaluation */

export function quoteTotal(quote) {
  if (!quote) return null;
  const parts = ['visit_fee_inr', 'labour_inr', 'materials_inr', 'travel_inr', 'tax_inr'];
  let sum = 0;
  for (const p of parts) {
    const v = quote[p];
    if (v == null || Number.isNaN(Number(v))) return null;
    sum += Number(v);
  }
  return Math.round(sum * 100) / 100;
}

export function evaluateOutcome(request, vendor, outcome) {
  if (!outcome) return { state: 'PARTIAL_MATCH', reasons: ['NO_OUTCOME'] };
  if (outcome.status === 'NO_ANSWER') return { state: 'NO_ANSWER', reasons: ['NO_ANSWER'] };
  if (outcome.status === 'BUSY') return { state: 'BUSY', reasons: ['BUSY'] };
  if (outcome.status === 'FAILED') return { state: 'FAILED', reasons: ['CALL_FAILED'] };
  if (outcome.status !== 'COMPLETED') return { state: 'PARTIAL_MATCH', reasons: ['UNKNOWN_STATUS'] };

  const q = outcome.quote || {};
  const missing = REQUIRED_QUOTE_FIELDS.filter((f) => q[f] == null || Number.isNaN(Number(q[f])));
  if (missing.length) return { state: 'PARTIAL_MATCH', reasons: missing.map((m) => `UNKNOWN_${m.toUpperCase()}`) };

  const total = quoteTotal(q);
  if (total == null) return { state: 'PARTIAL_MATCH', reasons: ['UNKNOWN_TOTAL'] };
  if (Math.abs(total - Number(q.total_inr)) > 1) return { state: 'PARTIAL_MATCH', reasons: ['TOTAL_MISMATCH'] };

  const reasons = [];
  if (total > Number(request.budget_max_inr)) reasons.push('OVER_BUDGET');
  if (q.availability_overlaps === false) reasons.push('TIME_MISMATCH');
  if (q.consent_to_record === false) reasons.push('NO_CONSENT');
  if (reasons.length) return { state: 'NOT_MATCH', reasons };

  const gate = hardGates(vendor, request);
  if (!gate.pass) return { state: 'NOT_MATCH', reasons: gate.reasons };

  return { state: 'MATCH', reasons: [], total };
}

/* ------------------------------------------------------------------ booking */

export function maskAddress(address) {
  const s = String(address || '').trim().replace(/[,\-]/g, ' ').replace(/\s+/g, ' ');
  if (!s) return '';
  return s.replace(/\S+/g, (w) => (w.length > 1 ? w[0] + '•••' : w));
}

export function bookingGate(booking, request) {
  const reasons = [];
  if (!booking) return { allowed: false, reasons: ['NO_BOOKING'] };
  if (!booking.address_released) reasons.push('ADDRESS_NOT_RELEASED');
  if (booking.agreed_total_inr != null && Number(booking.agreed_total_inr) > Number(request.budget_max_inr)) reasons.push('OVER_BUDGET');
  return { allowed: reasons.length === 0, reasons };
}

/* ------------------------------------------------------------------ summary for the UI */

export function summarizeEngine(request, candidates, attempts) {
  const list = candidates || [];
  return {
    status: request ? request.status : 'DRAFT',
    total: list.length,
    queued: list.filter((c) => c.status === 'QUEUED').length,
    called: list.filter((c) => ['CALL_ACTIVE', 'CALL_FINISHED', 'EVALUATING', 'MATCH', 'PARTIAL_MATCH', 'NOT_MATCH', 'NO_ANSWER', 'BUSY', 'FAILED'].includes(c.status)).length,
    matched: list.filter((c) => c.status === 'MATCH').length,
    skipped: list.filter((c) => c.status === 'SKIPPED' || c.status === 'NOT_CALLED_AFTER_MATCH').length,
    activeCall: !!activeAttempt(attempts),
    canStart: canStartCall(attempts)
  };
}

/* ------------------------------------------------------------------ Python matcher (Vercel) with JS fallback */

// POST /api/vendor_search.py (Python) does the same screening; if it is not
// deployed or fails, the local JS screening above is used.
export async function remoteScreen(request, vendors, token) {
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`; // the Python function verifies the Supabase JWT
    const res = await fetch('/api/vendor_search', {
      method: 'POST',
      headers,
      body: JSON.stringify({ request, vendors })
    });
    if (!res.ok) throw new Error('HTTP_' + res.status);
    const data = await res.json();
    if (!data || !Array.isArray(data.candidates)) throw new Error('BAD_SHAPE');
    return { candidates: data.candidates, via: 'python' };
  } catch {
    return { candidates: screenCandidates(request, vendors), via: 'js' };
  }
}
