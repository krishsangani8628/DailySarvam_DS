/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — My Records: the documents and the confirmed outcomes behind
// every issue, in one place, with a plain JSON backup the user can download.

import { esc, state, onRerender, toast } from './app.js';
import { t, getLang } from './i18n.js';
import { localeFor } from './locale.js';
import { issueService } from './issue-store.js';
import { costSummary, categoryOf, STATUS } from './issue-engine.js';

const fmt = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(localeFor(getLang()), { day: 'numeric', month: 'short', year: 'numeric' });
};
const money = (n) => (n === null || n === undefined ? '—' : '₹' + Number(n).toLocaleString('en-IN'));

export async function renderRecords() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderRecords());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  let issues = [], docs = [], costs = [], events = [];
  try {
    const ws = state.workspace.id;
    [issues, docs, costs, events] = await Promise.all([
      issueService.list(ws), issueService.documents(ws), issueService.costs(ws),
      issueService.eventsByWorkspace(ws)
    ]);
  } catch { toast(t('error_generic')); }

  const byId = Object.fromEntries(issues.map((i) => [i.id, i]));
  const resolved = issues.filter((i) => i.status === STATUS.CLOSED);
  const total = costs.reduce((s, c) => s + (Number(c.amount) || 0), 0);

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('nav_records'))}</h1>
      <p>${esc(t('rec_sub'))}</p>
    </section>

    <section class="stat-grid section">
      <div class="stat"><div class="stat-label">${esc(t('home_open_issues'))}</div><div class="stat-value">${issues.filter((i) => i.status !== STATUS.CLOSED).length}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('rec_resolved'))}</div><div class="stat-value">${resolved.length}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('iss_docs'))}</div><div class="stat-value">${docs.length}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('iss_costs'))}</div><div class="stat-value">${esc(money(total))}</div></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rec_docs'))} <span class="muted">(${docs.length})</span></h2>
      <div class="list">
        ${docs.length ? docs.slice(0, 40).map((d) => {
    const iss = byId[d.issue_id];
    return `<a class="commit-card" href="issue.html?id=${encodeURIComponent(d.issue_id)}">
            <span class="item-main">
              <span class="commit-title">${esc(d.file_name || t('doc_kind_' + d.kind))}</span>
              <span class="commit-meta">${esc(t('doc_kind_' + d.kind))} · ${esc(fmt(d.created_at))}
                ${d.extracted && d.extracted.amount ? ` · ${esc(money(d.extracted.amount))}` : ''}
                ${iss ? ` · ${esc(iss.title)}` : ''}</span>
            </span></a>`;
  }).join('') : `<div class="empty"><p>${esc(t('iss_no_docs'))}</p></div>`}
      </div>
    </section>

    <section class="card section">
      <h2>${esc(t('rec_resolved'))} <span class="muted">(${resolved.length})</span></h2>
      <div class="list">
        ${resolved.length ? resolved.map((i) => {
    const cs = costSummary(costs.filter((c) => c.issue_id === i.id), i);
    return `<a class="commit-card" href="issue.html?id=${encodeURIComponent(i.id)}">
            <span class="item-main">
              <span class="commit-title">${esc(i.title)}</span>
              <span class="commit-meta">${esc(t(categoryOf(i.category).labelKey))} · ${esc(fmt(i.closureConfirmedAt))}
                ${cs.invoiced !== null ? ` · ${esc(money(cs.invoiced))}` : ''}</span>
            </span></a>`;
  }).join('') : `<div class="empty"><p>${esc(t('issues_no_resolved'))}</p></div>`}
      </div>
    </section>

    <section class="card section">
      <h2>${esc(t('rec_export'))}</h2>
      <p class="muted">${esc(t('rec_export_hint'))}</p>
      <button class="btn btn-primary" id="rec-download">${esc(t('rec_export'))}</button>
    </section>`;

  main.querySelector('#rec-download').addEventListener('click', () => {
    const payload = { exportedAt: new Date().toISOString(), workspace: state.workspace.id,
      issues, documents: docs, costs, events: events.slice(0, 200) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dailysarvam-records-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
}
