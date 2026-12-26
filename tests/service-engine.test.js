import test from 'node:test';
import assert from 'node:assert/strict';
import {
  testVendors, hardGates, screenCandidates, nextQueued, canStartCall, activeAttempt,
  simulateCall, evaluateOutcome, quoteTotal, maskAddress, bookingGate, summarizeEngine, quoteScore
} from '../js/service-engine.js';

const REQ = {
  service_type: 'plumbing', radius_km: 10, min_experience_years: 3,
  budget_max_inr: 2000, budget_target_inr: 1200, budget_min_inr: 500
};

test('hard gates are deterministic and explain every failure', () => {
  const v = (over) => ({ id: 'x', name: 'x', service_types: ['plumbing'], distance_km: 3, experience_years: 8, suppressed: false, ...over });
  assert.deepEqual(hardGates(v({}), REQ), { pass: true, reasons: [] });
  assert.deepEqual(hardGates(v({ service_types: ['ac'] }), REQ).reasons, ['SERVICE_MISMATCH']);
  assert.deepEqual(hardGates(v({ suppressed: true }), REQ).reasons, ['SUPPRESSED']);
  assert.deepEqual(hardGates(v({ distance_km: 25 }), REQ).reasons, ['OUT_OF_RADIUS']);
  assert.deepEqual(hardGates(v({ distance_km: null }), REQ).reasons, ['OUT_OF_RADIUS']);
  assert.deepEqual(hardGates(v({ experience_years: 2 }), REQ).reasons, ['EXPERIENCE_BELOW_MIN']);
});

test('screening: gates, ranking and the queue for the demo catalog', () => {
  const rows = screenCandidates(REQ, testVendors());
  const byId = Object.fromEntries(rows.map((r) => [r.vendor_id, r]));

  assert.equal(byId['v-ganesh'].gate_status, 'PASS');
  assert.equal(byId['v-ganesh'].status, 'QUEUED');
  assert.equal(byId['v-jay'].gate_status, 'PASS');
  assert.equal(byId['v-krishna'].gate_status, 'PASS');
  assert.equal(byId['v-new'].gate_status, 'PASS');
  assert.deepEqual(byId['v-shah'].gate_reasons, ['EXPERIENCE_BELOW_MIN']);
  assert.deepEqual(byId['v-mehta'].gate_reasons, ['OUT_OF_RADIUS']);
  assert.deepEqual(byId['v-patel'].gate_reasons, ['SUPPRESSED']);
  assert.deepEqual(byId['v-ac'].gate_reasons, ['SERVICE_MISMATCH']);
  assert.equal(byId['v-shah'].status, 'SKIPPED');

  // rank is 1..n in descending score order
  assert.deepEqual(rows.map((r) => r.rank), rows.map((_, i) => i + 1));
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].score >= rows[i].score);
  // a vendor with no rating is never invented a reputation score
  assert.ok(byId['v-new'].score < byId['v-ganesh'].score);
});

test('nextQueued returns the best queued candidate, or null', () => {
  const rows = screenCandidates(REQ, testVendors());
  const next = nextQueued(rows);
  assert.equal(next.status, 'QUEUED');
  assert.equal(next.gate_status, 'PASS');
  assert.equal(next.rank, Math.min(...rows.filter((r) => r.status === 'QUEUED').map((r) => r.rank)));
  assert.equal(nextQueued([]), null);
  assert.equal(nextQueued(rows.map((r) => ({ ...r, status: 'SKIPPED' }))), null);
});

test('one active call per workspace: canStartCall blocks while an attempt is active', () => {
  assert.equal(canStartCall([]), true);
  assert.equal(canStartCall([{ status: 'COMPLETED' }]), true);
  assert.equal(canStartCall([{ status: 'RINGING' }]), false);
  assert.equal(canStartCall([{ status: 'CONNECTED' }]), false);
  assert.equal(activeAttempt([{ id: 'a', status: 'INITIATING' }]).id, 'a');
  assert.equal(activeAttempt([{ id: 'a', status: 'BUSY' }]), null);
});

test('evaluateOutcome: budget cap, unknown fields, time window, consent', () => {
  const vendor = { id: 'v', service_types: ['plumbing'], distance_km: 3, experience_years: 8, suppressed: false };
  const quote = { visit_fee_inr: 100, labour_inr: 400, materials_inr: 200, travel_inr: 50, tax_inr: 135, total_inr: 885, availability_overlaps: true, consent_to_record: true, is_fixed: true };
  const ok = evaluateOutcome(REQ, vendor, { status: 'COMPLETED', quote });
  assert.equal(ok.state, 'MATCH');
  assert.equal(ok.total, 885);

  const dear = { visit_fee_inr: 100, labour_inr: 2000, materials_inr: 200, travel_inr: 50, tax_inr: 423, total_inr: 2773, availability_overlaps: true, consent_to_record: true, is_fixed: true };
  const over = evaluateOutcome(REQ, vendor, { status: 'COMPLETED', quote: dear });
  assert.equal(over.state, 'NOT_MATCH');
  assert.deepEqual(over.reasons, ['OVER_BUDGET']);

  const unknown = evaluateOutcome(REQ, vendor, { status: 'COMPLETED', quote: { ...quote, materials_inr: null } });
  assert.equal(unknown.state, 'PARTIAL_MATCH');
  assert.deepEqual(unknown.reasons, ['UNKNOWN_MATERIALS_INR']);

  const badSum = evaluateOutcome(REQ, vendor, { status: 'COMPLETED', quote: { ...quote, total_inr: 900 } });
  assert.equal(badSum.state, 'PARTIAL_MATCH');
  assert.deepEqual(badSum.reasons, ['TOTAL_MISMATCH']);

  const time = evaluateOutcome(REQ, vendor, { status: 'COMPLETED', quote: { ...quote, availability_overlaps: false } });
  assert.ok(time.reasons.includes('TIME_MISMATCH'));

  const consent = evaluateOutcome(REQ, vendor, { status: 'COMPLETED', quote: { ...quote, consent_to_record: false } });
  assert.ok(consent.reasons.includes('NO_CONSENT'));

  assert.equal(evaluateOutcome(REQ, vendor, { status: 'NO_ANSWER' }).state, 'NO_ANSWER');
  assert.equal(evaluateOutcome(REQ, vendor, { status: 'BUSY' }).state, 'BUSY');
  assert.equal(evaluateOutcome(REQ, vendor, { status: 'FAILED' }).state, 'FAILED');
  assert.equal(evaluateOutcome(REQ, vendor, null).state, 'PARTIAL_MATCH');

  // a vendor that fails a hard gate can never be a MATCH
  const far = evaluateOutcome(REQ, { ...vendor, distance_km: 40 }, { status: 'COMPLETED', quote });
  assert.equal(far.state, 'NOT_MATCH');
  assert.ok(far.reasons.includes('OUT_OF_RADIUS'));
});

test('quoteTotal sums the five components and rejects missing ones', () => {
  assert.equal(quoteTotal({ visit_fee_inr: 100, labour_inr: 400, materials_inr: 200, travel_inr: 50, tax_inr: 135 }), 885);
  assert.equal(quoteTotal({ visit_fee_inr: 100 }), null);
  assert.equal(quoteTotal(null), null);
});

test('simulateCall is deterministic and never makes a real call', () => {
  const vendors = testVendors();
  for (const v of vendors) {
    const a = simulateCall(v, REQ);
    const b = simulateCall(v, REQ);
    assert.deepEqual(a, b);
    assert.ok(['COMPLETED', 'NO_ANSWER', 'BUSY'].includes(a.status));
    if (a.status === 'COMPLETED') {
      assert.equal(quoteTotal(a.quote), a.quote.total_inr);
      assert.ok(a.quote.total_inr > 0);
    }
  }
});

test('sequential run: one call at a time, stops at the first MATCH, marks the rest NOT_CALLED_AFTER_MATCH', () => {
  const rows = screenCandidates(REQ, testVendors());
  const attempts = [];
  let active = null;
  let guard = 0;
  let matched = false;

  while (!matched && guard++ < 20) {
    assert.equal(canStartCall(attempts), active === null); // invariant
    const cand = nextQueued(rows);
    if (!cand) break;
    active = { id: 'a' + attempts.length, status: 'RINGING', candidate_id: cand.vendor_id };
    attempts.push(active);
    assert.equal(canStartCall(attempts), false); // a second call is blocked

    const outcome = simulateCall(cand.vendor, REQ);
    const res = evaluateOutcome(REQ, cand.vendor, outcome);
    active.status = outcome.status === 'COMPLETED' ? 'COMPLETED' : outcome.status;
    active = null;

    cand.status = res.state;
    if (res.state === 'MATCH') {
      matched = true;
      for (const r of rows) if (r.status === 'QUEUED') r.status = 'NOT_CALLED_AFTER_MATCH';
    }
  }

  assert.ok(attempts.length >= 1);
  assert.ok(attempts.every((a) => ['COMPLETED', 'NO_ANSWER', 'BUSY'].includes(a.status)));
  if (matched) {
    assert.equal(rows.filter((r) => r.status === 'MATCH').length, 1);
    assert.equal(rows.filter((r) => r.status === 'QUEUED').length, 0);
  }
  const s = summarizeEngine({ status: matched ? 'MATCH_FOUND' : 'EXHAUSTED' }, rows, []);
  assert.equal(s.matched, matched ? 1 : 0);
  assert.equal(s.canStart, true);
});

test('address masking and the booking gate', () => {
  assert.equal(maskAddress('12, શિવ સોસાયટી, સેટેલાઇટ'), '1••• શ••• સ••• સ•••');
  assert.equal(maskAddress(''), '');
  assert.equal(bookingGate(null, REQ).allowed, false);
  assert.deepEqual(bookingGate({ address_released: false, agreed_total_inr: 900 }, REQ).reasons, ['ADDRESS_NOT_RELEASED']);
  assert.equal(bookingGate({ address_released: true, agreed_total_inr: 900 }, REQ).allowed, true);
  assert.ok(bookingGate({ address_released: true, agreed_total_inr: 9999 }, REQ).reasons.includes('OVER_BUDGET'));
});

test('quoteScore rewards a cheaper, clear, in-window quote', () => {
  const vendor = testVendors()[0];
  const cheap = quoteScore(vendor, REQ, { total_inr: 900, is_fixed: true, availability_overlaps: true });
  const dear = quoteScore(vendor, REQ, { total_inr: 1999, is_fixed: false, availability_overlaps: false });
  assert.ok(cheap > dear);
});
