/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — issue store: the one place that writes to the issue engine.
//
// Every write follows the same rule: append an event to issue_events (immutable),
// then update the issue row to the projection that event produces. Nothing
// deletes an event, nothing rewrites an earlier promise or price, and an issue
// can only become CLOSED through the user's own confirmation.
//
// The store is injectable (makeIssueService(store)) so tests run without a
// database and without a browser.

import { db } from './supabase.js';
import {
  STATUS, normalizeIssue, fromIssueRow, toIssueRow, applyEvent, eventFor, canTransition,
  missingFields, costSummary, commitmentState, findRepeatCandidates, CATEGORY_IDS
} from './issue-engine.js';

function todayPlus(days, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export function makeIssueService(store, clock = () => new Date()) {
  const now = () => clock();

  const mapIssue = (row) => (row ? fromIssueRow(row) : null);

  async function appendEvent(issueId, evt) {
    const issueRow = await store.get(issueId);
    const issue = mapIssue(issueRow);
    const next = applyEvent(issue, evt, now());
    const patch = {
      status: next.status,
      title: next.title,
      description: next.description,
      category: next.category,
      urgency: next.urgency,
      location: next.location,
      responsible_party: next.responsibleParty,
      next_action: next.nextAction,
      next_action_due: next.nextActionDue,
      follow_up_at: next.followUpAt,
      estimated_cost: next.estimatedCost,
      approved_cost: next.approvedCost,
      actual_cost: next.actualCost,
      resolution_notes: next.resolutionNotes,
      closure_confirmed_at: next.closureConfirmedAt,
      reopened_count: next.reopenedCount,
      details: next.details
    };
    const saved = await store.update(issue.id, patch);
    await store.addEvent({
      issue_id: issue.id,
      workspace_id: issue.workspaceId,
      type: evt.type,
      actor_id: evt.actorId || null,
      payload: evt.payload || {}
    });
    return mapIssue(saved || { ...issueRow, ...patch });
  }

  return {
    mapIssue,

    async list(workspaceId) {
      const rows = await store.list(workspaceId);
      return (rows || []).map(mapIssue);
    },

    async get(id) {
      const row = await store.get(id);
      return mapIssue(row);
    },

    async events(issueId) { return (await store.listEvents(issueId)) || []; },
    async eventsByWorkspace(workspaceId) { return (await store.listEventsByWorkspace(workspaceId)) || []; },
    async commitments(workspaceId) { return (await store.listCommitments(workspaceId)) || []; },
    async costs(workspaceId) { return (await store.listCosts(workspaceId)) || []; },
    async documents(workspaceId) { return (await store.listDocuments(workspaceId)) || []; },

    // Create the issue record from what the user confirmed. The first event is
    // always "created"; the AI's reading is the second, and only as a suggestion
    // the user has already approved.
    async create({ workspaceId, userId, input, extraction = null, lang = 'gu' }) {
      const base = normalizeIssue({
        ...input,
        workspaceId,
        ownerId: userId,
        lang,
        status: STATUS.REPORTED
      }, now());
      const row = toIssueRow(base, { created_by: userId });
      delete row.id;
      const savedRow = await store.insert(row);
      let issue = mapIssue(savedRow);

      await store.addEvent({ issue_id: issue.id, workspace_id: workspaceId, type: 'created',
        actor_id: userId || null, payload: { title: issue.title, category: issue.category } });

      if (extraction) {
        issue = await appendEvent(issue.id, eventFor('understood', {
          category: extraction.category,
          title: extraction.title,
          description: extraction.description,
          urgency: extraction.urgency,
          location: extraction.location
        }, userId, now()));
      }

      // costs: each quote is its own row — a revised quote never overwrites the first
      let lastQuote = null; let approved = null; let invoiced = null;
      for (const a of (extraction && extraction.amounts) || []) {
        await store.addCost({
          issue_id: issue.id, workspace_id: workspaceId, kind: a.kind, amount: a.amount,
          currency: 'INR', note: a.note || null, recorded_by: userId || null
        });
        await store.addEvent({ issue_id: issue.id, workspace_id: workspaceId, type: 'cost_added',
          actor_id: userId || null, payload: { kind: a.kind, amount: a.amount } });
        if (a.kind === 'quote' || a.kind === 'revised_quote') lastQuote = a.amount;
        if (a.kind === 'approved') approved = a.amount;
        if (a.kind === 'invoice') invoiced = a.amount;
      }
      // commitments: what somebody promised, by when
      for (const c of (extraction && extraction.commitments) || []) {
        await store.addCommitment({
          issue_id: issue.id, workspace_id: workspaceId,
          made_by: c.madeBy || issue.responsibleParty || '—',
          promise: c.promise, due_at: c.dueAt || null, evidence: c.evidence || null,
          status: 'promised', created_by: userId || null
        });
        await store.addEvent({ issue_id: issue.id, workspace_id: workspaceId, type: 'commitment_made',
          actor_id: userId || null, payload: { madeBy: c.madeBy || issue.responsibleParty || null, promise: c.promise, dueAt: c.dueAt || null } });
      }
      // the row keeps the totals the cost rows add up to (the rows stay the source of truth)
      if (lastQuote !== null || approved !== null || invoiced !== null) {
        const totals = {};
        if (lastQuote !== null) totals.estimated_cost = lastQuote;
        if (approved !== null) totals.approved_cost = approved;
        if (invoiced !== null) totals.actual_cost = invoiced;
        await store.update(issue.id, totals);
        issue = { ...issue, estimatedCost: lastQuote ?? issue.estimatedCost,
          approvedCost: approved ?? issue.approvedCost, actualCost: invoiced ?? issue.actualCost };
      }
      // parties: people and organisations the user named
      for (const p of (extraction && extraction.parties) || []) {
        await store.addParty({
          issue_id: issue.id, workspace_id: workspaceId,
          name: p.name, role: p.role || null, phone: p.phone || null
        });
      }

      // where the issue stands now: what is still missing decides the stage
      const missing = missingFields(issue);
      if (missing.length) {
        issue = await appendEvent(issue.id, eventFor('status_changed', { to: STATUS.DETAILS_REQUIRED }, userId, now()));
      } else if (issue.nextAction) {
        issue = await appendEvent(issue.id, eventFor('next_action_set',
          { nextAction: issue.nextAction, due: issue.nextActionDue }, userId, now()));
      }
      return issue;
    },

    // Add a promise somebody made.
    async addCommitment(issue, { madeBy, promise, dueAt = null, evidence = null, fallbackPlan = null }, userId = null) {
      const row = await store.addCommitment({
        issue_id: issue.id, workspace_id: issue.workspaceId,
        made_by: madeBy || issue.responsibleParty || '—', promise,
        due_at: dueAt, evidence, fallback_plan: fallbackPlan,
        status: 'promised', created_by: userId
      });
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'commitment_made',
        actor_id: userId, payload: { madeBy: madeBy || issue.responsibleParty, promise, dueAt } });
      const refreshed = await this.get(issue.id);
      const next = applyEvent(refreshed, eventFor('commitment_made', { due: dueAt }, userId, now()), now());
      const saved = await store.update(issue.id, {
        status: next.status, follow_up_at: next.followUpAt
      });
      return { commitment: row, issue: mapIssue(saved || { ...issue, status: next.status }) };
    },

    // Mark a promise kept or broken. A broken promise stays on the record and
    // the issue goes back to "follow-up required" — it is never closed by this.
    async settleCommitment(issue, commitment, outcome, userId = null) {
      const status = outcome === 'fulfilled' ? 'fulfilled' : (outcome === 'cancelled' ? 'cancelled' : 'broken');
      const row = await store.updateCommitment(commitment.id, {
        status, fulfilled_at: status === 'fulfilled' ? now().toISOString() : null
      });
      const evt = status === 'fulfilled' ? 'commitment_fulfilled' : 'commitment_broken';
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: evt,
        actor_id: userId, payload: { commitmentId: commitment.id, promise: commitment.promise || commitment.promise_text } });
      const refreshed = await this.get(issue.id);
      const next = applyEvent(refreshed, eventFor(evt, {}, userId, now()), now());
      const saved = await store.update(issue.id, { status: next.status });
      return { commitment: row, issue: mapIssue(saved || { ...issue, status: next.status }) };
    },

    // Record a cost line (quote / revised_quote / approved / invoice / payment / refund).
    async addCost(issue, { kind, amount, note = null, documentRef = null }, userId = null) {
      const row = await store.addCost({
        issue_id: issue.id, workspace_id: issue.workspaceId, kind, amount: Number(amount),
        currency: 'INR', note, document_ref: documentRef, recorded_by: userId
      });
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'cost_added',
        actor_id: userId, payload: { kind, amount: Number(amount), note } });
      const refreshed = await this.get(issue.id);
      const next = applyEvent(refreshed, eventFor('cost_added', { kind, amount: Number(amount) }, userId, now()), now());
      const saved = await store.update(issue.id, {
        estimated_cost: next.estimatedCost, approved_cost: next.approvedCost, actual_cost: next.actualCost
      });
      return { cost: row, issue: mapIssue(saved || issue) };
    },

    // Edit the fields the user can change at any time. Recorded as an event.
    async updateDetails(issue, fields = {}, userId = null) {
      const allowed = ['title', 'description', 'location', 'responsible_party', 'next_action',
        'next_action_due', 'follow_up_at', 'urgency', 'category'];
      const patch = {};
      for (const k of allowed) if (fields[k] !== undefined) patch[k] = fields[k];
      const saved = await store.update(issue.id, patch);
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'details_added',
        actor_id: userId, payload: { fields: patch } });
      const refreshed = mapIssue(saved || { ...issue, ...fields });
      if (refreshed.status === STATUS.DETAILS_REQUIRED && missingFields(refreshed).length === 0) {
        const moved = await store.update(issue.id, { status: STATUS.NEXT_ACTION_IDENTIFIED });
        await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'status_changed',
          actor_id: userId, payload: { from: STATUS.DETAILS_REQUIRED, to: STATUS.NEXT_ACTION_IDENTIFIED } });
        return mapIssue(moved || refreshed);
      }
      return refreshed;
    },

    // Move the issue to a new stage. A move to CLOSED without the user's
    // confirmation is refused here — not just hidden in the UI.
    async setStatus(issue, to, { userId = null, note = null, confirmed = false, force = false } = {}) {
      if (to === STATUS.CLOSED && !confirmed) {
        throw new Error('CLOSURE_NEEDS_USER_CONFIRMATION');
      }
      if (!canTransition(issue.status, to) && !force) throw new Error(`INVALID_TRANSITION:${issue.status}->${to}`);
      if (to === STATUS.CLOSED) {
        return this.confirmClosure(issue, { userId, notes: note });
      }
      const evt = eventFor('status_changed', { to, note }, userId, now());
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'status_changed',
        actor_id: userId, payload: { to, from: issue.status, note } });
      const next = applyEvent(issue, evt, now());
      const saved = await store.update(issue.id, { status: next.status });
      return mapIssue(saved || { ...issue, status: next.status });
    },

    // The user says "this is actually solved" — the only path to CLOSED.
    async confirmClosure(issue, { userId = null, notes = null } = {}) {
      if (issue.status === STATUS.CLOSED) return issue;
      const next = applyEvent(issue, eventFor('closure_confirmed', { confirmed: true, confirmedBy: userId, notes, at: now().toISOString() }, userId, now()), now());
      if (next.status !== STATUS.CLOSED) throw new Error('INVALID_TRANSITION:CLOSURE');
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'closure_confirmed',
        actor_id: userId, payload: { notes } });
      const saved = await store.update(issue.id, {
        status: STATUS.CLOSED,
        closure_confirmed_at: next.closureConfirmedAt,
        closure_confirmed_by: userId,
        resolution_notes: notes || issue.resolutionNotes
      });
      return mapIssue(saved || next);
    },

    // "This is solved" said by the technician is only a PROPOSAL: it waits for the user.
    async proposeResolution(issue, { notes = null, userId = null } = {}) {
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'resolution_proposed',
        actor_id: userId, payload: { notes } });
      const next = applyEvent(issue, eventFor('resolution_proposed', { notes }, userId, now()), now());
      const saved = await store.update(issue.id, { status: next.status, resolution_notes: next.resolutionNotes });
      return mapIssue(saved || next);
    },

    // Reopen: the problem came back. History is kept; the count goes up.
    async reopen(issue, { userId = null, note = null } = {}) {
      if (![STATUS.CLOSED, STATUS.CANCELLED].includes(issue.status)) throw new Error('NOT_CLOSED');
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'reopened',
        actor_id: userId, payload: { note } });
      const next = applyEvent(issue, eventFor('reopened', { note }, userId, now()), now());
      const saved = await store.update(issue.id, {
        status: STATUS.REOPENED, reopened_count: next.reopenedCount, closure_confirmed_at: null
      });
      return mapIssue(saved || next);
    },

    // A new issue that looks like an old one: link it to the earlier record.
    async linkRepeat(issue, parentIssueId, userId = null) {
      const saved = await store.update(issue.id, { parent_issue_id: parentIssueId });
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'note_added',
        actor_id: userId, payload: { linked_to: parentIssueId, note: 'repeat of an earlier issue' } });
      return mapIssue(saved || { ...issue, parentIssueId });
    },

    async addDocument(issue, doc, userId = null) {
      const row = await store.addDocument({
        issue_id: issue.id, workspace_id: issue.workspaceId,
        kind: doc.kind || 'other', file_name: doc.fileName || null, mime: doc.mime || null,
        size_bytes: doc.sizeBytes || null, extracted: doc.extracted || {},
        confidence: doc.confidence === undefined ? null : doc.confidence,
        confirmed: !!doc.confirmed, confirmed_by: doc.confirmed ? userId : null, created_by: userId
      });
      await store.addEvent({ issue_id: issue.id, workspace_id: issue.workspaceId, type: 'document_added',
        actor_id: userId, payload: { kind: doc.kind || 'other', fileName: doc.fileName || null } });
      return row;
    },

    // The same issue turning up again (same appliance, same supplier...).
    async repeatCandidates(workspaceId, candidate) {
      const all = await this.list(workspaceId);
      return findRepeatCandidates(all, candidate);
    },

    summary(issue, costs = [], commitments = []) {
      return {
        costs: costSummary(costs, issue),
        open: commitments.filter((c) => ['promised', 'overdue'].includes(commitmentState(c, now())))
      };
    }
  };
}

export const issueService = makeIssueService(db.issues);

// Re-exported for the UI modules so they import the engine from one place.
export { STATUS, CATEGORY_IDS, todayPlus };
