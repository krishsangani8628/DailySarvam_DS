/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — My Issues: every open problem, what needs attention today,
// who is being waited on, follow-ups that are due, and what was resolved.

import { esc, state, onRerender, toast } from './app.js';
import { t, getLang } from './i18n.js';
import { localeFor } from './locale.js';
import { issueService } from './issue-store.js';
import {
  attentionToday, categoryOf, isOpen, progress, commitmentState, STATUS
} from './issue-engine.js';

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(localeFor(getLang()), { day: 'numeric', month: 'short' });
}

function issueRow(issue, extra = '') {
  const cat = categoryOf(issue.category);
  const p = progress(issue);
  return `<a class="commit-card" href="issue.html?id=${encodeURIComponent(issue.id)}">
    <span class="item-main">
      <span class="commit-title">${esc(issue.title)}</span>
      <span class="commit-meta">
        <span class="chip chip-muted">${esc(t(cat.labelKey))}</span>
        <span class="chip">${esc(t('st_' + issue.status.toLowerCase()))}</span>
        ${issue.followUpAt ? `<span class="due-badge">${esc(fmtDate(issue.followUpAt))}</span>` : ''}
        ${extra}
      </span>
    </span>
    <span class="item-side"><span class="muted">${p.percent}%</span></span>
  </a>`;
}

export async function renderIssues() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderIssues());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  let issues = [];
  let commitments = [];
  try {
    issues = await issueService.list(state.workspace.id);
    commitments = await issueService.commitments(state.workspace.id);
  } catch { toast(t('error_generic')); }

  const now = new Date();
  const att = attentionToday({ issues, commitments }, now);
  const open = issues.filter((i) => isOpen(i.status));
  const waiting = att.waitingOn;
  const resolved = att.recentlyResolved;
  const overdueC = att.overdueCommitments;

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('nav_issues'))}</h1>
      <p>${esc(t('issues_sub'))}</p>
    </section>

    <section class="section">
      <div class="row-between"><h2>${esc(t('home_attention'))}</h2>
        <a class="btn btn-sm btn-primary" href="report.html">+ ${esc(t('nav_report'))}</a></div>
      <div class="list">
        ${att.dueToday.concat(att.overdue).length
    ? att.dueToday.concat(att.overdue).map((i) => issueRow(i)).join('')
    : `<div class="empty"><p>${esc(t('issues_nothing_today'))}</p></div>`}
      </div>
    </section>

    <section class="section">
      <h2>${esc(t('home_waiting'))}</h2>
      <div class="list">
        ${waiting.length ? waiting.map((i) => {
    const c = commitments.find((x) => (x.issue_id || x.issueId) === i.id && ['promised', 'overdue'].includes(commitmentState(x, now)));
    const st = c ? commitmentState(c, now) : '';
    return issueRow(i, `<span class="due-badge ${st === 'overdue' ? 'overdue' : ''}">${esc(t('cmt_' + st))}${c && c.made_by ? ' · ' + esc(c.made_by) : ''}</span>`);
  }).join('') : `<div class="empty"><p>${esc(t('issues_no_waiting'))}</p></div>`}
      </div>
    </section>

    ${overdueC.length ? `<section class="section">
      <h2>${esc(t('home_followups'))}</h2>
      <div class="list">${overdueC.slice(0, 6).map((c) => `<div class="commit-card is-overdue">
        <span class="item-main">
          <span class="commit-title">${esc(c.promise)}</span>
          <span class="commit-meta">${esc(c.made_by || '')} · ${esc(fmtDate(c.due_at))} · ${esc(t('cmt_overdue'))}</span>
        </span>
        <a class="btn btn-sm" href="issue.html?id=${encodeURIComponent(c.issue_id)}">${esc(t('open_issue'))}</a>
      </div>`).join('')}</div>
    </section>` : ''}

    <section class="section">
      <h2>${esc(t('home_open_issues'))} <span class="muted">(${open.length})</span></h2>
      <div class="list">
        ${open.length ? open.map((i) => issueRow(i)).join('')
    : `<div class="empty"><p><strong>${esc(t('home_no_issues'))}</strong></p>
             <p><a class="btn btn-primary btn-sm" href="report.html">${esc(t('nav_report'))}</a></p></div>`}
      </div>
    </section>

    <section class="section">
      <h2>${esc(t('home_recent_resolved'))}</h2>
      <div class="list">
        ${resolved.length ? resolved.map((i) => issueRow(i)).join('')
    : `<div class="empty"><p>${esc(t('issues_no_resolved'))}</p></div>`}
      </div>
    </section>`;
}

export { STATUS };
