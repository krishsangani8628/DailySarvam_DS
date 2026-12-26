/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Reports page (reports.html): weekly/monthly report, insights,
// global search, data export and the local-notification switch.

import { t, getLang } from './i18n.js';
import { db } from './supabase.js';
import { state, esc, toast, onRerender, getBudget } from './app.js';
import { weekRange, monthRange, buildReport } from './reports.js';
import { buildInsights } from './insights.js';
import { searchAll } from './search.js';
import { buildExport, expensesToCsv, downloadText } from './export.js';
import { isSupported, permissionState, requestPermission } from './notify.js';
import { formatINR } from './expenses.js';

let rangeKey = 'week';

export async function renderReports() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderReports());
  main.innerHTML = '<div class="skeleton"></div>';

  const ws = state.workspace;
  const now = new Date();
  const range = rangeKey === 'week' ? weekRange(now) : monthRange(now);

  let commitments = [];
  let sessions = [];
  let attempts = [];
  let quotes = [];
  let bookings = [];
  let memory = [];
  let requests = [];
  let vendors = [];
  try {
    commitments = await db.listCommitments(ws.id);
    sessions = await db.listSessions(state.user.id).catch(() => []);
    attempts = await db.service.listAttempts(ws.id).catch(() => []);
    bookings = await db.service.listBookings(ws.id).catch(() => []);
    requests = await db.service.listRequests(ws.id).catch(() => []);
    vendors = await db.service.listVendors(ws.id).catch(() => []);
    memory = await db.memory.list(ws.id).catch(() => []);
    for (const r of requests) {
      const q = await db.service.listQuotes(r.id).catch(() => []);
      quotes = quotes.concat(q);
    }
  } catch { /* keep the page usable with empty data */ }

  const report = buildReport({ commitments, sessions, attempts, quotes, bookings }, range);
  const expenses = commitments.filter((c) => c.kind === 'expense');
  const insights = buildInsights({ expenses, budget: getBudget() }, now);
  const trend = report.learning.slice(-7);

  main.innerHTML = `
    <h1>${esc(t('rep_title'))}</h1>
    <div class="row">
      <button class="btn btn-sm ${rangeKey === 'week' ? 'btn-primary' : ''}" data-range="week">${esc(t('rep_week'))}</button>
      <button class="btn btn-sm ${rangeKey === 'month' ? 'btn-primary' : ''}" data-range="month">${esc(t('rep_month'))}</button>
    </div>

    <section class="stat-grid section">
      <div class="stat"><div class="stat-label">${esc(t('rep_done'))}</div><div class="stat-value">${report.tasks.done}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('rep_pending'))}</div><div class="stat-value">${report.tasks.pending}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('rep_spending'))}</div><div class="stat-value">${esc(formatINR(report.spendingTotal))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('rep_overdue'))}</div><div class="stat-value">${report.tasks.overdue}</div></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_spending'))}</h2>
      ${report.spending.length ? report.spending.map((s) => `<div class="row"><span class="grow">${esc(t('cat_' + s.category) || s.category)}</span><strong>${esc(formatINR(s.total))}</strong></div>`).join('')
        : `<p class="muted">${esc(t('rep_no_data'))}</p>`}
    </section>

    <section class="card section">
      <h2>${esc(t('rep_payments'))}</h2>
      <div class="row"><span class="grow">${esc(t('rep_receivable'))}</span><strong>${esc(formatINR(report.payments.receivable))}</strong></div>
      <div class="row"><span class="grow">${esc(t('rep_payable'))}</span><strong>${esc(formatINR(report.payments.payable))}</strong></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_vendors'))}</h2>
      <div class="row"><span class="grow">${esc(t('rep_calls'))}</span><strong>${report.vendors.calls}</strong></div>
      <div class="row"><span class="grow">${esc(t('rep_quotes'))}</span><strong>${report.vendors.quotes}</strong></div>
      <div class="row"><span class="grow">${esc(t('rep_booked'))}</span><strong>${report.vendors.booked}</strong></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_learning'))}</h2>
      ${trend.length ? trend.map((d) => `<div class="row"><span class="grow">${esc(d.date)}</span><strong>${d.score}</strong></div>`).join('')
        : `<p class="muted">${esc(t('rep_no_data'))}</p>`}
    </section>

    <section class="card section">
      <h2>${esc(t('rep_insights'))}</h2>
      ${insights.length ? insights.map((i) => `<div class="row"><span class="grow">${esc(i.note || i.key)}</span><strong>${esc(String(i.value))}</strong></div>`).join('')
        : `<p class="muted">${esc(t('rep_no_data'))}</p>`}
    </section>

    <section class="card section">
      <h2>${esc(t('rep_search'))}</h2>
      <label class="field"><span class="sr-only">${esc(t('rep_search'))}</span>
        <input type="search" id="rep-q" placeholder="${esc(t('rep_search_ph'))}" autocomplete="off"></label>
      <div id="rep-hits" class="list"></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_export'))}</h2>
      <div class="row">
        <button class="btn btn-sm" id="rep-json">${esc(t('rep_export_json'))}</button>
        <button class="btn btn-sm" id="rep-csv">${esc(t('rep_export_csv'))}</button>
      </div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_notify'))}</h2>
      <p class="muted">${esc(isSupported() ? t('rep_notify_on') : t('rep_notify_no'))}</p>
      ${isSupported() && permissionState() !== 'granted' ? `<button class="btn btn-sm" id="rep-notify">${esc(t('rep_notify'))}</button>` : ''}
    </section>`;

  // range switch
  main.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => {
    rangeKey = b.dataset.range === 'month' ? 'month' : 'week';
    renderReports();
  }));

  // global search
  const q = main.querySelector('#rep-q');
  const hits = main.querySelector('#rep-hits');
  q.addEventListener('input', () => {
    const res = searchAll({ commitments, serviceRequests: requests, vendors, memory, sessions }, q.value, 8);
    hits.innerHTML = res.length
      ? res.map((h) => `<a class="item" href="${esc(h.href)}"><div class="item-main"><div class="item-title">${esc(h.title)}</div><div class="item-sub">${esc(h.subtitle || h.kind)}</div></div></a>`).join('')
      : (q.value.trim() ? `<p class="muted">${esc(t('rep_no_data'))}</p>` : '');
  });

  // export
  main.querySelector('#rep-json').addEventListener('click', () => {
    const text = buildExport({ commitments, service_requests: requests, vendors, bookings, memory_items: memory, learning_sessions: sessions }, { workspace: ws.name, exported_by: state.user.email || '' });
    downloadText(`dailysarvam-${Date.now()}.json`, text, 'application/json');
    toast(t('confirm_saved'));
  });
  main.querySelector('#rep-csv').addEventListener('click', () => {
    downloadText(`dailysarvam-expenses-${Date.now()}.csv`, expensesToCsv(expenses), 'text/csv');
    toast(t('confirm_saved'));
  });

  const nb = main.querySelector('#rep-notify');
  if (nb) nb.addEventListener('click', async () => {
    const p = await requestPermission();
    toast(p === 'granted' ? t('rep_notify_on') : t('rep_notify_no'));
    renderReports();
  });
}
