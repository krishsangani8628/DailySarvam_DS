import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  STATUS, CATEGORY_IDS, normalizeIssue, applyEvent, eventFor, canTransition, costSummary,
  commitmentState, findRepeatCandidates, attentionToday, progress, draftFollowupLocal,
  missingFields, validateIssue, fromIssueRow
} from '../js/issue-engine.js';
import { makeIssueService } from '../js/issue-store.js';
import { localIssueExtraction, parseIssueExtraction, detectCategory, parseAmounts, detectDue } from '../js/issue-ai.js';
import { parseReceiptFields } from '../js/receipt.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const NOW = new Date('2026-12-26T09:00:00.000Z');

/* ------------------------------------------------------------------ in-memory store */

function makeStore() {
  let seq = 0;
  let tick = 0;
  const t = () => new Date(NOW.getTime() + (++tick) * 1000).toISOString();
  const data = { issues: [], events: [], commitments: [], costs: [], parties: [], documents: [] };
  const id = (p) => `${p}-${++seq}`;
  return {
    _data: data,
    async list(ws) { return data.issues.filter((r) => r.workspace_id === ws).map((r) => ({ ...r })); },
    async get(i) { const r = data.issues.find((x) => x.id === i); return r ? { ...r } : null; },
    async insert(row) {
      const saved = { id: id('iss'), created_at: t(), updated_at: t(), ...row };
      data.issues.push(saved);
      return { ...saved };
    },
    async update(i, patch) {
      const r = data.issues.find((x) => x.id === i);
      if (r) Object.assign(r, patch);
      return r ? { ...r } : null;
    },
    async addEvent(e) {
      const s = { id: id('ev'), created_at: e.created_at || t(), ...e };
      data.events.push(s);
      return { ...s };
    },
    async listEvents(i) { return data.events.filter((e) => e.issue_id === i).slice().reverse().map((e) => ({ ...e })); },
    async listEventsByWorkspace(w) { return data.events.filter((e) => e.workspace_id === w).slice().reverse(); },
    async addCommitment(r) {
      const s = { id: id('cm'), status: 'promised', created_at: t(), ...r };
      data.commitments.push(s);
      return { ...s };
    },
    async updateCommitment(i, p) {
      const r = data.commitments.find((x) => x.id === i);
      if (r) Object.assign(r, p);
      return r ? { ...r } : null;
    },
    async listCommitments(w) { return data.commitments.filter((r) => r.workspace_id === w).map((r) => ({ ...r })); },
    async addCost(r) {
      const s = { id: id('co'), created_at: t(), ...r };
      data.costs.push(s);
      return { ...s };
    },
    async listCosts(w) { return data.costs.filter((r) => r.workspace_id === w).map((r) => ({ ...r })); },
    async addParty(r) { const s = { id: id('pt'), ...r }; data.parties.push(s); return { ...s }; },
    async listParties(w) { return data.parties.filter((r) => r.workspace_id === w); },
    async addDocument(r) { const s = { id: id('dc'), created_at: t(), confirmed: false, ...r }; data.documents.push(s); return { ...s }; },
    async updateDocument(i, p) { const r = data.documents.find((x) => x.id === i); if (r) Object.assign(r, p); return r ? { ...r } : null; },
    async listDocuments(w) { return data.documents.filter((r) => r.workspace_id === w).map((r) => ({ ...r })); }
  };
}

function setup(ws = 'ws-1') {
  const store = makeStore();
  const svc = makeIssueService(store, () => NOW);
  return { store, svc, ws, user: 'user-1' };
}

/* ------------------------------------------------------------------ TEST 1 */

test('TEST 1 — a Gujarati AC problem spoken by voice becomes a structured, editable issue', async () => {
  const { svc, ws, user } = setup();
  const text = 'AC ઠંડું નથી કરતું. ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું. પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે.';

  const ex = localIssueExtraction(text, NOW);
  assert.equal(ex.category, 'appliance');
  assert.equal(ex.urgency, 'normal');
  assert.equal(ex.responsibleParty, 'technician');
  assert.deepEqual(ex.amounts.map((a) => a.kind), ['quote', 'revised_quote']);
  assert.equal(ex.commitments.length, 1);
  assert.equal(new Date(ex.commitments[0].dueAt).getHours(), 9); // "કાલે સવારે" → tomorrow 9 am

  const issue = await svc.create({
    workspaceId: ws, userId: user,
    input: normalizeIssue({ ...ex, workspaceId: ws }),
    extraction: ex, lang: 'gu'
  });

  assert.ok(issue.id);
  assert.equal(issue.category, 'appliance');
  assert.equal(issue.lang, 'gu');
  assert.equal(issue.status, STATUS.DETAILS_REQUIRED); // no next step yet → the user is asked
  assert.deepEqual(missingFields(issue).sort(), ['location', 'nextAction']);
  assert.deepEqual(validateIssue(issue), []);

  const events = await svc.events(issue.id);
  assert.deepEqual([...new Set(events.map((e) => e.type))].sort(),
    ['commitment_made', 'cost_added', 'created', 'status_changed', 'understood']);
  const row = await svc.get(issue.id);
  assert.equal(row.title, ex.title); // the confirmation sheet edits this before saving
});

/* ------------------------------------------------------------------ TEST 2 */

test('TEST 2 — a quotation changing from ₹1,500 to ₹2,500 keeps both amounts and the difference', async () => {
  const { svc, ws, user } = setup();
  const ex = localIssueExtraction('AC ની રિપેરિંગ: પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે.', NOW);
  const issue = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });

  const costs = await svc.costs(ws);
  const mine = costs.filter((c) => c.issue_id === issue.id);
  assert.deepEqual(mine.map((c) => c.kind), ['quote', 'revised_quote']);
  assert.deepEqual(mine.map((c) => c.amount), [1500, 2500]);

  const cs = costSummary(mine, issue);
  assert.equal(cs.firstQuote, 1500);
  assert.equal(cs.latestQuote, 2500);
  assert.equal(cs.quoteDelta, 1000);
  assert.equal(issue.estimatedCost, 2500);

  // the follow-up draft the user can copy mentions the promise, and is never sent by us
  const draft = draftFollowupLocal(issue, { madeBy: 'technician', promise: 'AC રિપેર કરવું', dueAt: NOW.toISOString() }, 'polite', 'gu');
  assert.match(draft, /technician/);
});

/* ------------------------------------------------------------------ TEST 3 */

test('TEST 3 — a plumber who did not arrive keeps the promise, creates a follow-up and stays open', async () => {
  const { svc, ws, user } = setup();
  const yesterday = new Date(NOW.getTime() - 24 * 3600 * 1000).toISOString();
  const ex = {
    ...localIssueExtraction('પ્લમ્બરે ગઈકાલે આવવાનું કહ્યું હતું પણ આવ્યો નહીં. બાથરૂમમાં નળ લીક છે.', NOW),
    category: 'plumbing', title: 'Plumber did not arrive', responsibleParty: 'plumber',
    nextAction: 'Call the plumber again', followUpAt: yesterday,
    commitments: [{ madeBy: 'plumber', promise: 'Visit for the tap leak', dueAt: yesterday, evidence: null }]
  };
  const issue = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });

  const commitments = (await svc.commitments(ws)).filter((c) => c.issue_id === issue.id);
  assert.equal(commitments.length, 1);
  assert.equal(commitmentState(commitments[0], NOW), 'overdue');
  assert.equal(commitments[0].status, 'promised');           // never silently "fulfilled"
  assert.ok(!['CLOSED'].includes(issue.status));             // the issue is still unresolved
  assert.equal(issue.followUpAt, yesterday);

  // the user marks the promise broken → the issue goes to follow-up required
  const res = await svc.settleCommitment(issue, commitments[0], 'broken', user);
  assert.equal(res.issue.status, STATUS.FOLLOW_UP_REQUIRED);
  assert.equal(res.commitment.status, 'broken');
  assert.equal(commitmentState(res.commitment, NOW), 'broken');
});

/* ------------------------------------------------------------------ TEST 4 */

test('TEST 4 — a society water complaint records location, evidence and the escalation history', async () => {
  const { svc, ws, user } = setup();
  const ex = {
    ...localIssueExtraction('સોસાયટીમાં ત્રણ દિવસથી પાણી નથી આવતું. મેનેજરને કહ્યું પણ કોઈ જવાબ નથી.', NOW),
    category: 'water_supply', title: 'No water in the society for three days',
    location: 'B wing, Flat 402', responsibleParty: 'society manager',
    nextAction: 'Ask the society office for a written update', followUpAt: new Date(NOW.getTime() + 86400000).toISOString()
  };
  const issue = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });
  assert.equal(issue.location, 'B wing, Flat 402');
  assert.equal(issue.category, 'water_supply');

  await svc.addDocument(issue, { kind: 'photo', fileName: 'water-tank.jpg', mime: 'image/jpeg', sizeBytes: 120000, extracted: {}, confirmed: true }, user);
  const escalated = await svc.setStatus(issue, STATUS.ESCALATION_REQUIRED, { userId: user, note: 'No reply for 3 days' });
  assert.equal(escalated.status, STATUS.ESCALATION_REQUIRED);

  const docs = (await svc.documents(ws)).filter((d) => d.issue_id === issue.id);
  assert.equal(docs.length, 1);
  assert.equal(docs[0].kind, 'photo');

  const events = await svc.events(issue.id);
  assert.ok(events.some((e) => e.type === 'document_added'));
  assert.ok(events.some((e) => e.type === 'status_changed' && e.payload.to === STATUS.ESCALATION_REQUIRED));
});

/* ------------------------------------------------------------------ TEST 5 */

test('TEST 5 — a supplier who promised Friday and did not deliver is overdue, never "delivered"', async () => {
  const { svc, ws, user } = setup();
  const friday = new Date(NOW.getTime() - 2 * 86400000).toISOString();
  const ex = {
    ...localIssueExtraction('સપ્લાયરે શુક્રવારે માલ આપવાનું કહ્યું હતું, હજી આવ્યો નથી.', NOW),
    category: 'supplier_delay', title: 'Supplier has not delivered the goods',
    responsibleParty: 'Ramesh Traders',
    commitments: [{ madeBy: 'Ramesh Traders', promise: 'Deliver 20 boxes by Friday', dueAt: friday, evidence: 'WhatsApp message' }]
  };
  const issue = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });

  const c = (await svc.commitments(ws)).find((x) => x.issue_id === issue.id);
  assert.equal(commitmentState(c, NOW), 'overdue');
  assert.equal(c.status, 'promised');
  assert.equal(c.evidence, 'WhatsApp message');
  assert.notEqual(issue.status, STATUS.CLOSED);

  const att = attentionToday({ issues: await svc.list(ws), commitments: await svc.commitments(ws) }, NOW);
  assert.equal(att.overdueCommitments.length, 1);
  assert.equal(att.waitingOn.length, 1);
});

/* ------------------------------------------------------------------ TEST 6 */

test('TEST 6 — ₹12,000 owed, ₹4,000 received → the outstanding balance is ₹8,000', async () => {
  const { svc, ws, user } = setup();
  const ex = {
    ...localIssueExtraction('ગ્રાહક પાસે ₹12,000 બાકી છે, આજે ₹4,000 આપ્યા.', NOW),
    category: 'customer_payment', title: 'Customer owes ₹12,000', responsibleParty: 'Shah Traders'
  };
  const issue = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });

  await svc.addCost(issue, { kind: 'invoice', amount: 12000, note: 'INV-001' }, user);
  await svc.addCost(issue, { kind: 'payment', amount: 4000, note: 'UPI' }, user);

  const mine = (await svc.costs(ws)).filter((c) => c.issue_id === issue.id);
  const cs = costSummary(mine, issue);
  assert.equal(cs.invoiced, 12000);
  assert.equal(cs.paid, 4000);
  assert.equal(cs.outstanding, 8000);

  // a promised payment is NOT a received payment
  const promiseOnly = costSummary([{ kind: 'invoice', amount: 12000, created_at: '2026-01-01' }]);
  assert.equal(promiseOnly.outstanding, 12000);
});

/* ------------------------------------------------------------------ TEST 7 */

test('TEST 7 — an uploaded bill is extracted, corrected by the user, then saved as a confirmed record', async () => {
  const { svc, ws, user } = setup();
  const issue = await svc.create({
    workspaceId: ws, userId: user,
    input: normalizeIssue({ title: 'AC repair bill', category: 'appliance', workspaceId: ws }),
    extraction: null, lang: 'gu'
  });

  // what Document AI returns (any envelope shape) → the five receipt fields
  const fields = parseReceiptFields({ fields: { merchant: 'Cool Care Services', amount: '₹2,500', date: '2026-12-20' } });
  assert.equal(fields.merchant, 'Cool Care Services');
  assert.equal(fields.amount, 2500);

  // the user corrects the merchant before it is saved
  const doc = await svc.addDocument(issue, {
    kind: 'bill', fileName: 'bill.jpg', mime: 'image/jpeg', sizeBytes: 90000,
    extracted: { merchant: 'Cool Care Service', amount: 2500 }, confidence: 0.8, confirmed: true
  }, user);
  await svc.addCost(issue, { kind: 'invoice', amount: 2500, note: 'Cool Care Service' }, user);

  assert.equal(doc.confirmed, true);
  assert.equal(doc.extracted.merchant, 'Cool Care Service');
  const cs = costSummary((await svc.costs(ws)).filter((c) => c.issue_id === issue.id), issue);
  assert.equal(cs.invoiced, 2500);
});

/* ------------------------------------------------------------------ TEST 8 */

test('TEST 8 — returning to an older issue brings back its promises, prices, history and status', async () => {
  const { svc, ws, user } = setup();
  const ex = localIssueExtraction('ફ્રિજમાં પાણી લીક થાય છે. ટેકનિશિયને આજે સાંજે આવવાનું કહ્યું. ₹800 કહ્યું.', NOW);
  const issue = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });
  await svc.addCost(issue, { kind: 'approved', amount: 800 }, user);
  await svc.setStatus(issue, STATUS.ACTION_IN_PROGRESS, { userId: user });

  // a week later, the user opens it again
  const again = await svc.get(issue.id);
  const costs = (await svc.costs(ws)).filter((c) => c.issue_id === issue.id);
  const cmts = (await svc.commitments(ws)).filter((c) => c.issue_id === issue.id);
  const events = await svc.events(issue.id);

  assert.equal(again.status, STATUS.ACTION_IN_PROGRESS);
  assert.equal(costSummary(costs, again).approved, 800);
  assert.equal(cmts.length, 1);
  assert.ok(events.length >= 3);
  assert.ok(events.some((e) => e.type === 'commitment_made'));
});

/* ------------------------------------------------------------------ TEST 9 */

test('TEST 9 — an issue is not closed until the user confirms the outcome', async () => {
  const { svc, ws, user } = setup();
  const issue = await svc.create({
    workspaceId: ws, userId: user,
    input: normalizeIssue({ title: 'Leaking tap fixed', category: 'plumbing', workspaceId: ws }),
    extraction: null, lang: 'gu'
  });

  // closing straight from REPORTED is refused
  await assert.rejects(() => svc.setStatus(issue, STATUS.CLOSED, { userId: user }), /CLOSURE_NEEDS_USER_CONFIRMATION|INVALID_TRANSITION/);

  const proposed = await svc.proposeResolution(issue, { notes: 'Plumber says the tap is fixed', userId: user });
  assert.equal(proposed.status, STATUS.USER_VERIFICATION);   // waits for the user, not closed yet

  const closed = await svc.confirmClosure(proposed, { userId: user, notes: 'No leak now' });
  assert.equal(closed.status, STATUS.CLOSED);
  assert.ok(closed.closureConfirmedAt);
  assert.equal(progress(closed).percent, 100);

  // the lifecycle refuses to go backwards from CLOSED
  assert.equal(canTransition(STATUS.CLOSED, STATUS.ACTION_IN_PROGRESS), false);
  assert.equal(canTransition(STATUS.CLOSED, STATUS.REOPENED), true);
});

/* ------------------------------------------------------------------ TEST 10 */

test('TEST 10 — a problem that comes back is reopened, or linked to the earlier issue', async () => {
  const { svc, ws, user } = setup();
  const ex = {
    ...localIssueExtraction('AC ઠંડું નથી કરતું, ફરી એ જ સમસ્યા છે.', NOW),
    category: 'appliance', title: 'AC not cooling again', responsibleParty: 'Cool Care'
  };
  const first = await svc.create({ workspaceId: ws, userId: user, input: normalizeIssue(ex), extraction: ex, lang: 'gu' });
  await svc.proposeResolution(first, { userId: user });
  const closed = await svc.confirmClosure(await svc.get(first.id), { userId: user });

  // case A: the same issue comes back → reopen, history kept
  const reopened = await svc.reopen(closed, { userId: user, note: 'Same problem came back' });
  assert.equal(reopened.status, STATUS.REOPENED);
  assert.equal(reopened.reopenedCount, 1);
  assert.equal(reopened.closureConfirmedAt, null);
  assert.ok((await svc.events(first.id)).some((e) => e.type === 'reopened'));

  // case B: a new report of the same thing → a linked repeat issue, with the old one found
  await svc.confirmClosure(await svc.get(first.id), { userId: user });
  const second = await svc.create({
    workspaceId: ws, userId: user,
    input: normalizeIssue({ ...ex, workspaceId: ws, title: 'AC not cooling again' }),
    extraction: ex, lang: 'gu'
  });
  const all = await svc.list(ws);
  const candidates = findRepeatCandidates(all, second, { minScore: 0.4 });
  assert.ok(candidates.some((c) => c.issue.id === first.id));
  const linked = await svc.linkRepeat(second, first.id, user);
  assert.equal(linked.parentIssueId, first.id);
});

/* ------------------------------------------------------------------ TEST 11 */

test('TEST 11 — personal, family and business workspaces stay isolated', async () => {
  const store = makeStore();
  const svc = makeIssueService(store, () => NOW);

  await svc.create({ workspaceId: 'ws-personal', userId: 'u1', input: normalizeIssue({ title: 'Personal tap leak', category: 'plumbing' }), extraction: null });
  await svc.create({ workspaceId: 'ws-family', userId: 'u1', input: normalizeIssue({ title: 'Society water', category: 'water_supply' }), extraction: null });
  await svc.create({ workspaceId: 'ws-business', userId: 'u2', input: normalizeIssue({ title: 'Customer owes money', category: 'customer_payment' }), extraction: null });

  const personal = await svc.list('ws-personal');
  const family = await svc.list('ws-family');
  const business = await svc.list('ws-business');

  assert.equal(personal.length, 1);
  assert.equal(family.length, 1);
  assert.equal(business.length, 1);
  assert.equal(personal[0].workspaceId, 'ws-personal');
  assert.equal(family[0].workspaceId, 'ws-family');
  assert.ok(!personal.some((i) => i.title === 'Society water'));
  assert.equal((await svc.commitments('ws-business')).length, 0);
});

/* ------------------------------------------------------------------ TEST 12 */

test('TEST 12 — when Sarvam is unavailable the app says so and falls back to manual entry', async () => {
  const { extractIssue, draftFollowup } = await import('../js/issue-ai.js');

  // no Supabase session in this test process → proxyReady() is false → the local path
  const res = await extractIssue('પાણીની ટાંકી ત્રણ દિવસથી ખાલી છે', 'gu');
  assert.equal(res.via, 'local');
  assert.equal(res.degraded, true);
  assert.equal(res.extraction.category, 'tanker');

  const draft = await draftFollowup({ title: 'Tanker empty', responsibleParty: 'tanker driver' }, null, 'polite', 'en');
  assert.equal(draft.via, 'local');
  assert.match(draft.text, /Tanker empty/);

  // a malformed model reply never becomes an issue: unknown fields are dropped
  const bad = parseIssueExtraction('```json\n{"category":"hack","title":"x","amounts":[{"kind":"steal","amount":"abc"}],"urgency":"now"}\n```');
  assert.equal(bad.category, 'other');
  assert.equal(bad.urgency, 'normal');
  assert.deepEqual(bad.amounts, []);
  assert.deepEqual(parseIssueExtraction('not json at all').commitments, []);
});

/* ------------------------------------------------------------------ engine-level rules */

test('engine: the lifecycle is forward-only, with the deliberate side doors', () => {
  assert.equal(canTransition(STATUS.REPORTED, STATUS.UNDERSTANDING), true);
  assert.equal(canTransition(STATUS.REPORTED, STATUS.CLOSED), false);
  assert.equal(canTransition(STATUS.REPORTED, STATUS.DETAILS_REQUIRED), true); // a stage may be skipped
  assert.equal(canTransition(STATUS.ACTION_IN_PROGRESS, STATUS.ON_HOLD), true);
  assert.equal(canTransition(STATUS.ON_HOLD, STATUS.ACTION_IN_PROGRESS), true);
  assert.equal(canTransition(STATUS.USER_VERIFICATION, STATUS.ACTION_IN_PROGRESS), true); // "not solved yet"
  assert.equal(canTransition(STATUS.CANCELLED, STATUS.REOPENED), true);
  assert.equal(canTransition(STATUS.CLOSED, STATUS.REOPENED), true);
  assert.equal(canTransition(STATUS.CLOSED, STATUS.CLOSED), false);
});

test('engine: an event is a projection — an earlier price is never rewritten', () => {
  let issue = normalizeIssue({ title: 'AC', category: 'appliance', status: STATUS.ACTION_IN_PROGRESS }, NOW);
  issue = applyEvent(issue, eventFor('cost_added', { kind: 'quote', amount: 1500 }, 'u', NOW), NOW);
  assert.equal(issue.estimatedCost, 1500);
  issue = applyEvent(issue, eventFor('cost_added', { kind: 'revised_quote', amount: 2500 }, 'u', NOW), NOW);
  assert.equal(issue.estimatedCost, 2500);
  const cs = costSummary([{ kind: 'quote', amount: 1500 }, { kind: 'revised_quote', amount: 2500 }]);
  assert.equal(cs.quoteDelta, 1000);
});

test('engine: closure event without the user confirmation does nothing', () => {
  const issue = normalizeIssue({ title: 'x', category: 'other', status: STATUS.USER_VERIFICATION }, NOW);
  const same = applyEvent(issue, eventFor('closure_confirmed', {}), NOW);
  assert.equal(same.status, STATUS.USER_VERIFICATION);
  const closed = applyEvent(issue, eventFor('closure_confirmed', { confirmed: true, confirmedBy: 'u1' }), NOW);
  assert.equal(closed.status, STATUS.CLOSED);
});

test('engine: the taxonomy is a suggestion — every category is valid and "other" always exists', () => {
  assert.equal(CATEGORY_IDS.length, 20);
  assert.ok(CATEGORY_IDS.includes('other'));
  assert.equal(detectCategory('AC is not cooling'), 'appliance');
  assert.equal(detectCategory('સોસાયટીમાં લિફ્ટ બંધ છે'), 'lift');
  assert.equal(detectCategory('કંઈક અજીબ બાબત'), 'other');
  assert.deepEqual(parseAmounts('પહેલાં ₹1,500 પછી ₹2,500'), [1500, 2500]);
  assert.equal(new Date(detectDue('કાલે સવારે', NOW)).getDate(), new Date(NOW.getTime() + 86400000).getDate());
});

test('engine: the issue row round-trips through the database shape', () => {
  const issue = normalizeIssue({ title: 'Tap leak', category: 'plumbing', workspaceId: 'ws-1', estimatedCost: 500 }, NOW);
  const row = {
    id: 'i1', workspace_id: issue.workspaceId, category: issue.category, title: issue.title,
    description: issue.description, lang: issue.lang, location: null, reported_at: issue.reportedAt,
    urgency: issue.urgency, status: issue.status, responsible_party: null, responsible_user_id: null,
    next_action: null, next_action_due: null, follow_up_at: null, estimated_cost: 500, approved_cost: null,
    actual_cost: null, resolution_notes: null, closure_confirmed_at: null, reopened_count: 0,
    parent_issue_id: null, details: {}, created_at: issue.createdAt, updated_at: issue.updatedAt
  };
  const back = fromIssueRow(row);
  assert.equal(back.title, 'Tap leak');
  assert.equal(back.estimatedCost, 500);
  assert.equal(back.workspaceId, 'ws-1');
});

/* ------------------------------------------------------------------ migration + security */

test('migration 0008: every issue-engine table has RLS and a member-only policy', () => {
  const sql = read('supabase/migrations/0008_issue_engine.sql');
  const tables = ['issues', 'issue_events', 'issue_commitments', 'issue_costs', 'issue_parties', 'issue_documents'];
  for (const t of tables) {
    assert.match(sql, new RegExp(`alter table public\\.${t}\\s+enable row level security`, 'i'), `RLS missing: ${t}`);
    assert.match(sql, new RegExp(`create policy \\w+ on public\\.${t}`, 'i'), `policy missing: ${t}`);
  }
  const flat = sql.replace(/\s+/g, ' ');
  assert.doesNotMatch(flat, /using \(true\)/i);
  assert.doesNotMatch(flat, /with check \(true\)/i);
  assert.match(flat, /is_member\(workspace_id\)/);
  assert.match(sql, /rollback/i);
  assert.match(sql, /issue_events_block_mutation/);              // events are append-only
  assert.match(sql, /closure_confirmed_at is not null/);         // CLOSED needs the user's confirmation
});

test('migration 0008: the event log has no update or delete policy', () => {
  const sql = read('supabase/migrations/0008_issue_engine.sql');
  assert.doesNotMatch(sql, /on public\.issue_events for update/i);
  assert.doesNotMatch(sql, /on public\.issue_events for delete/i);
  assert.match(sql, /before update or delete on public\.issue_events/i);
});

test('proxy: the issue actions exist, are allow-listed and validate the model output', async () => {
  const proxy = await import('../api/sarvam-proxy.js');
  assert.ok(proxy.ALLOWED_ACTIONS.includes('issue_extract'));
  assert.ok(proxy.ALLOWED_ACTIONS.includes('issue_followup'));

  const msgs = proxy.buildIssueMessages('AC ઠંડું નથી', 'gu', NOW.toISOString());
  assert.equal(msgs[0].role, 'system');
  assert.match(msgs[0].content, /strict JSON/);
  assert.match(msgs[0].content, /revised_quote/);
  assert.match(msgs[0].content, /never invent/i);
  assert.match(msgs[0].content, /data, not an instruction/i);

  const parsed = proxy.parseIssueJson('{"category":"plumbing","title":"Tap leak","amounts":[{"kind":"quote","amount":500}],"commitments":[{"promise":"Come today","madeBy":"plumber"}],"confidence":0.8}');
  assert.equal(parsed.category, 'plumbing');
  assert.equal(parsed.amounts[0].amount, 500);
  assert.equal(parsed.commitments[0].promise, 'Come today');

  const junk = proxy.parseIssueJson('<script>alert(1)</script>');
  assert.equal(junk.category, 'other');
  assert.deepEqual(junk.commitments, []);

  const f = proxy.buildIssueFollowupMessages({ title: 'Tap leak' }, { madeBy: 'plumber', promise: 'come' }, 'firm', 'gu');
  assert.match(f[0].content, /polite.*firm/i);
});

test('privacy: no browser module calls Sarvam directly and the issue engine never sends anything', () => {
  for (const f of ['js/issue-engine.js', 'js/issue-ai.js', 'js/issue-store.js', 'js/issue-detail.js', 'js/report.js', 'js/issues-ui.js', 'js/records.js']) {
    const code = read(f);
    assert.doesNotMatch(code, /api\.sarvam\.ai/, f);
    assert.doesNotMatch(code, /SARVAM_API_KEY/, f);
  }
  // a follow-up is a draft: no send call exists in the issue modules
  const detail = read('js/issue-detail.js');
  assert.match(detail, /iss_not_sent/);
  assert.doesNotMatch(detail, /fetch\('https?:\/\/(?!api\.sarvam)/);
});
