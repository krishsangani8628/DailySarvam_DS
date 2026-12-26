/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — one issue, end to end: where it stands, who promised what,
// what it costs, the documents behind it, the history, and the next step.
//
// An issue is never marked resolved here without the user's own confirmation,
// and a follow-up message is a DRAFT the user copies — nothing is sent.

import { esc, state, toast, onRerender } from './app.js';
import { t, getLang } from './i18n.js';
import { localeFor } from './locale.js';
import { issueService } from './issue-store.js';
import { draftFollowup } from './issue-ai.js';
import * as sarvam from './sarvam.js';
import { parseReceiptFields } from './receipt.js';
import {
  STATUS, categoryOf, progress, costSummary, commitmentState, findRepeatCandidates, isOpen
} from './issue-engine.js';

const fmt = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(localeFor(getLang()), { day: 'numeric', month: 'short' })
    + ' ' + d.toLocaleTimeString(localeFor(getLang()), { hour: '2-digit', minute: '2-digit' });
};
const money = (n) => (n === null || n === undefined ? '—' : '₹' + Number(n).toLocaleString('en-IN'));
const toLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocal = (v) => (v ? new Date(v).toISOString() : null);

let issueId = null;
let openDraft = null;

export async function renderIssueDetail() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderIssueDetail());
  const params = new URLSearchParams(location.search);
  issueId = params.get('id');
  if (!issueId) { main.innerHTML = `<div class="empty"><p>${esc(t('issue_not_found'))}</p></div>`; return; }
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  let issue = null;
  try { issue = await issueService.get(issueId); } catch { /* below */ }
  if (!issue) { main.innerHTML = `<div class="empty"><p>${esc(t('issue_not_found'))}</p><p><a class="btn" href="issues.html">${esc(t('nav_issues'))}</a></p></div>`; return; }

  let costs = [], commitments = [], documents = [], events = [], all = [];
  try {
    const ws = state.workspace.id;
    [costs, commitments, documents, events, all] = await Promise.all([
      issueService.costs(ws), issueService.commitments(ws), issueService.documents(ws),
      issueService.events(issue.id), issueService.list(ws)
    ]);
  } catch { toast(t('error_generic')); }

  const myCosts = costs.filter((c) => c.issue_id === issue.id);
  const myCmts = commitments.filter((c) => c.issue_id === issue.id);
  const myDocs = documents.filter((d) => d.issue_id === issue.id);
  const cs = costSummary(myCosts, issue);
  const p = progress(issue);
  const cat = categoryOf(issue.category);
  const repeats = findRepeatCandidates(all.filter((x) => x.id !== issue.id), issue, { minScore: 0.4 });
  const now = new Date();
  const closed = issue.status === STATUS.CLOSED;

  main.innerHTML = `
    <section class="card section">
      <div class="row-between">
        <h1 style="font-size:1.25rem">${esc(issue.title)}</h1>
        <a class="btn btn-sm" href="issues.html">${esc(t('back'))}</a>
      </div>
      <div class="row" style="margin:.3rem 0 .5rem">
        <span class="chip">${esc(t(cat.labelKey))}</span>
        <span class="chip ${issue.urgency === 'urgent' || issue.urgency === 'high' ? 'chip-overdue' : 'chip-muted'}">${esc(t('urg_' + issue.urgency))}</span>
        <span class="chip chip-muted">${esc(t('st_' + issue.status.toLowerCase()))}</span>
      </div>
      <div class="progress" role="img" aria-label="${esc(t('iss_progress'))} ${p.percent}%"><span style="width:${p.percent}%"></span></div>
      <p class="muted" style="margin-top:.4rem">${esc(t('iss_reported_on'))} ${esc(fmt(issue.reportedAt))}${issue.reopenedCount ? ` · ${esc(t('iss_reopened'))} ×${issue.reopenedCount}` : ''}</p>
      ${issue.description ? `<p>${esc(issue.description)}</p>` : ''}
    </section>

    ${repeats.length ? `<section class="card section">
      <strong>${esc(t('iss_repeat_found'))}</strong>
      <p class="muted">${esc(t('iss_repeat_hint'))}</p>
      ${repeats.slice(0, 2).map((r) => `<a class="commit-card" href="issue.html?id=${encodeURIComponent(r.issue.id)}">
        <span class="item-main"><span class="commit-title">${esc(r.issue.title)}</span>
        <span class="commit-meta">${esc(t('st_' + r.issue.status.toLowerCase()))} · ${Math.round(r.score * 100)}%</span></span></a>`).join('')}
      ${!issue.parentIssueId ? `<button class="btn btn-sm" id="iss-link-repeat" data-parent="${esc(repeats[0].issue.id)}">${esc(t('iss_repeat_link'))}</button>` : ''}
    </section>` : ''}

    <section class="card section">
      <h2>${esc(t('iss_next_step'))}</h2>
      <div class="list">
        <div class="item"><span class="item-main"><span class="item-sub">${esc(t('iss_responsible'))}</span>
          <span class="item-title">${esc(issue.responsibleParty || '—')}</span></span></div>
        <div class="item"><span class="item-main"><span class="item-sub">${esc(t('iss_next_action'))}</span>
          <span class="item-title">${esc(issue.nextAction || '—')}</span></span></div>
        <div class="item"><span class="item-main"><span class="item-sub">${esc(t('iss_follow_up'))}</span>
          <span class="item-title">${esc(issue.followUpAt ? fmt(issue.followUpAt) : '—')}</span></span></div>
        <div class="item"><span class="item-main"><span class="item-sub">${esc(t('iss_location'))}</span>
          <span class="item-title">${esc(issue.location || '—')}</span></span></div>
      </div>
      <button class="btn btn-sm" id="iss-edit">${esc(t('edit'))}</button>
      <div id="iss-edit-box"></div>
    </section>

    <section class="card section">
      <h2>${esc(t('iss_commitments'))} <span class="muted">(${myCmts.length})</span></h2>
      <div class="list">
        ${myCmts.length ? myCmts.map((c) => {
    const st = commitmentState(c, now);
    return `<div class="commit-card ${st === 'overdue' ? 'is-overdue' : ''}">
            <span class="item-main">
              <span class="commit-title">${esc(c.promise)}</span>
              <span class="commit-meta">${esc(c.made_by || '')} · ${esc(c.due_at ? fmt(c.due_at) : '')}
                <span class="due-badge ${st === 'overdue' ? 'overdue' : ''}">${esc(t('cmt_' + st))}</span></span>
            </span>
            ${st === 'promised' || st === 'overdue' ? `<span class="item-side">
              <button class="btn btn-sm" data-cmt-fulfil="${esc(c.id)}">${esc(t('iss_mark_fulfilled'))}</button>
              <button class="btn btn-sm" data-cmt-break="${esc(c.id)}">${esc(t('iss_mark_broken'))}</button>
              <button class="btn btn-sm btn-ghost" data-cmt-draft="${esc(c.id)}">${esc(t('iss_draft_followup'))}</button>
            </span>` : ''}
          </div>`;
  }).join('') : `<div class="empty"><p>${esc(t('iss_no_commitments'))}</p></div>`}
      </div>
      <div class="sheet-item" style="margin-top:.6rem">
        <div class="sheet-grid">
          <label class="field"><span>${esc(t('iss_who'))}</span><input type="text" id="cmt-who" value="${esc(issue.responsibleParty || '')}"></label>
          <label class="field"><span>${esc(t('iss_due'))}</span><input type="datetime-local" id="cmt-due"></label>
        </div>
        <label class="field"><span>${esc(t('iss_promise'))}</span><input type="text" id="cmt-promise"></label>
        <button class="btn btn-sm btn-primary" id="cmt-add">+ ${esc(t('iss_add_commitment'))}</button>
      </div>
      <div id="iss-draft"></div>
    </section>

    <section class="card section">
      <h2>${esc(t('iss_costs'))}</h2>
      ${myCosts.length ? `<div class="list">${myCosts.map((c) => `<div class="bar">
        <span>${esc(t('ck_' + c.kind))}${c.note ? ' · ' + esc(c.note) : ''}</span>
        <span class="expense-amount">${esc(money(c.amount))}</span></div>`).join('')}</div>` : `<p class="muted">${esc(t('iss_no_costs'))}</p>`}
      <div class="stat-grid" style="margin-top:.5rem">
        <div class="stat"><div class="stat-label">${esc(t('ck_quote'))}</div><div class="stat-value">${esc(money(cs.firstQuote))}</div></div>
        <div class="stat"><div class="stat-label">${esc(t('iss_quote_delta'))}</div>
          <div class="stat-value" style="color:${cs.quoteDelta > 0 ? 'var(--danger)' : 'inherit'}">${cs.quoteDelta === null ? '—' : esc((cs.quoteDelta > 0 ? '+' : '') + money(cs.quoteDelta))}</div></div>
        <div class="stat"><div class="stat-label">${esc(t('ck_approved'))}</div><div class="stat-value">${esc(money(cs.approved))}</div></div>
        <div class="stat"><div class="stat-label">${esc(t('ck_invoice'))}</div><div class="stat-value">${esc(money(cs.invoiced))}</div></div>
      </div>
      ${cs.outstanding ? `<p class="muted">${esc(t('iss_outstanding'))}: <strong>${esc(money(cs.outstanding))}</strong></p>` : ''}
      <div class="sheet-grid" style="margin-top:.5rem">
        <label class="field"><span>${esc(t('iss_cost_kind'))}</span>
          <select id="cost-kind">${['quote', 'revised_quote', 'approved', 'invoice', 'payment', 'refund'].map((k) =>
    `<option value="${k}">${esc(t('ck_' + k))}</option>`).join('')}</select></label>
        <label class="field"><span>${esc(t('amount'))} ₹</span><input type="number" id="cost-amount" inputmode="decimal" min="0" step="0.01"></label>
      </div>
      <label class="field"><span>${esc(t('iss_note'))}</span><input type="text" id="cost-note"></label>
      <button class="btn btn-sm btn-primary" id="cost-add">+ ${esc(t('iss_add_cost'))}</button>
    </section>

    <section class="card section">
      <h2>${esc(t('iss_docs'))} <span class="muted">(${myDocs.length})</span></h2>
      <div class="list">
        ${myDocs.length ? myDocs.map((d) => `<div class="item"><span class="item-main">
          <span class="item-title">${esc(d.file_name || d.kind)}</span>
          <span class="item-sub">${esc(t('doc_kind_' + d.kind))}${d.confirmed ? ' · ' + esc(t('iss_doc_confirmed')) : ' · ' + esc(t('iss_doc_unconfirmed'))}</span>
          ${d.extracted && (d.extracted.merchant || d.extracted.amount) ? `<span class="item-sub">${esc(d.extracted.merchant || '')} ${d.extracted.amount ? '· ' + esc(money(d.extracted.amount)) : ''}</span>` : ''}
        </span></div>`).join('') : `<div class="empty"><p>${esc(t('iss_no_docs'))}</p></div>`}
      </div>
      <label class="field" style="margin-top:.5rem"><span>${esc(t('iss_upload'))}</span>
        <input type="file" id="doc-file" accept="image/png,image/jpeg,image/webp,application/pdf"></label>
      <div id="iss-doc-result"></div>
    </section>

    <section class="card section">
      <h2>${esc(t('iss_history'))}</h2>
      <div class="list">${events.length ? events.slice(0, 30).map((e) => `<div class="item"><span class="item-main">
        <span class="item-title">${esc(t('ev_' + e.type) || e.type)}</span>
        <span class="item-sub">${esc(fmt(e.created_at))}${e.payload && e.payload.note ? ' · ' + esc(e.payload.note) : ''}</span>
      </span></div>`).join('') : `<p class="muted">${esc(t('iss_no_history'))}</p>`}</div>
    </section>

    <section class="card section">
      <h2>${esc(t('iss_actions'))}</h2>
      <div class="row">
        ${closed
    ? `<button class="btn btn-primary" id="iss-reopen">${esc(t('iss_reopen'))}</button>`
    : `<button class="btn btn-primary" id="iss-propose">${esc(t('iss_propose_resolution'))}</button>
           <button class="btn" id="iss-hold">${esc(t('iss_hold'))}</button>
           <button class="btn" id="iss-escalate">${esc(t('iss_escalate'))}</button>`}
        ${!closed && (issue.status === STATUS.USER_VERIFICATION || issue.status === STATUS.RESOLUTION_PROPOSED)
    ? `<button class="btn btn-primary" id="iss-close">${esc(t('iss_confirm_closure'))}</button>
             <button class="btn" id="iss-not-solved">${esc(t('iss_not_solved'))}</button>` : ''}
      </div>
      ${!closed && !(issue.status === STATUS.USER_VERIFICATION || issue.status === STATUS.RESOLUTION_PROPOSED)
    ? `<p class="muted" style="margin-top:.4rem">${esc(t('iss_closed_needs_confirm'))}</p>` : ''}
    </section>`;

  bindActions(issue, myCmts, main);
}

function bindActions(issue, myCmts, main) {
  const go = async (fn) => {
    try { await fn(); renderIssueDetail(); } catch (err) {
      if (String(err && err.message).includes('CLOSURE_NEEDS_USER_CONFIRMATION')) toast(t('iss_closed_needs_confirm'));
      else toast(t('error_generic'));
      console.error(err);
    }
  };

  const on = (id, fn) => { const el = main.querySelector('#' + id); if (el) el.addEventListener('click', fn); };

  on('iss-edit', () => {
    const box = main.querySelector('#iss-edit-box');
    box.innerHTML = `<div class="sheet-item" style="margin-top:.6rem">
      <label class="field"><span>${esc(t('iss_next_action'))}</span><input type="text" id="e-next" value="${esc(issue.nextAction || '')}"></label>
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('iss_responsible'))}</span><input type="text" id="e-party" value="${esc(issue.responsibleParty || '')}"></label>
        <label class="field"><span>${esc(t('iss_follow_up'))}</span><input type="datetime-local" id="e-follow" value="${esc(toLocal(issue.followUpAt))}"></label>
      </div>
      <button class="btn btn-sm btn-primary" id="e-save">${esc(t('save'))}</button>
    </div>`;
    box.querySelector('#e-save').addEventListener('click', () => go(async () => {
      await issueService.updateDetails(issue, {
        next_action: box.querySelector('#e-next').value.trim() || null,
        responsible_party: box.querySelector('#e-party').value.trim() || null,
        follow_up_at: fromLocal(box.querySelector('#e-follow').value)
      }, state.user.id);
    }));
  });

  on('cmt-add', () => go(async () => {
    const promise = main.querySelector('#cmt-promise').value.trim();
    if (!promise) { toast(t('iss_promise')); return; }
    await issueService.addCommitment(issue, {
      madeBy: main.querySelector('#cmt-who').value.trim() || null,
      promise,
      dueAt: fromLocal(main.querySelector('#cmt-due').value)
    }, state.user.id);
  }));

  main.querySelectorAll('[data-cmt-fulfil]').forEach((b) => b.addEventListener('click', () => {
    const c = myCmts.find((x) => x.id === b.dataset.cmtFulfil);
    if (c) go(() => issueService.settleCommitment(issue, c, 'fulfilled', state.user.id));
  }));
  main.querySelectorAll('[data-cmt-break]').forEach((b) => b.addEventListener('click', () => {
    const c = myCmts.find((x) => x.id === b.dataset.cmtBreak);
    if (c) go(() => issueService.settleCommitment(issue, c, 'broken', state.user.id));
  }));
  main.querySelectorAll('[data-cmt-draft]').forEach((b) => b.addEventListener('click', async () => {
    const c = myCmts.find((x) => x.id === b.dataset.cmtDraft);
    if (!c) return;
    const box = main.querySelector('#iss-draft');
    box.innerHTML = `<p class="muted">${esc(t('processing'))}</p>`;
    const d = await draftFollowup(issue, { madeBy: c.made_by, promise: c.promise, dueAt: c.due_at }, 'polite', getLang());
    box.innerHTML = `<div class="feedback-box" style="margin-top:.6rem">
      <p style="white-space:pre-wrap">${esc(d.text)}</p>
      <div class="row"><button class="btn btn-sm btn-primary" id="draft-copy">${esc(t('copy'))}</button>
        <button class="btn btn-sm" data-cmt-draft="${esc(c.id)}" id="draft-firm">${esc(t('iss_draft_firm'))}</button></div>
      <p class="muted">${esc(t('iss_not_sent'))}</p></div>`;
    box.querySelector('#draft-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(d.text); toast(t('copied')); } catch { toast(t('error_generic')); }
    });
    box.querySelector('#draft-firm').addEventListener('click', async () => {
      const f = await draftFollowup(issue, { madeBy: c.made_by, promise: c.promise, dueAt: c.due_at }, 'firm', getLang());
      box.querySelector('p').textContent = f.text;
    });
  }));

  on('cost-add', () => go(async () => {
    const amount = Number(main.querySelector('#cost-amount').value);
    if (!Number.isFinite(amount) || amount <= 0) { toast(t('amount')); return; }
    await issueService.addCost(issue, {
      kind: main.querySelector('#cost-kind').value, amount,
      note: main.querySelector('#cost-note').value.trim() || null
    }, state.user.id);
  }));

  on('iss-propose', () => go(() => issueService.proposeResolution(issue, { userId: state.user.id })));
  on('iss-hold', () => go(() => issueService.setStatus(issue, STATUS.ON_HOLD, { userId: state.user.id })));
  on('iss-escalate', () => go(() => issueService.setStatus(issue, STATUS.ESCALATION_REQUIRED, { userId: state.user.id })));
  on('iss-not-solved', () => go(() => issueService.setStatus(issue, STATUS.ACTION_IN_PROGRESS, { userId: state.user.id })));
  on('iss-close', () => go(() => issueService.confirmClosure(issue, { userId: state.user.id })));
  on('iss-reopen', () => go(() => issueService.reopen(issue, { userId: state.user.id })));

  const linkRepeat = main.querySelector('#iss-link-repeat');
  if (linkRepeat) linkRepeat.addEventListener('click', () => go(() =>
    issueService.linkRepeat(issue, linkRepeat.dataset.parent, state.user.id)));

  const file = main.querySelector('#doc-file');
  if (file) file.addEventListener('change', async () => {
    const f = file.files && file.files[0];
    if (!f) return;
    const box = main.querySelector('#iss-doc-result');
    if (f.size > 1.5 * 1024 * 1024) { toast(t('iss_upload_fail')); return; }
    box.innerHTML = `<p class="muted">${esc(t('processing'))}</p>`;
    let extracted = {};
    let confidence = null;
    let degraded = false;
    try {
      if (/^image\//.test(f.type) && (await sarvam.proxyReady())) {
        const b64 = await new Promise((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(String(fr.result || '').split(',')[1] || '');
          fr.onerror = () => reject(new Error('READ_FAILED'));
          fr.readAsDataURL(f);
        });
        const res = await sarvam.docExtract(b64, f.type);
        extracted = parseReceiptFields(res);
        confidence = 0.6;
      } else { degraded = true; }
    } catch { degraded = true; }

    box.innerHTML = `<div class="feedback-box" style="margin-top:.5rem">
      <strong>${esc(degraded ? t('iss_doc_manual') : t('iss_document_extracted'))}</strong>
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('doc_merchant'))}</span><input type="text" id="doc-merchant" value="${esc(extracted.merchant || '')}"></label>
        <label class="field"><span>${esc(t('amount'))} ₹</span><input type="number" id="doc-amount" value="${extracted.amount == null ? '' : esc(extracted.amount)}"></label>
      </div>
      <label class="field"><span>${esc(t('iss_doc_kind'))}</span>
        <select id="doc-kind">${['quotation', 'bill', 'invoice', 'receipt', 'payment_proof', 'service_report', 'complaint', 'photo', 'other'].map((k) =>
      `<option value="${k}">${esc(t('doc_kind_' + k))}</option>`).join('')}</select></label>
      <p class="muted">${esc(t('iss_confirm_doc'))}</p>
      <button class="btn btn-sm btn-primary" id="doc-save">${esc(t('save'))}</button>
    </div>`;

    box.querySelector('#doc-save').addEventListener('click', async () => {
      const merchant = box.querySelector('#doc-merchant').value.trim() || null;
      const amount = Number(box.querySelector('#doc-amount').value);
      const kind = box.querySelector('#doc-kind').value;
      await issueService.addDocument(issue, {
        kind, fileName: f.name, mime: f.type, sizeBytes: f.size,
        extracted: { merchant, amount: Number.isFinite(amount) ? amount : null },
        confidence, confirmed: true
      }, state.user.id);
      if (Number.isFinite(amount) && amount > 0) {
        await issueService.addCost(issue, { kind: kind === 'quotation' ? 'quote' : 'invoice', amount, note: merchant || f.name }, state.user.id);
      }
      toast(t('confirm_saved'));
      renderIssueDetail();
    });
  });
}

export { isOpen };
