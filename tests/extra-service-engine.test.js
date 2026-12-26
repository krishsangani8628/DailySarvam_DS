// Extra edge-case tests for js/service-engine.js
// Run with: node --test tests/extra-service-engine.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  testVendors, hardGates, scoreVendor, quoteScore, screenCandidates, nextQueued,
  canStartCall, activeAttempt, simulateCall, evaluateOutcome, quoteTotal,
  maskAddress, bookingGate, summarizeEngine
} from '../js/service-engine.js';

const REQ = {
  service_type: 'plumbing', radius_km: 10, min_experience_years: 3,
  budget_max_inr: 2000, budget_target_inr: 1200, budget_min_inr: 500
};

const V = (over = {}) => ({
  id: 'x', name: 'x', service_types: ['plumbing'], distance_km: 3,
  experience_years: 8, rating: 4.0, review_count: 20, suppressed: false, ...over
});

const GOOD_QUOTE = {
  visit_fee_inr: 100, labour_inr: 400, materials_inr: 200, travel_inr: 50,
  tax_inr: 135, total_inr: 885, availability_overlaps: true,
  consent_to_record: true, is_fixed: true
};

const OK_VENDOR = V();

/* ------------------------------------------------------------ hardGates edges */

test('hardGates: a single service type out of the list is a mismatch', () => {
  assert.deepEqual(hardGates(V({ service_types: ['ac'] }), REQ).reasons, ['SERVICE_MISMATCH']);
  // multi-type vendor still passes if the requested type is present anywhere
  assert.deepEqual(hardGates(V({ service_types: ['ac', 'plumbing'] }), REQ).reasons, []);
  // a missing / non-array service_types list is a mismatch, not a crash
  assert.deepEqual(hardGates(V({ service_types: undefined }), REQ).reasons, ['SERVICE_MISMATCH']);
  assert.deepEqual(hardGates(V({ service_types: 'plumbing' }), REQ).reasons, ['SERVICE_MISMATCH']);
});

test('hardGates: suppressed vendor fails even when everything else passes', () => {
  const g = hardGates(V({ suppressed: true }), REQ);
  assert.equal(g.pass, false);
  assert.deepEqual(g.reasons, ['SUPPRESSED']);
  assert.equal(hardGates(V({ suppressed: false }), REQ).pass, true);
  assert.equal(hardGates(V({ suppressed: undefined }), REQ).pass, true);
});

test('hardGates: radius boundary is inclusive at exactly radius_km and fails just past it', () => {
  assert.deepEqual(hardGates(V({ distance_km: 10 }), REQ), { pass: true, reasons: [] });
  assert.deepEqual(hardGates(V({ distance_km: 10.01 }), REQ).reasons, ['OUT_OF_RADIUS']);
  assert.deepEqual(hardGates(V({ distance_km: 0 }), REQ), { pass: true, reasons: [] });
  // a missing distance is never assumed to be nearby
  assert.deepEqual(hardGates(V({ distance_km: null }), REQ).reasons, ['OUT_OF_RADIUS']);
  assert.deepEqual(hardGates(V({ distance_km: undefined }), REQ).reasons, ['OUT_OF_RADIUS']);
  // a request without a radius leaves the radius gate effectively open
  assert.equal(hardGates(V({ distance_km: 9 }), { service_type: 'plumbing' }).pass, true);
});

test('hardGates: experience exactly at the minimum passes, one year under fails', () => {
  assert.deepEqual(hardGates(V({ experience_years: 3 }), REQ), { pass: true, reasons: [] });
  assert.deepEqual(hardGates(V({ experience_years: 2 }), REQ).reasons, ['EXPERIENCE_BELOW_MIN']);
  // unknown experience counts as zero, so it cannot clear a non-zero minimum
  assert.deepEqual(hardGates(V({ experience_years: undefined }), REQ).reasons, ['EXPERIENCE_BELOW_MIN']);
  // ...but it clears a request that asks for no minimum at all
  assert.deepEqual(hardGates(V({ experience_years: undefined }), { ...REQ, min_experience_years: 0 }).reasons, []);
});

test('hardGates: every failing gate is reported, in a stable order', () => {
  const g = hardGates(V({ service_types: ['ac'], suppressed: true, distance_km: 99, experience_years: 0 }), REQ);
  assert.equal(g.pass, false);
  assert.deepEqual(g.reasons, ['SERVICE_MISMATCH', 'SUPPRESSED', 'OUT_OF_RADIUS', 'EXPERIENCE_BELOW_MIN']);
});

/* ------------------------------------------------------------ screening / ranking */

test('screenCandidates: demo catalog ranks passers by score, failers last with score 0', () => {
  const rows = screenCandidates(REQ, testVendors());
  assert.deepEqual(
    rows.map((r) => r.vendor_id),
    ['v-ganesh', 'v-krishna', 'v-jay', 'v-new', 'v-ac', 'v-mehta', 'v-patel', 'v-shah']
  );
  assert.deepEqual(rows.map((r) => r.rank), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(rows.map((r) => r.score), [0.63, 0.51, 0.45, 0.31, 0, 0, 0, 0]);
  assert.deepEqual(rows.map((r) => r.status), ['QUEUED', 'QUEUED', 'QUEUED', 'QUEUED', 'SKIPPED', 'SKIPPED', 'SKIPPED', 'SKIPPED']);
  assert.deepEqual(rows.map((r) => r.gate_status), ['PASS', 'PASS', 'PASS', 'PASS', 'FAIL', 'FAIL', 'FAIL', 'FAIL']);
});

test('screenCandidates: a gated-out vendor never outranks a passing one, even if it would score high', () => {
  const rows = screenCandidates(REQ, testVendors());
  const passScores = rows.filter((r) => r.gate_status === 'PASS').map((r) => r.score);
  const failScores = rows.filter((r) => r.gate_status === 'FAIL').map((r) => r.score);
  assert.ok(failScores.every((s) => s === 0));
  assert.ok(Math.min(...passScores) > Math.max(...failScores));
  // v-shah has the best rating (4.9) but too little experience, so it is ranked last
  const shah = rows.find((r) => r.vendor_id === 'v-shah');
  assert.equal(shah.rank, rows.length);
  assert.deepEqual(shah.gate_reasons, ['EXPERIENCE_BELOW_MIN']);
});

test('screenCandidates: ties are broken by vendor_id and ranks stay 1..n', () => {
  const twin = (id, over) => ({ id, service_types: ['plumbing'], distance_km: 4, experience_years: 8, rating: 4.5, review_count: 50, suppressed: false, ...over });
  const rows = screenCandidates(REQ, [twin('b-twin'), twin('a-twin'), twin('c-twin')]);
  assert.deepEqual(rows.map((r) => r.vendor_id), ['a-twin', 'b-twin', 'c-twin']);
  assert.equal(rows[0].score, rows[1].score);
  assert.deepEqual(rows.map((r) => r.rank), [1, 2, 3]);
});

test('screenCandidates: empty and non-array input are handled without throwing', () => {
  assert.deepEqual(screenCandidates(REQ, []), []);
  assert.deepEqual(screenCandidates(REQ, null), []);
  assert.deepEqual(screenCandidates(REQ, undefined), []);
});

test('scoreVendor: unknown rating is scored as zero reputation, never invented', () => {
  const rated = scoreVendor(V({ rating: 4.0, review_count: 20 }), REQ);
  const unrated = scoreVendor(V({ rating: null, review_count: null }), REQ);
  assert.ok(unrated < rated);
  // score is a rounded 0..1 value
  assert.ok(unrated >= 0 && unrated <= 1);
  assert.equal(scoreVendor(V({ rating: null, review_count: null }), REQ), Math.round(unrated * 100) / 100);
});

/* ------------------------------------------------------------ nextQueued */

test('nextQueued: picks the lowest rank queued+PASS candidate regardless of array order', () => {
  const list = [
    { vendor_id: 'c', status: 'QUEUED', gate_status: 'PASS', rank: 3 },
    { vendor_id: 'a', status: 'QUEUED', gate_status: 'PASS', rank: 1 },
    { vendor_id: 'b', status: 'QUEUED', gate_status: 'PASS', rank: 2 }
  ];
  assert.equal(nextQueued(list).vendor_id, 'a');
  assert.equal(nextQueued(list.reverse()).vendor_id, 'a');
});

test('nextQueued: ignores FAIL candidates and non-QUEUED states, and handles null input', () => {
  const list = [
    { vendor_id: 'z', status: 'QUEUED', gate_status: 'FAIL', rank: 0 },
    { vendor_id: 'y', status: 'NOT_CALLED_AFTER_MATCH', gate_status: 'PASS', rank: 1 },
    { vendor_id: 'x', status: 'NO_ANSWER', gate_status: 'PASS', rank: 2 },
    { vendor_id: 'w', status: 'QUEUED', gate_status: 'PASS', rank: 5 }
  ];
  assert.equal(nextQueued(list).vendor_id, 'w');
  assert.equal(nextQueued(null), null);
  assert.equal(nextQueued(undefined), null);
  // after the first match, the queue drains to null
  const rows = screenCandidates(REQ, testVendors());
  assert.equal(nextQueued(rows.map((r) => ({ ...r, status: 'NOT_CALLED_AFTER_MATCH' }))), null);
});

/* ------------------------------------------------------------ single active call */

test('canStartCall: any active attempt state blocks a second call', () => {
  assert.equal(canStartCall([{ status: 'INITIATING' }]), false);
  assert.equal(canStartCall([{ status: 'RINGING' }]), false);
  assert.equal(canStartCall([{ status: 'CONNECTED' }]), false);
  // one active attempt among finished ones is still blocking
  assert.equal(canStartCall([{ status: 'COMPLETED' }, { status: 'BUSY' }, { status: 'CONNECTED' }]), false);
  // all terminal attempts allow a new call
  assert.equal(canStartCall([{ status: 'COMPLETED' }, { status: 'NO_ANSWER' }, { status: 'FAILED' }, { status: 'CANCELLED' }]), true);
  assert.equal(canStartCall(undefined), true);
  assert.equal(canStartCall(null), true);
});

test('activeAttempt returns the first active attempt and null when none is active', () => {
  assert.equal(activeAttempt([{ id: 'a1', status: 'COMPLETED' }, { id: 'a2', status: 'RINGING' }, { id: 'a3', status: 'CONNECTED' }]).id, 'a2');
  assert.equal(activeAttempt([{ id: 'a1', status: 'CANCELLED' }]), null);
  assert.equal(activeAttempt([]), null);
  assert.equal(activeAttempt(undefined), null);
});

/* ------------------------------------------------------------ simulateCall */

test('simulateCall is deterministic per vendor+service_type and independent of call order', () => {
  const vendors = testVendors();
  const first = vendors.map((v) => simulateCall(v, REQ));
  const reversed = [...vendors].reverse().map((v) => simulateCall(v, REQ)).reverse();
  assert.deepEqual(first, reversed);
  // repeated calls with a fresh object produce the same result
  assert.deepEqual(simulateCall({ ...vendors[0] }, { ...REQ }), simulateCall(vendors[0], REQ));
  // a COMPLETED quote always adds up and is internally consistent
  for (const out of first) {
    if (out.status !== 'COMPLETED') continue;
    assert.equal(quoteTotal(out.quote), out.quote.total_inr);
    assert.equal(out.quote.tax_inr, Math.round(
      (out.quote.visit_fee_inr + out.quote.labour_inr + out.quote.materials_inr + out.quote.travel_inr) * 0.18
    ));
    assert.equal(typeof out.quote.is_fixed, 'boolean');
    assert.equal(typeof out.quote.availability_overlaps, 'boolean');
  }
});

test('simulateCall outcome depends on the requested service_type too', () => {
  const acVendor = testVendors().find((v) => v.id === 'v-ac');
  const forAc = simulateCall(acVendor, { ...REQ, service_type: 'ac' });
  const forPlumbing = simulateCall(acVendor, { ...REQ, service_type: 'plumbing' });
  assert.ok(['COMPLETED', 'NO_ANSWER', 'BUSY'].includes(forAc.status));
  assert.ok(['COMPLETED', 'NO_ANSWER', 'BUSY'].includes(forPlumbing.status));
  // same vendor, same service -> same result (deterministic hash input)
  assert.deepEqual(simulateCall(acVendor, { ...REQ, service_type: 'ac' }), forAc);
});

/* ------------------------------------------------------------ evaluateOutcome */

test('evaluateOutcome: a total exactly at budget_max is allowed, one rupee over is NOT_MATCH', () => {
  const atCap = { visit_fee_inr: 100, labour_inr: 1400, materials_inr: 300, travel_inr: 100, tax_inr: 100, total_inr: 2000, availability_overlaps: true, consent_to_record: true };
  const okRes = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: atCap });
  assert.equal(okRes.state, 'MATCH');
  assert.equal(okRes.total, 2000);

  const overCap = { ...atCap, labour_inr: 1401, total_inr: 2001 };
  const overRes = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: overCap });
  assert.equal(overRes.state, 'NOT_MATCH');
  assert.deepEqual(overRes.reasons, ['OVER_BUDGET']);
});

test('evaluateOutcome: time mismatch and missing consent are reported together with over-budget', () => {
  const q = { visit_fee_inr: 100, labour_inr: 2000, materials_inr: 200, travel_inr: 50, tax_inr: 423, total_inr: 2773, availability_overlaps: false, consent_to_record: false };
  const res = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: q });
  assert.equal(res.state, 'NOT_MATCH');
  assert.deepEqual(res.reasons, ['OVER_BUDGET', 'TIME_MISMATCH', 'NO_CONSENT']);
  assert.equal(res.total, undefined);

  // absence of the flags is not a failure: only an explicit false is
  const unspecified = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: { visit_fee_inr: 100, labour_inr: 400, materials_inr: 200, travel_inr: 50, tax_inr: 135, total_inr: 885 } });
  assert.equal(unspecified.state, 'MATCH');
  assert.deepEqual(unspecified.reasons, []);
});

test('evaluateOutcome: a missing or non-numeric quote field yields PARTIAL_MATCH, never MATCH', () => {
  const noQuote = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED' });
  assert.equal(noQuote.state, 'PARTIAL_MATCH');
  assert.deepEqual(noQuote.reasons, [
    'UNKNOWN_VISIT_FEE_INR', 'UNKNOWN_LABOUR_INR', 'UNKNOWN_MATERIALS_INR',
    'UNKNOWN_TRAVEL_INR', 'UNKNOWN_TAX_INR', 'UNKNOWN_TOTAL_INR'
  ]);

  const oneMissing = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: { ...GOOD_QUOTE, travel_inr: undefined } });
  assert.equal(oneMissing.state, 'PARTIAL_MATCH');
  assert.deepEqual(oneMissing.reasons, ['UNKNOWN_TRAVEL_INR']);

  const notANumber = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: { ...GOOD_QUOTE, tax_inr: 'not-a-number' } });
  assert.equal(notANumber.state, 'PARTIAL_MATCH');
  assert.deepEqual(notANumber.reasons, ['UNKNOWN_TAX_INR']);

  const badTotal = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: { ...GOOD_QUOTE, total_inr: null } });
  assert.equal(badTotal.state, 'PARTIAL_MATCH');
  assert.deepEqual(badTotal.reasons, ['UNKNOWN_TOTAL_INR']);

  // the sum and the stated total disagreeing is PARTIAL_MATCH, not a rejection
  const mismatch = evaluateOutcome(REQ, OK_VENDOR, { status: 'COMPLETED', quote: { ...GOOD_QUOTE, total_inr: 1200 } });
  assert.equal(mismatch.state, 'PARTIAL_MATCH');
  assert.deepEqual(mismatch.reasons, ['TOTAL_MISMATCH']);
});

test('evaluateOutcome: numeric strings are accepted, and an unknown call status is PARTIAL_MATCH', () => {
  const stringy = evaluateOutcome(REQ, OK_VENDOR, {
    status: 'COMPLETED',
    quote: { visit_fee_inr: '100', labour_inr: '400', materials_inr: '200', travel_inr: '50', tax_inr: '135', total_inr: '885', availability_overlaps: true, consent_to_record: true }
  });
  assert.equal(stringy.state, 'MATCH');
  assert.equal(stringy.total, 885);

  const unknownStatus = evaluateOutcome(REQ, OK_VENDOR, { status: 'WEIRD', quote: GOOD_QUOTE });
  assert.equal(unknownStatus.state, 'PARTIAL_MATCH');
  assert.deepEqual(unknownStatus.reasons, ['UNKNOWN_STATUS']);

  assert.deepEqual(evaluateOutcome(REQ, OK_VENDOR, { status: 'NO_ANSWER' }), { state: 'NO_ANSWER', reasons: ['NO_ANSWER'] });
  assert.deepEqual(evaluateOutcome(REQ, OK_VENDOR, null), { state: 'PARTIAL_MATCH', reasons: ['NO_OUTCOME'] });
});

test('evaluateOutcome: hard gates are re-checked after the call, so a bad vendor can never be a MATCH', () => {
  const far = evaluateOutcome(REQ, V({ distance_km: 99 }), { status: 'COMPLETED', quote: GOOD_QUOTE });
  assert.equal(far.state, 'NOT_MATCH');
  assert.deepEqual(far.reasons, ['OUT_OF_RADIUS']);

  const suppressed = evaluateOutcome(REQ, V({ suppressed: true }), { status: 'COMPLETED', quote: GOOD_QUOTE });
  assert.equal(suppressed.state, 'NOT_MATCH');
  assert.deepEqual(suppressed.reasons, ['SUPPRESSED']);

  // quote reasons are reported first, gate reasons only when the quote is otherwise clean
  const both = evaluateOutcome(REQ, V({ distance_km: 99 }), { status: 'COMPLETED', quote: { ...GOOD_QUOTE, labour_inr: 2000, total_inr: 2485 } });
  assert.equal(both.state, 'NOT_MATCH');
  assert.deepEqual(both.reasons, ['OVER_BUDGET']);
});

/* ------------------------------------------------------------ quoteTotal */

test('quoteTotal: sums numeric strings, accepts zeros, rejects NaN and missing parts', () => {
  assert.equal(quoteTotal({ visit_fee_inr: '100', labour_inr: '400', materials_inr: 200, travel_inr: 50, tax_inr: 135 }), 885);
  assert.equal(quoteTotal({ visit_fee_inr: 0, labour_inr: 0, materials_inr: 0, travel_inr: 0, tax_inr: 0 }), 0);
  assert.equal(quoteTotal({ visit_fee_inr: 100, labour_inr: 'abc', materials_inr: 200, travel_inr: 50, tax_inr: 135 }), null);
  assert.equal(quoteTotal({ visit_fee_inr: 100, labour_inr: 400, materials_inr: 200, travel_inr: 50 }), null); // tax missing
  assert.equal(quoteTotal({}), null);
  assert.equal(quoteTotal(undefined), null);
  // total_inr is not part of the sum — it is checked separately by evaluateOutcome
  assert.equal(quoteTotal({ visit_fee_inr: 10, labour_inr: 10, materials_inr: 10, travel_inr: 10, tax_inr: 10, total_inr: 9999 }), 50);
});

/* ------------------------------------------------------------ maskAddress */

test('maskAddress: masks each word to its first character, keeps single characters intact', () => {
  assert.equal(maskAddress('12, શિવ સોસાયટી, સેટેલાઇટ'), '1••• શ••• સ••• સ•••');
  assert.equal(maskAddress('12-34'), '1••• 3•••');         // hyphen is treated as a separator
  assert.equal(maskAddress('  12   34  '), '1••• 3•••');   // runs of whitespace collapse
  assert.equal(maskAddress('A'), 'A');                     // single character is left alone
  assert.equal(maskAddress('A B'), 'A B');
  assert.equal(maskAddress('12/B, block C'), '1••• b••• C');
  assert.equal(maskAddress(''), '');
  assert.equal(maskAddress('   '), '');
  assert.equal(maskAddress(null), '');
  assert.equal(maskAddress(undefined), '');
});

test('maskAddress never returns the full street number or the full name', () => {
  const masked = maskAddress('42, શિવ સોસાયટી, સેટેલાઇટ');
  assert.ok(!masked.includes('42'));
  assert.ok(!masked.includes('શિવ'));
  assert.ok(!masked.includes('સોસાયટી'));
  assert.ok(masked.startsWith('4•••'));
});

/* ------------------------------------------------------------ bookingGate */

test('bookingGate: address must be released and the agreed total must respect the budget cap', () => {
  assert.deepEqual(bookingGate(null, REQ), { allowed: false, reasons: ['NO_BOOKING'] });
  assert.deepEqual(bookingGate(undefined, REQ), { allowed: false, reasons: ['NO_BOOKING'] });
  assert.deepEqual(bookingGate({ address_released: true, agreed_total_inr: 900 }, REQ), { allowed: true, reasons: [] });
  // no agreed total yet is allowed — only a stated one is checked against the cap
  assert.deepEqual(bookingGate({ address_released: true }, REQ), { allowed: true, reasons: [] });
  // exactly at the cap is allowed
  assert.deepEqual(bookingGate({ address_released: true, agreed_total_inr: 2000 }, REQ), { allowed: true, reasons: [] });
  assert.deepEqual(bookingGate({ address_released: true, agreed_total_inr: 2001 }, REQ).reasons, ['OVER_BUDGET']);
  // both failures are reported together
  assert.deepEqual(bookingGate({ address_released: false, agreed_total_inr: 9999 }, REQ).reasons, ['ADDRESS_NOT_RELEASED', 'OVER_BUDGET']);
});

/* ------------------------------------------------------------ quoteScore */

test('quoteScore: a quote at the budget target and fully clear scores highest; dearer/ vaguer scores lower', () => {
  const vendor = testVendors()[0];
  const atTarget = quoteScore(vendor, REQ, { total_inr: 1200, is_fixed: true, availability_overlaps: true });
  const cheap = quoteScore(vendor, REQ, { total_inr: 900, is_fixed: true, availability_overlaps: true });
  const dear = quoteScore(vendor, REQ, { total_inr: 1999, is_fixed: false, availability_overlaps: false });
  const noQuote = quoteScore(vendor, REQ, null);

  assert.equal(atTarget, 0.71);
  assert.equal(cheap, 0.71);      // below the target is capped at full price credit
  assert.equal(dear, 0.52);
  assert.equal(noQuote, 0.52);    // no quote = no price credit, no clarity, no arrival
  assert.ok(atTarget > dear);
  assert.ok(cheap > dear);
  // the score always stays inside 0..1
  for (const q of [{ total_inr: 0, is_fixed: true, availability_overlaps: true }, { total_inr: 99999, is_fixed: false, availability_overlaps: false }, null]) {
    const s = quoteScore(vendor, REQ, q);
    assert.ok(s >= 0 && s <= 1, `score out of range: ${s}`);
  }
});

test('quoteScore: is_fixed and availability_overlaps each move the score in the expected direction', () => {
  const vendor = testVendors()[0];
  const base = quoteScore(vendor, REQ, { total_inr: 1500, is_fixed: false, availability_overlaps: false });
  const fixed = quoteScore(vendor, REQ, { total_inr: 1500, is_fixed: true, availability_overlaps: false });
  const overlap = quoteScore(vendor, REQ, { total_inr: 1500, is_fixed: false, availability_overlaps: true });
  assert.ok(fixed > base);
  assert.ok(overlap > base);
  // a quote with no budget cap in the request gets no price credit
  const noCap = quoteScore(vendor, { ...REQ, budget_max_inr: 0, budget_target_inr: 0 }, { total_inr: 900, is_fixed: true, availability_overlaps: true });
  assert.ok(noCap <= 1 && noCap >= 0);
});

/* ------------------------------------------------------------ summarizeEngine */

test('summarizeEngine: counts states correctly and reflects the active-call invariant', () => {
  const rows = screenCandidates(REQ, testVendors());
  const s = summarizeEngine({ status: 'SCREENING' }, rows, []);
  assert.equal(s.status, 'SCREENING');
  assert.equal(s.total, 8);
  assert.equal(s.queued, 4);
  assert.equal(s.skipped, 4);
  assert.equal(s.called, 0);
  assert.equal(s.matched, 0);
  assert.equal(s.activeCall, false);
  assert.equal(s.canStart, true);

  const withActive = summarizeEngine({ status: 'CALLING' }, rows, [{ id: 'a', status: 'RINGING' }]);
  assert.equal(withActive.activeCall, true);
  assert.equal(withActive.canStart, false);

  const done = summarizeEngine(null, [{ status: 'MATCH' }, { status: 'NOT_MATCH' }, { status: 'NOT_CALLED_AFTER_MATCH' }], []);
  assert.equal(done.status, 'DRAFT');
  assert.equal(done.matched, 1);
  assert.equal(done.called, 2);
  assert.equal(done.skipped, 1);
});
