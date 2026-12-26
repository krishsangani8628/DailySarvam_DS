/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — the universal issue engine.
//
// One everyday ISSUE is the product's central unit: home repairs, society
// complaints, small-business commitments and any new problem type all use the
// same record, the same lifecycle and the same event history. Specialised
// fields live in issue.details (a typed extension), so a new problem category
// never needs a new workflow.
//
// Pure functions only: no DOM, no network, no storage. Everything here is
// covered by tests/issue-engine.test.js and can be reused by the UI, the
// proxy and the tests alike.

/* ------------------------------------------------------------------ vocabulary */

// The taxonomy is a suggestion the AI may make and the user may correct —
// never a wall the user cannot pass ('other' always stays available).
export const CATEGORIES = [
  { id: 'home_repair', domain: 'home', labelKey: 'cx_home_repair' },
  { id: 'plumbing', domain: 'home', labelKey: 'cx_plumbing' },
  { id: 'electrical', domain: 'home', labelKey: 'cx_electrical' },
  { id: 'appliance', domain: 'home', labelKey: 'cx_appliance' },
  { id: 'household_help', domain: 'home', labelKey: 'cx_household_help' },
  { id: 'water_supply', domain: 'society', labelKey: 'cx_water_supply' },
  { id: 'tanker', domain: 'society', labelKey: 'cx_tanker' },
  { id: 'society_complaint', domain: 'society', labelKey: 'cx_society_complaint' },
  { id: 'garbage', domain: 'society', labelKey: 'cx_garbage' },
  { id: 'lift', domain: 'society', labelKey: 'cx_lift' },
  { id: 'supplier_delay', domain: 'business', labelKey: 'cx_supplier_delay' },
  { id: 'customer_payment', domain: 'business', labelKey: 'cx_customer_payment' },
  { id: 'customer_complaint', domain: 'business', labelKey: 'cx_customer_complaint' },
  { id: 'delivery', domain: 'business', labelKey: 'cx_delivery' },
  { id: 'billing', domain: 'business', labelKey: 'cx_billing' },
  { id: 'document', domain: 'other', labelKey: 'cx_document' },
  { id: 'appointment', domain: 'other', labelKey: 'cx_appointment' },
  { id: 'rent', domain: 'other', labelKey: 'cx_rent' },
  { id: 'utility_bill', domain: 'other', labelKey: 'cx_utility_bill' },
  { id: 'other', domain: 'other', labelKey: 'cx_other' }
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}
export function domainOf(id) { return categoryOf(id).domain; }

// Lifecycle (spec §5). Not every issue visits every stage.
export const STATUS = {
  REPORTED: 'REPORTED',
  UNDERSTANDING: 'UNDERSTANDING',
  DETAILS_REQUIRED: 'DETAILS_REQUIRED',
  NEXT_ACTION_IDENTIFIED: 'NEXT_ACTION_IDENTIFIED',
  RESPONSIBILITY_ASSIGNED: 'RESPONSIBILITY_ASSIGNED',
  COMMITMENT_RECORDED: 'COMMITMENT_RECORDED',
  ACTION_IN_PROGRESS: 'ACTION_IN_PROGRESS',
  FOLLOW_UP_REQUIRED: 'FOLLOW_UP_REQUIRED',
  RESOLUTION_PROPOSED: 'RESOLUTION_PROPOSED',
  USER_VERIFICATION: 'USER_VERIFICATION',
  CLOSED: 'CLOSED',
  ON_HOLD: 'ON_HOLD',
  DISPUTED: 'DISPUTED',
  ESCALATION_REQUIRED: 'ESCALATION_REQUIRED',
  REOPENED: 'REOPENED',
  CANCELLED: 'CANCELLED'
};

// The forward spine of the lifecycle, in order.
export const LINEAR = [
  STATUS.REPORTED, STATUS.UNDERSTANDING, STATUS.DETAILS_REQUIRED, STATUS.NEXT_ACTION_IDENTIFIED,
  STATUS.RESPONSIBILITY_ASSIGNED, STATUS.COMMITMENT_RECORDED, STATUS.ACTION_IN_PROGRESS,
  STATUS.FOLLOW_UP_REQUIRED, STATUS.RESOLUTION_PROPOSED, STATUS.USER_VERIFICATION, STATUS.CLOSED
];

export const SIDE_STATES = [
  STATUS.ON_HOLD, STATUS.DISPUTED, STATUS.ESCALATION_REQUIRED, STATUS.REOPENED, STATUS.CANCELLED
];

export const ALL_STATUSES = [...LINEAR, ...SIDE_STATES];
export const TERMINAL = [STATUS.CLOSED, STATUS.CANCELLED];
export const OPEN = ALL_STATUSES.filter((s) => !TERMINAL.includes(s));

export const URGENCY = ['low', 'normal', 'high', 'urgent'];
export const COST_KINDS = ['quote', 'revised_quote', 'approved', 'invoice', 'payment', 'refund'];
export const COMMITMENT_STATUS = ['promised', 'fulfilled', 'broken', 'cancelled'];
export const EVENT_TYPES = [
  'created', 'understood', 'status_changed', 'details_added', 'next_action_set',
  'responsibility_assigned', 'commitment_made', 'commitment_fulfilled', 'commitment_broken',
  'cost_added', 'document_added', 'message_drafted', 'message_marked_sent', 'resolution_proposed',
  'closure_confirmed', 'reopened', 'escalated', 'note_added'
];

export function isOpen(status) { return OPEN.includes(status); }
export function isTerminal(status) { return TERMINAL.includes(status); }

/* ------------------------------------------------------------------ transitions */

// Forward-only on the spine (a stage may be skipped when the problem does not
// need it), with the deliberate side doors: hold, dispute, escalate, cancel,
// reopen. A closed issue may only be reopened — never edited back into progress.
export function canTransition(from, to) {
  if (!ALL_STATUSES.includes(from) || !ALL_STATUSES.includes(to)) return false;
  if (from === to) return false;
  if (from === STATUS.CLOSED) return to === STATUS.REOPENED;
  if (from === STATUS.CANCELLED) return to === STATUS.REOPENED;
  if (to === STATUS.REOPENED) return from === STATUS.CLOSED || from === STATUS.CANCELLED;
  if (to === STATUS.CANCELLED || to === STATUS.ON_HOLD || to === STATUS.DISPUTED || to === STATUS.ESCALATION_REQUIRED) {
    return !TERMINAL.includes(from);
  }
  if (from === STATUS.ON_HOLD || from === STATUS.DISPUTED || from === STATUS.ESCALATION_REQUIRED) {
    // coming back from a side state: any open stage
    return to !== STATUS.CLOSED && to !== STATUS.CANCELLED;
  }
  if (from === STATUS.REOPENED) return to !== STATUS.CLOSED && to !== STATUS.CANCELLED;
  // CLOSED is reached only from the verification stage — never by skipping ahead
  if (to === STATUS.CLOSED) return from === STATUS.USER_VERIFICATION || from === STATUS.RESOLUTION_PROPOSED;
  const a = LINEAR.indexOf(from);
  const b = LINEAR.indexOf(to);
  if (a === -1 || b === -1) return false;
  if (b >= a) return true;
  // the user may always send work back to "in progress" / "follow up" when a
  // proposed resolution turns out not to be a resolution
  return to === STATUS.ACTION_IN_PROGRESS || to === STATUS.FOLLOW_UP_REQUIRED;
}

/* ------------------------------------------------------------------ records */

function nowIso(now) { return (now instanceof Date ? now : new Date(now || Date.now())).toISOString(); }
function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
export function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

// A new issue with every field the universal engine requires, defaulted.
export function normalizeIssue(input = {}, now = new Date()) {
  const cat = CATEGORY_IDS.includes(input.category) ? input.category : 'other';
  const status = ALL_STATUSES.includes(input.status) ? input.status : STATUS.REPORTED;
  return {
    id: input.id || null,
    workspaceId: input.workspaceId || input.workspace_id || null,
    ownerId: input.ownerId || input.owner_id || null,
    category: cat,
    title: String(input.title || '').trim().slice(0, 200),
    description: String(input.description || '').trim().slice(0, 4000),
    lang: String(input.lang || 'gu').slice(0, 5),
    location: String(input.location || '').trim().slice(0, 200) || null,
    reportedAt: input.reportedAt || input.reported_at || nowIso(now),
    urgency: URGENCY.includes(input.urgency) ? input.urgency : 'normal',
    status,
    responsibleParty: String(input.responsibleParty || input.responsible_party || '').trim().slice(0, 160) || null,
    responsibleUserId: input.responsibleUserId || input.responsible_user_id || null,
    nextAction: String(input.nextAction || input.next_action || '').trim().slice(0, 400) || null,
    nextActionDue: input.nextActionDue || input.next_action_due || null,
    followUpAt: input.followUpAt || input.follow_up_at || null,
    estimatedCost: num(input.estimatedCost ?? input.estimated_cost),
    approvedCost: num(input.approvedCost ?? input.approved_cost),
    actualCost: num(input.actualCost ?? input.actual_cost),
    currency: 'INR',
    resolutionNotes: input.resolutionNotes || input.resolution_notes || null,
    closureConfirmedAt: input.closureConfirmedAt || input.closure_confirmed_at || null,
    reopenedCount: Number(input.reopenedCount ?? input.reopened_count) || 0,
    parentIssueId: input.parentIssueId || input.parent_issue_id || null,
    details: input.details && typeof input.details === 'object' ? input.details : {},
    createdAt: input.createdAt || input.created_at || nowIso(now),
    updatedAt: input.updatedAt || input.updated_at || nowIso(now)
  };
}

// What is still missing before the issue can move forward. Returned as field
// names the UI turns into questions — never silently filled with a guess.
export function missingFields(issue) {
  const out = [];
  if (!issue.title || issue.title.trim().length < 2) out.push('title');
  if (!issue.responsibleParty && !issue.responsibleUserId) out.push('responsibleParty');
  if (!issue.nextAction) out.push('nextAction');
  if (!issue.followUpAt && !issue.nextActionDue) out.push('followUpAt');
  if (!issue.location && ['home', 'society'].includes(domainOf(issue.category))) out.push('location');
  return out;
}

export function validateIssue(issue) {
  const errors = [];
  if (!issue || typeof issue !== 'object') return ['issue'];
  if (!String(issue.title || '').trim()) errors.push('title');
  if (issue.title && String(issue.title).length > 200) errors.push('title_too_long');
  if (issue.category && !CATEGORY_IDS.includes(issue.category)) errors.push('category');
  if (issue.urgency && !URGENCY.includes(issue.urgency)) errors.push('urgency');
  if (issue.status && !ALL_STATUSES.includes(issue.status)) errors.push('status');
  for (const k of ['estimatedCost', 'approvedCost', 'actualCost']) {
    const v = num(issue[k]);
    if (v !== null && v < 0) errors.push(k);
  }
  return errors;
}

/* ------------------------------------------------------------------ events */

export function eventFor(type, payload = {}, actorId = null, now = new Date()) {
  return { type, payload: payload || {}, actorId, createdAt: nowIso(now) };
}

// The event history is append-only. This reducer is the projection: the issue
// row is what the events say it is, and an earlier promise or price is never
// rewritten by a later one (it is a new event with a new id).
export function applyEvent(issue, evt, now = new Date()) {
  const next = { ...issue, details: { ...(issue.details || {}) } };
  const p = (evt && evt.payload) || {};
  const stamp = nowIso(now);

  const move = (to, opts = {}) => {
    if (to === next.status) return;
    if (!canTransition(next.status, to)) {
      if (opts.force !== true) return;
    }
    next.status = to;
  };

  switch (evt && evt.type) {
    case 'created':
      break;
    case 'understood':
      if (p.category && CATEGORY_IDS.includes(p.category)) next.category = p.category;
      if (p.title) next.title = String(p.title).slice(0, 200);
      if (p.description) next.description = String(p.description).slice(0, 4000);
      if (URGENCY.includes(p.urgency)) next.urgency = p.urgency;
      if (p.location) next.location = String(p.location).slice(0, 200);
      move(STATUS.UNDERSTANDING);
      break;
    case 'details_added': {
      const f = p.fields || {};
      for (const k of ['location', 'responsibleParty', 'nextAction', 'nextActionDue', 'followUpAt',
        'resolutionNotes', 'title', 'description']) {
        if (f[k] !== undefined && f[k] !== null && f[k] !== '') next[k] = f[k];
      }
      if (URGENCY.includes(f.urgency)) next.urgency = f.urgency;
      if (CATEGORY_IDS.includes(f.category)) next.category = f.category;
      for (const k of ['estimatedCost', 'approvedCost', 'actualCost']) {
        if (f[k] !== undefined && f[k] !== null && f[k] !== '') next[k] = num(f[k]);
      }
      if (f.details && typeof f.details === 'object') Object.assign(next.details, f.details);
      if (next.status === STATUS.DETAILS_REQUIRED && missingFields(next).length === 0) move(STATUS.NEXT_ACTION_IDENTIFIED);
      break;
    }
    case 'next_action_set':
      if (p.nextAction) next.nextAction = String(p.nextAction).slice(0, 400);
      if (p.due) next.nextActionDue = p.due;
      move(STATUS.NEXT_ACTION_IDENTIFIED);
      break;
    case 'responsibility_assigned':
      if (p.party) next.responsibleParty = String(p.party).slice(0, 160);
      if (p.userId) next.responsibleUserId = p.userId;
      move(STATUS.RESPONSIBILITY_ASSIGNED);
      break;
    case 'commitment_made':
      if (p.due) next.followUpAt = p.due;
      move(STATUS.COMMITMENT_RECORDED);
      break;
    case 'commitment_fulfilled':
      move(STATUS.ACTION_IN_PROGRESS);
      break;
    case 'commitment_broken':
      if (p.followUpAt) next.followUpAt = p.followUpAt;
      move(STATUS.FOLLOW_UP_REQUIRED);
      break;
    case 'cost_added':
      if (p.kind === 'approved' && num(p.amount) !== null) next.approvedCost = num(p.amount);
      if (p.kind === 'invoice' && num(p.amount) !== null) next.actualCost = num(p.amount);
      if (p.kind === 'quote' && num(p.amount) !== null && next.estimatedCost === null) next.estimatedCost = num(p.amount);
      if (p.kind === 'revised_quote' && num(p.amount) !== null) next.estimatedCost = num(p.amount);
      break;
    case 'document_added':
      break;
    case 'message_drafted':
    case 'message_marked_sent':
    case 'note_added':
      break;
    case 'resolution_proposed':
      if (p.notes) next.resolutionNotes = String(p.notes).slice(0, 2000);
      move(STATUS.RESOLUTION_PROPOSED);
      move(STATUS.USER_VERIFICATION); // a proposed resolution always waits for the user
      break;
    case 'closure_confirmed':
      // the ONLY way to CLOSED: the user confirms the outcome
      if (p.confirmedBy || p.confirmed === true) {
        next.closureConfirmedAt = p.at || stamp;
        next.status = STATUS.CLOSED;
      }
      break;
    case 'reopened':
      next.status = STATUS.REOPENED;
      next.reopenedCount = (next.reopenedCount || 0) + 1;
      next.closureConfirmedAt = null;
      break;
    case 'escalated':
      move(STATUS.ESCALATION_REQUIRED);
      break;
    case 'status_changed':
      if (ALL_STATUSES.includes(p.to)) move(p.to, { force: p.force === true });
      break;
    default:
      break;
  }

  next.updatedAt = stamp;
  return next;
}

/* ------------------------------------------------------------------ commitments */

// A promise is not a reminder. "promised" with a past due date is OVERDUE —
// never silently "fulfilled", and never "received" because someone said so.
export function commitmentState(c, now = new Date()) {
  const st = c && c.status ? c.status : 'promised';
  if (st === 'fulfilled' || st === 'broken' || st === 'cancelled') return st;
  const due = c && (c.dueAt || c.due_at);
  if (due && new Date(due).getTime() < new Date(now).getTime()) return 'overdue';
  return 'promised';
}

export function isOverdueCommitment(c, now = new Date()) { return commitmentState(c, now) === 'overdue'; }

export function openCommitments(commitments = [], now = new Date()) {
  return commitments.filter((c) => ['promised', 'overdue'].includes(commitmentState(c, now)));
}

/* ------------------------------------------------------------------ costs */

export function costSummary(costs = [], issue = null) {
  const by = (k) => costs.filter((c) => c.kind === k)
    .slice().sort((a, b) => String(a.createdAt || a.created_at || '').localeCompare(String(b.createdAt || b.created_at || '')));
  const sum = (arr) => round2(arr.reduce((s, c) => s + (Number(c.amount) || 0), 0));

  const quotes = by('quote');
  const revised = by('revised_quote');
  const allQuotes = [...quotes, ...revised]
    .sort((a, b) => String(a.createdAt || a.created_at || '').localeCompare(String(b.createdAt || b.created_at || '')));
  const first = allQuotes.length ? Number(allQuotes[0].amount) : (issue ? num(issue.estimatedCost) : null);
  const latest = allQuotes.length ? Number(allQuotes[allQuotes.length - 1].amount) : first;
  const approved = sum(by('approved')) || (issue ? num(issue.approvedCost) : null);
  const invoiced = sum(by('invoice')) || (issue ? num(issue.actualCost) : null);
  const paid = sum(by('payment'));
  const refunded = sum(by('refund'));
  const outstanding = invoiced === null ? null : round2(Math.max(invoiced - paid - refunded, 0));

  return {
    quotes, revised, allQuotes,
    firstQuote: first === null ? null : round2(first),
    latestQuote: latest === null ? null : round2(latest),
    // positive = the price went UP after the first quotation
    quoteDelta: first === null || latest === null ? null : round2(latest - first),
    approved: approved === null ? null : round2(approved),
    invoiced: invoiced === null ? null : round2(invoiced),
    paid: round2(paid),
    refunded: round2(refunded),
    outstanding
  };
}

/* ------------------------------------------------------------------ repeat issues */

const STOP = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'has', 'not', 'was', 'were',
  'છે', 'અને', 'માટે', 'થી', 'માં', 'નથી', 'હતું', 'એક', 'કે', 'તો', 'પણ', 'आ', 'है', 'और', 'के', 'में', 'नहीं', 'था']);

function tokens(s) {
  return String(s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !STOP.has(w));
}

// "The same appliance develops the same problem again" — a repeat is detected
// from the earlier record, and the user decides whether to link, reopen or
// keep a new issue.
export function findRepeatCandidates(issues = [], candidate = {}, opts = {}) {
  const cid = candidate.id || null;
  const cat = candidate.category;
  const a = new Set(tokens(`${candidate.title || ''} ${candidate.description || ''}`));
  const min = opts.minScore ?? 0.34;
  const out = [];
  for (const it of issues) {
    if (!it || it.id === cid) continue;
    if (!TERMINAL.includes(it.status) && !opts.includeOpen) continue;
    const b = new Set(tokens(`${it.title || ''} ${it.description || ''}`));
    let overlap = 0;
    for (const w of a) if (b.has(w)) overlap += 1;
    const union = new Set([...a, ...b]).size || 1;
    const jaccard = overlap / union;
    const sameCategory = cat && it.category === cat;
    const sameParty = candidate.responsibleParty && it.responsibleParty
      && String(candidate.responsibleParty).toLowerCase() === String(it.responsibleParty).toLowerCase();
    const score = Math.min(1, jaccard + (sameCategory ? 0.25 : 0) + (sameParty ? 0.2 : 0));
    if (score >= min) out.push({ issue: it, score: round2(score), sameCategory: !!sameCategory });
  }
  return out.sort((x, y) => y.score - x.score);
}

/* ------------------------------------------------------------------ attention */

function dayKey(d) {
  const x = new Date(d);
  if (Number.isNaN(x.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
}

// The home screen answers one question: what needs attention today?
export function attentionToday({ issues = [], commitments = [] } = {}, now = new Date()) {
  const today = dayKey(now);
  const open = issues.filter((i) => isOpen(i.status));
  const dueToday = open.filter((i) => {
    const f = i.followUpAt || i.nextActionDue;
    return f && dayKey(f) === today;
  });
  const overdue = open.filter((i) => {
    const f = i.followUpAt || i.nextActionDue;
    return f && new Date(f).getTime() < now.getTime() && dayKey(f) !== today;
  });
  const overdueCommitments = commitments.filter((c) => commitmentState(c, now) === 'overdue');
  const waitingOn = open.filter((i) => commitments.some((c) => (c.issueId || c.issue_id) === i.id
    && ['promised', 'overdue'].includes(commitmentState(c, now))));
  const recentlyResolved = issues
    .filter((i) => i.status === STATUS.CLOSED)
    .sort((a, b) => String(b.closureConfirmedAt || b.updatedAt || '').localeCompare(String(a.closureConfirmedAt || a.updatedAt || '')))
    .slice(0, 5);
  return { dueToday, overdue, overdueCommitments, waitingOn, recentlyResolved, open };
}

/* ------------------------------------------------------------------ progress */

export function progress(issue) {
  const s = issue && issue.status;
  if (s === STATUS.CLOSED) return { stage: LINEAR.length, total: LINEAR.length, percent: 100 };
  if (s === STATUS.CANCELLED) return { stage: 0, total: LINEAR.length, percent: 0 };
  const i = LINEAR.indexOf(s);
  if (i >= 0) return { stage: i + 1, total: LINEAR.length, percent: Math.round(((i + 1) / LINEAR.length) * 100) };
  if (s === STATUS.REOPENED) return { stage: 1, total: LINEAR.length, percent: Math.round((1 / LINEAR.length) * 100) };
  return { stage: 1, total: LINEAR.length, percent: Math.round((1 / LINEAR.length) * 100) };
}

/* ------------------------------------------------------------------ follow-up drafts */

// A local draft is always available, even when the Sarvam call fails or the
// user is offline. It is a DRAFT: nothing is sent from here.
export function draftFollowupLocal(issue = {}, commitment = null, tone = 'polite', lang = 'en') {
  const who = (commitment && commitment.madeBy) || issue.responsibleParty || '';
  const what = (commitment && commitment.promise) || issue.nextAction || issue.title || '';
  const dueRaw = (commitment && commitment.dueAt) || issue.followUpAt || issue.nextActionDue || '';
  let due = '';
  if (dueRaw) {
    const d = new Date(dueRaw);
    due = Number.isNaN(d.getTime()) ? String(dueRaw) : d.toLocaleDateString(lang === 'gu' ? 'gu-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN',
      { day: 'numeric', month: 'short' });
  }
  const T = {
    gu: {
      polite: `નમસ્તે ${who || 'તમે'}, તમે ${due ? due + ' સુધીમાં ' : ''}${what} કહ્યું હતું, પણ હજી થયું નથી. કૃપા કરીને આજે જણાવો કે ક્યારે થશે. — ${issue.title || ''}`,
      firm: `નમસ્તે ${who || 'તમે'}, ${what} માટે ${due ? due + ' ની ' : ''}મુદત વીતી ગઈ છે. કૃપા કરીને આજે સ્પષ્ટ જણાવો, નહીં તો હું બીજો રસ્તો શોધવો પડશે. — ${issue.title || ''}`
    },
    hi: {
      polite: `नमस्ते ${who || 'आप'}, आपने ${due ? due + ' तक ' : ''}${what} कहा था, लेकिन अभी तक नहीं हुआ। कृपया आज बताएं कि कब होगा। — ${issue.title || ''}`,
      firm: `नमस्ते ${who || 'आप'}, ${what} की ${due ? due + ' की ' : ''}समय-सीमा बीत चुकी है। कृपया आज साफ बताएं, वरना मुझे दूसरा रास्ता देखना पड़ेगा। — ${issue.title || ''}`
    },
    en: {
      polite: `Hello ${who || 'there'}, you said ${what}${due ? ' by ' + due : ''} but it has not happened yet. Could you tell me today when it will be done? — ${issue.title || ''}`,
      firm: `Hello ${who || 'there'}, the deadline${due ? ' of ' + due : ''} for "${what}" has passed. Please confirm today, or I will have to look for another way. — ${issue.title || ''}`
    }
  };
  const table = T[lang] || T.en;
  return (table[tone] || table.polite).trim();
}

/* ------------------------------------------------------------------ shape for the DB */

// camelCase issue -> the snake_case row the migration expects.
export function toIssueRow(issue, extra = {}) {
  return {
    workspace_id: issue.workspaceId,
    owner_id: issue.ownerId || null,
    category: issue.category,
    title: issue.title,
    description: issue.description || null,
    lang: issue.lang || 'gu',
    location: issue.location || null,
    urgency: issue.urgency,
    status: issue.status,
    responsible_party: issue.responsibleParty || null,
    responsible_user_id: issue.responsibleUserId || null,
    next_action: issue.nextAction || null,
    next_action_due: issue.nextActionDue || null,
    follow_up_at: issue.followUpAt || null,
    estimated_cost: issue.estimatedCost,
    approved_cost: issue.approvedCost,
    actual_cost: issue.actualCost,
    currency: 'INR',
    resolution_notes: issue.resolutionNotes || null,
    closure_confirmed_at: issue.closureConfirmedAt || null,
    parent_issue_id: issue.parentIssueId || null,
    details: issue.details || {},
    created_by: extra.createdBy || null,
    ...extra
  };
}

export function fromIssueRow(row) {
  return normalizeIssue({
    id: row.id,
    workspaceId: row.workspace_id,
    ownerId: row.owner_id,
    category: row.category,
    title: row.title,
    description: row.description,
    lang: row.lang,
    location: row.location,
    reportedAt: row.reported_at,
    urgency: row.urgency,
    status: row.status,
    responsibleParty: row.responsible_party,
    responsibleUserId: row.responsible_user_id,
    nextAction: row.next_action,
    nextActionDue: row.next_action_due,
    followUpAt: row.follow_up_at,
    estimatedCost: row.estimated_cost,
    approvedCost: row.approved_cost,
    actualCost: row.actual_cost,
    resolutionNotes: row.resolution_notes,
    closureConfirmedAt: row.closure_confirmed_at,
    reopenedCount: row.reopened_count,
    parentIssueId: row.parent_issue_id,
    details: row.details,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });
}
