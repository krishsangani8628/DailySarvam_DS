/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — SHARE capability: family / business / organisation workspaces.
import { t, getLang } from './i18n.js';
import { db, isLocal } from './supabase.js';
import { state, esc, toast, onRerender, openVoiceSheet, paymentCard, showFollowup, chipClass, fmtDue, loadMembers } from './app.js';
import { isOverdue, toInsert } from './commitments.js';
import { formatINR, pendingPayments, sumAmounts } from './expenses.js';
import { buildExport, expensesToCsv, downloadText } from './export.js';

function taskRow(c) {
  const over = isOverdue(c, new Date());
  const done = c.status === 'done' || c.status === 'verified';
  const who = c.assigned_to ? (state.members.find((m) => m.user_id === c.assigned_to) || {}).display_name : '';
  return `<div class="commit-card ${over ? 'is-overdue' : ''} ${done ? 'is-done' : ''}">
    <div class="item-main">
      <div class="commit-title">${esc(c.title)}</div>
      <div class="commit-meta">
        ${c.due_at ? `<span class="due-badge ${over ? 'overdue' : ''}">${esc(fmtDue(c.due_at))}</span>` : ''}
        ${who ? `<span class="chip">${esc(who)}</span>` : `<span class="chip chip-muted">${esc(t('ws_unassigned'))}</span>`}
        <span class="chip ${chipClass(c.status)}">${esc(t('status_' + c.status))}</span>
      </div>
    </div>
    ${done ? '' : `<button class="btn btn-sm" data-done="${esc(c.id)}">${esc(t('money_mark_done'))}</button>`}
  </div>`;
}

// Recurrence labels live in i18n as rec_none / rec_daily / rec_weekly / rec_monthly
// (plus rec_label for the field caption); fall back to the key-free English word if a
// language file has not been updated yet.
function recText(kind) {
  const key = 'rec_' + kind;
  const s = t(key);
  if (s !== key) return s;
  return { label: 'Repeat', none: 'Does not repeat', daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' }[kind] || '';
}

function memberBars(tasks, members, now) {
  const weekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  const recent = tasks.filter((c) => c.due_at && new Date(c.due_at) >= weekAgo);
  const rows = members.map((m) => {
    const mine = recent.filter((c) => c.assigned_to === m.user_id);
    const done = mine.filter((c) => c.status === 'done' || c.status === 'verified').length;
    const pend = mine.filter((c) => c.status === 'pending').length;
    const total = Math.max(1, done + pend);
    return `<div class="bar"><span>${esc(m.display_name)}</span>
      <div class="bar-meter"><span style="width:${Math.round((done / total) * 100)}%"></span></div>
      <span class="muted">${done}/${done + pend}</span></div>`;
  });
  return rows.join('');
}

export async function renderWorkspace() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderWorkspace());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  const ws = state.workspace;
  const all = await db.listCommitments(ws.id);
  const now = new Date();
  const tasks = all.filter((c) => c.kind === 'task');
  const pending = tasks.filter((c) => c.status === 'pending' || c.status === 'confirmed');
  const doneCount = tasks.filter((c) => c.status === 'done' || c.status === 'verified').length;
  const members = state.members.length ? state.members : await loadMembers();
  const pendingPay = pendingPayments(all, now);
  const titleKey = ws.kind === 'business' ? 'business_title' : ws.kind === 'organisation' ? 'org_title' : ws.kind === 'family' ? 'family_title' : 'nav_workspace';
  const memberOptions = members.map((m) => `<option value="${esc(m.user_id)}">${esc(m.display_name)}</option>`).join('');

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t(titleKey))}</h1>
      <p>${esc(ws.name)}</p>
      <div class="hero-amount">${pending.length}</div>
      <p>${esc(t('ws_weekly_pending'))}</p>
    </section>

    <section class="stat-grid section">
      <div class="stat"><div class="stat-label">${esc(t('ws_tasks'))}</div><div class="stat-value">${tasks.length}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('ws_weekly_done'))}</div><div class="stat-value">${doneCount}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('ws_weekly_pending'))}</div><div class="stat-value">${pending.length}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('ws_members'))}</div><div class="stat-value">${members.length}</div></div>
    </section>

    <section class="card section">
      <h2>${esc(t('ws_members'))}</h2>
      <div class="list">${members.map((m) => `<div class="item"><div class="item-main"><div class="item-title">${esc(m.display_name)}</div><div class="item-sub">${esc(m.role === 'owner' ? t('ws_kind_personal') : t('ws_members'))}</div></div></div>`).join('')}</div>
      <p class="muted" style="margin-top:.6rem">${esc(t('ws_invite_code'))}: <strong>${esc(ws.invite_code || '—')}</strong></p>
      <p class="muted">${esc(t('ws_invite_hint'))}</p>
      <div class="row">
        <button class="btn btn-sm" id="ws-copy-code">${esc(t('copy'))}</button>
      </div>
    </section>

    <section class="section">
      <div class="row-between"><h2>${esc(t('ws_tasks'))}</h2>
        <button class="btn btn-sm" id="ws-add">${esc(t('ws_add_task'))}</button></div>
      <div class="list">${tasks.length ? tasks.slice().sort((a, b) => (a.due_at || '9') > (b.due_at || '9') ? 1 : -1).map(taskRow).join('') : `<div class="empty">${esc(t('ws_empty'))}</div>`}</div>
    </section>

    <section class="card section">
      <h2>${esc(t('ws_add_task'))}</h2>
      <form id="ws-task-form">
        <label class="field"><span>${esc(t('title'))}</span><input type="text" name="title" required maxlength="200"></label>
        <div class="sheet-grid">
          <label class="field"><span>${esc(t('money_due'))}</span><input type="datetime-local" name="due"></label>
          <label class="field"><span>${esc(t('ws_assign_to'))}</span><select name="assign"><option value="">${esc(t('ws_unassigned'))}</option>${memberOptions}</select></label>
        </div>
        <label class="field"><span>${esc(recText('label'))}</span>
          <select name="repeat">
            <option value="">${esc(recText('none'))}</option>
            <option value="daily">${esc(recText('daily'))}</option>
            <option value="weekly">${esc(recText('weekly'))}</option>
            <option value="monthly">${esc(recText('monthly'))}</option>
          </select></label>
        <button class="btn btn-primary" type="submit">${esc(t('add'))}</button>
      </form>
    </section>

    <section class="card section weekly-card">
      <h2>${esc(t('ws_weekly'))}</h2>
      <p class="muted">${esc(t('org_per_member'))}</p>
      ${memberBars(tasks, members, now)}
    </section>

    ${ws.kind === 'business' ? `<section class="section"><h2>${esc(t('money_receivable'))}</h2>
      <div class="list">${pendingPay.length ? pendingPay.map(paymentCard).join('') : `<div class="empty">${esc(t('money_no_payments'))}</div>`}</div>
      <p class="muted">${esc(t('money_receivable'))}: ${esc(formatINR(sumAmounts(pendingPay)))}</p></section>` : ''}`;

  main.querySelector('#ws-copy-code').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(ws.invite_code || ''); toast(t('copied')); } catch { toast(t('error_generic')); }
  });
  main.querySelector('#ws-add').addEventListener('click', () => openVoiceSheet({ onSaved: () => renderWorkspace() }));
  main.querySelector('#ws-task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const title = f.title.value.trim();
    if (!title) return;
    const dueDate = f.due.value ? new Date(f.due.value) : null;
    const repeat = f.repeat.value;
    const meta = {};
    if (repeat === 'daily' || repeat === 'weekly' || repeat === 'monthly') {
      const base = dueDate || new Date();
      const rule = { type: repeat, interval: 1 };
      if (repeat === 'weekly') rule.weekday = base.getDay();
      if (repeat === 'monthly') rule.day = base.getDate();
      meta.recurrence = rule;
    }
    const row = toInsert({
      kind: 'task', title,
      due_at: dueDate ? dueDate.toISOString() : null,
      assigned_to: f.assign.value || null, status: 'pending',
      meta
    }, { workspace_id: ws.id, created_by: state.user.id, source: 'manual' });
    try { await db.insertCommitments([row]); toast(t('confirm_saved')); renderWorkspace(); }
    catch { toast(t('error_generic')); }
  });
  main.onclick = async (e) => {
    const d = e.target.closest('[data-done]');
    if (d) { try { await db.updateCommitment(d.dataset.done, { status: 'done' }); renderWorkspace(); } catch { toast(t('error_generic')); } return; }
    const v = e.target.closest('[data-verified]');
    if (v) { try { await db.updateCommitment(v.dataset.verified, { status: 'verified' }); renderWorkspace(); } catch { toast(t('error_generic')); } return; }
    const fu = e.target.closest('[data-followup]');
    if (fu) await showFollowup(fu.dataset.followup);
  };
}

// Used from more.html — join a shared workspace with an invite code.
export async function joinWithCode(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return false;
  if (isLocal()) { toast(t('error_generic')); return false; }
  try {
    await db.joinWorkspace(clean);
    toast(t('ws_joined'));
    return true;
  } catch {
    toast(t('error_generic'));
    return false;
  }
}

/* ------------------------------------------------------------------ more.html */

export async function renderMore() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderMore());
  const ws = state.workspace;
  const { LANGS, LANG_NAMES } = await import('./config.js');
  const { getLang, setLang } = await import('./i18n.js');
  let mem = [];
  try { mem = await db.memory.list(ws.id); } catch { mem = []; }
  main.innerHTML = `
    <h1>${esc(t('more_title'))}</h1>

    <section class="card section">
      <h2>${esc(t('more_language'))}</h2>
      <select id="more-lang" aria-label="${esc(t('more_language'))}">
        ${LANGS.map((l) => `<option value="${l}" ${l === getLang() ? 'selected' : ''}>${esc(LANG_NAMES[l])}</option>`).join('')}
      </select>
    </section>

    <section class="card section">
      <h2>${esc(t('more_workspace'))}</h2>
      <p class="muted">${esc(ws.name)} · ${esc(t('ws_kind_' + ws.kind))}</p>
      <p class="muted">${esc(t('ws_invite_code'))}: <strong>${esc(ws.invite_code || '—')}</strong></p>
      <form id="more-join" class="row" style="margin:.5rem 0">
        <input type="text" id="more-code" maxlength="12" placeholder="${esc(t('ws_join_code'))}" aria-label="${esc(t('ws_join_code'))}">
        <button class="btn" type="submit">${esc(t('ws_join'))}</button>
      </form>
      <h3>${esc(t('ws_create'))}</h3>
      <form id="more-create">
        <div class="sheet-grid">
          <label class="field"><span>${esc(t('ws_kind'))}</span>
            <select name="kind">
              <option value="family">${esc(t('ws_kind_family'))}</option>
              <option value="business">${esc(t('ws_kind_business'))}</option>
              <option value="organisation">${esc(t('ws_kind_organisation'))}</option>
            </select></label>
          <label class="field"><span>${esc(t('ws_name'))}</span><input type="text" name="name" required maxlength="60"></label>
        </div>
        <button class="btn btn-primary" type="submit">${esc(t('ws_create'))}</button>
      </form>
    </section>

    <section class="card section">
      <h2>${esc(t('memory_title'))}</h2>
      ${mem.length ? `<div class="list">${mem.map((m) => `<div class="item"><div class="item-main"><div class="item-title">${esc(m.text_value || '')}</div><div class="item-sub">${esc(m.kind)} · ${esc(m.key)}</div></div><div class="item-side"><button class="btn btn-sm" data-forget="${esc(m.id)}">${esc(t('memory_forget'))}</button></div></div>`).join('')}</div>` : `<p class="muted">${esc(t('memory_empty'))}</p>`}
    </section>

    <section class="card section">
      <div class="row-between"><h2>${esc(t('rep_title'))}</h2><a class="btn btn-sm" href="reports.html">${esc(t('rep_title'))}</a></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_export'))}</h2>
      <div class="row">
        <button class="btn btn-sm" id="more-export-json">${esc(t('rep_export_json'))}</button>
        <button class="btn btn-sm" id="more-export-csv">${esc(t('rep_export_csv'))}</button>
      </div>
    </section>

    <section class="card section">
      <h2>${esc(t('nav_service'))}</h2>
      <p class="muted">${esc(t('sv_demo_note'))}</p>
      <a class="btn" href="service.html">${esc(t('sv_title'))}</a>
    </section>

    <section class="card section">
      <h2>${esc(t('more_install_title'))}</h2>
      <p class="muted">${esc(t('more_install_text'))}</p>
    </section>

    <section class="card section">
      <h2>${esc(t('more_about'))}</h2>
      <p class="muted">${esc(t('more_about_text'))}</p>
    </section>

    <section class="card section">
      <h2>${esc(t('more_account'))}</h2>
      <p class="muted">${esc(t('signed_in_as', { email: state.user.email || '' }))}</p>
      <button class="btn" id="more-logout">${esc(t('logout'))}</button>
    </section>`;

  main.querySelector('#more-lang').addEventListener('change', (e) => setLang(e.target.value));
  main.querySelector('#more-join').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = main.querySelector('#more-code').value;
    if (await joinWithCode(code)) setTimeout(() => location.reload(), 600);
  });
  main.querySelector('#more-create').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.name.value.trim();
    if (!name) return;
    try {
      await db.createWorkspace(f.kind.value, name, state.user.id);
      toast(t('confirm_saved'));
      setTimeout(() => location.reload(), 500);
    } catch { toast(t('error_generic')); }
  });
  main.querySelector('#more-export-json').addEventListener('click', async () => {
    try {
      const [commitments, requests, vendors, bookings, memory, sessions] = await Promise.all([
        db.listCommitments(ws.id).catch(() => []),
        db.service.listRequests(ws.id).catch(() => []),
        db.service.listVendors(ws.id).catch(() => []),
        db.service.listBookings(ws.id).catch(() => []),
        db.memory.list(ws.id).catch(() => []),
        db.listSessions(state.user.id).catch(() => [])
      ]);
      const text = buildExport(
        { commitments, service_requests: requests, vendors, bookings, memory_items: memory, learning_sessions: sessions },
        { workspace: ws.name }
      );
      downloadText(`dailysarvam-${Date.now()}.json`, text, 'application/json');
      toast(t('confirm_saved'));
    } catch { toast(t('error_generic')); }
  });
  main.querySelector('#more-export-csv').addEventListener('click', async () => {
    try {
      const commitments = await db.listCommitments(ws.id).catch(() => []);
      const expenses = commitments.filter((c) => c.kind === 'expense');
      downloadText(`dailysarvam-expenses-${Date.now()}.csv`, expensesToCsv(expenses), 'text/csv');
      toast(t('confirm_saved'));
    } catch { toast(t('error_generic')); }
  });
  main.querySelectorAll('[data-forget]').forEach((b) => b.addEventListener('click', async () => {
    try { await db.memory.remove(b.dataset.forget); toast(t('confirm_saved')); renderMore(); } catch { toast(t('error_generic')); }
  }));
  main.querySelector('#more-logout').addEventListener('click', async () => {
    await db.signOut();
    location.href = 'index.html';
  });
}
