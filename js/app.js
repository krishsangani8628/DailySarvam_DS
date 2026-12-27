/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — app shell, dashboard (DO) and money (SAVE) pages, voice + confirm sheets.
import { LANGS, LANG_NAMES, loadRuntimeConfig } from './config.js';
import { initI18n, t, getLang, setLang, applyI18n } from './i18n.js';
import { localeFor } from './locale.js';
import { db, isLocal, flushQueue, queueSize } from './supabase.js';
import * as sarvam from './sarvam.js';
import { createRecorder, transcribeBlob, browserListen, micSupported } from './voice.js';
import { localExtract, parseExtractResponse, toInsert, summarize, isOverdue, draftFollowup } from './commitments.js';
import { extractMemory } from './memory.js';
import { remindersForCommitments, dueReminders, snooze } from './reminders.js';
import { buildInsights } from './insights.js';
import { searchAll } from './search.js';
import { isSupported, notifyDue } from './notify.js';
import { issueService } from './issue-store.js';
import { seedDemoIfAsked } from './demo-seed.js';
import { attentionToday, categoryOf, isOpen, commitmentState } from './issue-engine.js';
import {
  formatINR, sumAmounts, sumByCategory, monthlyTotal, budgetStatus, pendingPayments,
  paymentDirection, dateKey, CATEGORIES, CATEGORY_LABEL_KEYS
} from './expenses.js';

export const state = { user: null, workspaces: [], workspace: null, members: [] };

let pageRerender = null;
// Reminders already shown as a system notification this session (notifyDue skips them).
const notifiedReminders = new Set();
export function onRerender(fn) { pageRerender = fn; }

export function $(sel, root = document) { return root.querySelector(sel); }
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// One delegated click handler per page. Assigning `onclick` replaces the previous
// handler, so re-rendering a page never stacks duplicate listeners.
function setMainClick(handler) {
  const main = document.getElementById('main');
  if (main) main.onclick = handler;
}

// Shared sheet behaviour: backdrop click, [data-close] buttons, Escape key, and
// focus returned to where the user was before the sheet opened.
const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
function trapTab(box) {
  return (e) => {
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll(FOCUSABLE)].filter((n) => !n.disabled && n.offsetParent !== null);
    if (!f.length) return;
    const a = f[0]; const z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    else if (!box.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
  };
}
function bindSheet(backdrop, initial) {
  const prev = document.activeElement;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (prev && typeof prev.focus === 'function' && document.contains(prev)) prev.focus();
  };
  const trap = trapTab(backdrop);
  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else trap(e); };
  document.addEventListener('keydown', onKey);
  if (initial && typeof initial.focus === 'function') initial.focus();
  backdrop.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  return close;
}

/* ------------------------------------------------------------------ boot */

export async function boot() {
  await loadRuntimeConfig();
  await initI18n();
  registerSW();
  setupOffline();

  state.user = await db.getUser();
  if (!state.user) { location.href = 'index.html'; throw new Error('NO_AUTH'); }

  state.workspaces = await db.listWorkspaces();
  if (!state.workspaces.length) {
    const ws = await db.createWorkspace('personal', t('ws_kind_personal'), state.user.id);
    state.workspaces = [ws];
  }
  let saved = null;
  try { saved = localStorage.getItem('ds_ws'); } catch { /* ignore */ }
  state.workspace = state.workspaces.find((w) => w.id === saved) || state.workspaces[0];
  try { localStorage.setItem('ds_ws', state.workspace.id); } catch { /* ignore */ }
  await loadMembers();

  // ?demo=1 in demo mode writes four sample issues to this device only
  try { await seedDemoIfAsked(state); } catch { /* a demo seed must never block the app */ }

  renderShell();
  if (isLocal()) showDemoBanner();
  document.addEventListener('ds:lang', () => {
    renderShell();
    const demo = document.getElementById('demo-banner');
    if (demo) demo.textContent = t('demo_mode');
    const off = document.getElementById('offline-banner');
    if (off && !off.hidden) off.textContent = t('offline');
    if (pageRerender) pageRerender();
  });
  return state;
}

export async function loadMembers() {
  try { state.members = await db.listMembers(state.workspace.id); } catch { state.members = []; }
  return state.members;
}

function registerSW() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(() => { /* offline features degrade quietly */ });
  });
}

function setupOffline() {
  const banner = document.getElementById('offline-banner');
  const update = async () => {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (banner) {
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      banner.hidden = !offline;
      const q = queueSize();
      banner.textContent = q ? `${t('offline')} (${q})` : t('offline');
    }
    if (!offline) {
      const n = await flushQueue();
      if (n > 0) toast(t('online_again'));
    }
  };
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  update();
}

function showDemoBanner() {
  if (document.getElementById('demo-banner')) return;
  const d = document.createElement('div');
  d.id = 'demo-banner';
  d.className = 'offline-banner';
  d.textContent = t('demo_mode');
  document.body.insertBefore(d, document.body.firstChild);
}

/* ------------------------------------------------------------------ shell */

// Repositioned around the Open Initiative identity: the centre is reporting a
// problem and moving it to a verified resolution. Money, learning and the
// shared workspace remain reachable — as outcomes of that, not as the product.
const NAV = [
  { key: 'home', href: 'dashboard.html', label: 'nav_home' },
  { key: 'issues', href: 'issues.html', label: 'nav_issues' },
  { key: 'mic' },                                    // → report.html: report a problem
  { key: 'service', href: 'service.html', label: 'nav_home_services' },
  { key: 'more', href: 'more.html', label: 'nav_more' }
];

// The full map, shown in the header (workspace-dependent sections included).
export const SIDE_NAV = [
  { key: 'home', href: 'dashboard.html', label: 'nav_home' },
  { key: 'report', href: 'report.html', label: 'nav_report' },
  { key: 'issues', href: 'issues.html', label: 'nav_issues' },
  { key: 'service', href: 'service.html', label: 'nav_home_services' },
  { key: 'society', href: 'family.html', label: 'nav_society' },
  { key: 'business', href: 'business.html', label: 'nav_business' },
  { key: 'records', href: 'records.html', label: 'nav_records' },
  { key: 'more', href: 'more.html', label: 'nav_more' }
];

export function pageForKind(kind) {
  if (kind === 'family') return 'family.html';
  if (kind === 'business') return 'business.html';
  if (kind === 'organisation') return 'organisation.html';
  return 'dashboard.html';
}

function navLinks() {
  return SIDE_NAV.map((n) => `<a href="${n.href}" data-nav="${n.key}">${esc(t(n.label))}</a>`);
}

const PAGE_TITLE_KEYS = {
  dashboard: 'nav_home',
  report: 'nav_report',
  issues: 'nav_issues',
  issue: 'open_issue',
  records: 'nav_records',
  service: 'nav_home_services',
  family: 'nav_society',
  business: 'nav_business',
  organisation: 'org_title',
  money: 'money_title',
  learn: 'nav_learn',
  more: 'more_title',
  reports: 'rep_title'
};

let langDocBound = false;
function closeAllLangMenus() {
  document.querySelectorAll('.lang-menu').forEach((m) => { m.hidden = true; });
  document.querySelectorAll('.lang-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}

function renderLangSwitcherHtml(idPrefix) {
  const cur = getLang();
  const options = LANGS.map((l) => `
    <button type="button" class="lang-option${l === cur ? ' is-active' : ''}" role="option" data-lang="${l}" aria-selected="${l === cur ? 'true' : 'false'}">
      <span>${esc(LANG_NAMES[l])}</span>
      <span class="lang-check" aria-hidden="true">${l === cur ? '✓' : ''}</span>
    </button>`).join('');
  return `
    <div class="lang-switcher" data-lang-switcher>
      <button type="button" class="btn btn-sm lang-btn" id="${idPrefix}-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(t('language'))}">
        <span aria-hidden="true">🌐</span>
        <span class="lang-btn-label">${esc(LANG_NAMES[cur] || LANG_NAMES.en)}</span>
        <span aria-hidden="true">▾</span>
      </button>
      <div class="lang-menu" id="${idPrefix}-menu" role="listbox" aria-label="${esc(t('language'))}" hidden>${options}</div>
    </div>`;
}

function bindLangSwitcher(root) {
  const box = root && root.querySelector('[data-lang-switcher]');
  if (!box) return;
  const btn = box.querySelector('.lang-btn');
  const menu = box.querySelector('.lang-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = menu.hidden;
    closeAllLangMenus();
    menu.hidden = !opening;
    btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });
  box.querySelectorAll('.lang-option[data-lang]').forEach((opt) => {
    opt.addEventListener('click', async () => {
      closeAllLangMenus();
      await setLang(opt.dataset.lang);
    });
  });
  if (!langDocBound && typeof document !== 'undefined') {
    langDocBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target || !e.target.closest || !e.target.closest('[data-lang-switcher]')) closeAllLangMenus();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllLangMenus();
    });
  }
}

function applyPageTitle() {
  if (typeof document === 'undefined') return;
  const page = document.body ? document.body.dataset.page : '';
  if (page === 'landing') {
    document.title = `DailySarvam — ${t('landing_sub')}`;
    return;
  }
  const key = PAGE_TITLE_KEYS[page];
  if (key) document.title = `DailySarvam — ${t(key)}`;
}

function renderShell() {
  const header = document.getElementById('app-header');
  if (header && state.workspace) {
    const wsOptions = state.workspaces.map((w) =>
      `<option value="${esc(w.id)}" ${w.id === state.workspace.id ? 'selected' : ''}>${esc(w.name)} · ${esc(t('ws_kind_' + w.kind))}</option>`).join('');
    header.className = 'app-header';
    header.innerHTML = `
      <a class="brand" href="dashboard.html">DailySarvam</a>
      <div class="header-controls">
        <select id="ws-select" aria-label="${esc(t('workspace'))}">${wsOptions}</select>
        ${renderLangSwitcherHtml('lang')}
      </div>
      <nav class="side-nav" aria-label="${esc(t('nav_main'))}">${navLinks().join('')}</nav>`;
    header.querySelector('#ws-select').addEventListener('change', (e) => switchWorkspace(e.target.value));
    bindLangSwitcher(header);
  }

  const nav = document.getElementById('app-nav');
  if (nav) {
    nav.className = 'bottom-nav';
    nav.setAttribute('aria-label', t('nav_main'));
    nav.innerHTML = NAV.map((n) => {
      if (n.key === 'mic') {
        // the primary action of the product: report a problem, by voice
        return `<a class="mic-btn" id="mic-btn" href="report.html" aria-label="${esc(t('nav_report'))}" title="${esc(t('nav_report'))}">🎤</a>`;
      }
      return `<a href="${n.href}" data-nav="${n.key}">${esc(t(n.label))}</a>`;
    }).join('');
    // dashboard.html is the "home" item in the nav (data-page="dashboard" vs key "home")
    const rawPage = document.body.dataset.page || '';
    const page = rawPage === 'dashboard' ? 'home' : rawPage;
    nav.querySelectorAll('a[data-nav]').forEach((a) => {
      if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
    });
    if (header) header.querySelectorAll('.side-nav a[data-nav]').forEach((a) => {
      if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
    });
  }
  applyI18n();
  applyPageTitle();
}

export async function switchWorkspace(id) {
  const ws = state.workspaces.find((w) => w.id === id);
  if (!ws) return;
  state.workspace = ws;
  try { localStorage.setItem('ds_ws', ws.id); } catch { /* ignore */ }
  await loadMembers();
  const target = pageForKind(ws.kind);
  const here = (location.pathname.split('/').pop() || 'dashboard.html');
  if (target !== here && !(ws.kind === 'personal' && (here === 'money.html' || here === 'dashboard.html'))) {
    location.href = target;
  } else {
    renderShell();
    if (pageRerender) pageRerender();
  }
}

export function toast(msg, ms = 2400) {
  let el = document.getElementById('ds-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ds-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.hidden = true;
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.hidden = true; }, ms);
}

/* ------------------------------------------------------------------ formatting helpers */

export function fmtDue(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const time = d.toLocaleTimeString(localeFor(), { hour: '2-digit', minute: '2-digit' });
  if (dateKey(d) === dateKey(now)) return time;
  return d.toLocaleDateString(localeFor(), { day: '2-digit', month: 'short' }) + ' ' + time;
}

export function chipClass(status) {
  if (status === 'done') return 'chip-done';
  if (status === 'verified') return 'chip-verified';
  if (status === 'confirmed') return '';
  return 'chip-pending';
}

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function fromLocalInput(v) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function memberName(userId) {
  const m = state.members.find((x) => x.user_id === userId);
  return m ? m.display_name : '';
}

export function getBudget() {
  try { return Number(localStorage.getItem(`ds_budget_${state.workspace.id}`)) || 0; } catch { return 0; }
}

export function setBudget(n) {
  try { localStorage.setItem(`ds_budget_${state.workspace.id}`, String(Number(n) || 0)); } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ voice + confirm sheets */

async function extractItems(text, source) {
  try {
    if (await sarvam.proxyReady()) {
      const res = await sarvam.extract(text, getLang());
      const items = parseExtractResponse(res && res.items ? res.items : res);
      if (items.length) return items;
    }
  } catch { /* offline, quota, no auth → local rules below */ }
  return localExtract(text, new Date());
}

export function openVoiceSheet(opts = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="vs-title">
      <div class="sheet-head">
        <h2 id="vs-title">${esc(t('mic_title'))}</h2>
        <button class="btn btn-ghost btn-sm" data-close>${esc(t('close'))}</button>
      </div>
      <p class="muted">${esc(t('mic_hint'))}</p>
      <div class="row" style="justify-content:center;margin:.5rem 0 .75rem">
        <button class="record-btn" id="vs-rec" aria-label="${esc(t('mic_record_start'))}">🎤</button>
      </div>
      <p class="mic-status" id="vs-status" data-state="idle" aria-live="polite"></p>
      <label class="field"><span>${esc(t('mic_type_instead'))}</span>
        <textarea id="vs-text" placeholder="${esc(t('mic_example'))}"></textarea></label>
      <div class="row">
        <button class="btn btn-primary grow" id="vs-go">${esc(t('mic_process'))}</button>
        <button class="btn" data-close>${esc(t('cancel'))}</button>
      </div>
    </div>`;
  document.body.appendChild(backdrop);

  const close = bindSheet(backdrop);
  const statusEl = backdrop.querySelector('#vs-status');
  const textEl = backdrop.querySelector('#vs-text');
  const recBtn = backdrop.querySelector('#vs-rec');
  const goBtn = backdrop.querySelector('#vs-go');
  const setRecLabel = (recording) => recBtn.setAttribute('aria-label', t(recording ? 'mic_record_stop' : 'mic_record_start'));
  const setStatus = (msg, st) => { statusEl.textContent = msg; statusEl.dataset.state = st || 'idle'; };
  let recorder = null;

  textEl.focus();

  const runProcess = async (text, source) => {
    const clean = String(text || '').trim();
    if (!clean) { setStatus(t('mic_error'), 'error'); return; }
    setStatus(t('mic_processing'), 'processing');
    const items = await extractItems(clean, source);
    if (!items.length) { setStatus(t('confirm_empty'), 'error'); return; }
    setStatus(t('mic_done'), 'done');
    close();
    openConfirmSheet(items, { source, onSaved: opts.onSaved, text: clean });
  };

  recBtn.addEventListener('click', async () => {
    if (recorder && recorder.isRecording()) {
      setStatus(t('mic_processing'), 'processing');
      recBtn.classList.remove('recording');
      recBtn.textContent = '🎤';
      setRecLabel(false);
      const blob = await recorder.stop();
      recorder = null;
      if (!blob) { setStatus(t('mic_error'), 'error'); return; }
      try {
        const r = await transcribeBlob(blob);
        textEl.value = r.text;
        await runProcess(r.text, 'voice');
      } catch {
        try {
          const r2 = await browserListen();
          textEl.value = r2.text;
          await runProcess(r2.text, 'voice');
        } catch {
          setStatus(t('mic_error'), 'error');
        }
      }
      return;
    }
    if (!micSupported()) {
      try {
        setStatus(t('mic_listening'), 'listening');
        const r = await browserListen();
        textEl.value = r.text;
        await runProcess(r.text, 'voice');
      } catch { setStatus(t('mic_error'), 'error'); }
      return;
    }
    try {
      recorder = createRecorder();
      await recorder.start();
      recBtn.classList.add('recording');
      recBtn.textContent = '⏹';
      setRecLabel(true);
      setStatus(t('mic_listening'), 'listening');
    } catch {
      setStatus(t('mic_error'), 'error');
    }
  });

  goBtn.addEventListener('click', () => runProcess(textEl.value, 'text'));
}

export function openConfirmSheet(items, opts = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  const kindOptions = (sel) => ['task', 'expense', 'payment'].map((k) =>
    `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(t('kind_' + k))}</option>`).join('');
  const catOptions = (sel) => CATEGORIES.map((c) =>
    `<option value="${c}" ${c === sel ? 'selected' : ''}>${esc(t(CATEGORY_LABEL_KEYS[c]))}</option>`).join('');
  const repeatOptions = (sel) => [['', 'rec_none'], ['daily', 'rec_daily'], ['weekly', 'rec_weekly'], ['monthly', 'rec_monthly']].map(([v, k]) =>
    `<option value="${v}" ${v === (sel || '') ? 'selected' : ''}>${esc(t(k))}</option>`).join('');

  const rowHtml = (r, i) => `
    <div class="sheet-item" data-i="${i}">
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('kind'))}</span><select data-f="kind">${kindOptions(r.kind)}</select></label>
        <label class="field"><span>${esc(t('amount'))}</span><input type="number" inputmode="decimal" min="0" step="0.01" data-f="amount" value="${r.amount == null ? '' : esc(r.amount)}"></label>
      </div>
      <label class="field"><span>${esc(t('title'))}</span><input type="text" data-f="title" value="${esc(r.title || '')}"></label>
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('money_due'))}</span><input type="datetime-local" data-f="due_at" value="${esc(toLocalInput(r.due_at))}"></label>
        <label class="field"><span>${esc(t('person'))}</span><input type="text" data-f="person" value="${esc(r.person || r.counterparty || '')}"></label>
      </div>
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('category'))}</span><select data-f="category">${catOptions(r.category || 'other')}</select></label>
        <label class="field"><span>${esc(t('rec_label'))}</span><select data-f="repeat">${repeatOptions(r.repeat || '')}</select></label>
      </div>
      <button class="btn btn-sm btn-ghost" data-del>${esc(t('delete'))}</button>
    </div>`;

  backdrop.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="cs-title">
      <div class="sheet-head">
        <h2 id="cs-title">${esc(t('confirm_title'))}</h2>
        <button class="btn btn-ghost btn-sm" data-close>${esc(t('close'))}</button>
      </div>
      <p class="muted">${esc(t('confirm_hint'))}</p>
      <div id="cs-rows"></div>
      <div class="row" style="margin-top:.5rem">
        <button class="btn btn-primary grow" id="cs-save">${esc(t('confirm_save_all'))}</button>
        <button class="btn" data-close>${esc(t('cancel'))}</button>
      </div>
    </div>`;
  document.body.appendChild(backdrop);

  const rowsEl = backdrop.querySelector('#cs-rows');
  const renderRows = () => { rowsEl.innerHTML = items.map(rowHtml).join(''); };
  renderRows();

  const close = bindSheet(backdrop, backdrop.querySelector('#cs-rows input, #cs-rows select, #cs-rows textarea'));

  rowsEl.addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (!del) return;
    const row = del.closest('.sheet-item');
    const i = Number(row.dataset.i);
    items.splice(i, 1);
    if (!items.length) { close(); return; }
    renderRows();
  });

  backdrop.querySelector('#cs-save').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const read = [...rowsEl.querySelectorAll('.sheet-item')].map((el) => ({
      kind: el.querySelector('[data-f="kind"]').value,
      title: el.querySelector('[data-f="title"]').value.trim(),
      amount: el.querySelector('[data-f="amount"]').value === '' ? null : Number(el.querySelector('[data-f="amount"]').value),
      due_at: fromLocalInput(el.querySelector('[data-f="due_at"]').value),
      person: el.querySelector('[data-f="person"]').value.trim() || null,
      category: el.querySelector('[data-f="category"]').value || null,
      repeat: el.querySelector('[data-f="repeat"]').value || ''
    })).filter((r) => r.title);
    if (!read.length) return;
    const payload = read.map((r) => {
      const item = { ...r, counterparty: r.kind === 'payment' ? r.person : null };
      delete item.repeat;
      // a chosen repeat is stored on the commitment as meta.recurrence
      if (r.repeat) item.meta = { recurrence: { type: r.repeat, interval: 1 } };
      return toInsert(item, { workspace_id: state.workspace.id, created_by: state.user.id, source: opts.source || 'text' });
    });
    btn.disabled = true;
    try {
      const res = await db.insertCommitments(payload);
      // one in-app reminder for every task that has a due date
      try {
        const rems = remindersForCommitments((res && res.data) || [], new Date());
        if (rems.length) await db.reminders.insert(rems);
      } catch { /* reminders are best-effort */ }
      // memory is saved only after the user confirmed the sheet (never from raw voice)
      if (opts.text) {
        try {
          const mems = extractMemory(opts.text);
          if (mems.length) await db.memory.upsert(state.workspace.id, state.user.id, mems);
        } catch { /* memory is best-effort, it must never block the save */ }
      }
      toast(res && res.queued ? t('confirm_queued') : t('confirm_saved'));
      close();
      if (opts.onSaved) opts.onSaved();
    } catch {
      toast(t('error_generic'));
      btn.disabled = false;
    }
  });
}

/* ------------------------------------------------------------------ shared cards */

function taskCard(c) {
  const over = isOverdue(c, new Date());
  const done = c.status === 'done' || c.status === 'verified';
  const who = c.assigned_to ? memberName(c.assigned_to) : '';
  return `<div class="commit-card ${over ? 'is-overdue' : ''} ${done ? 'is-done' : ''}">
    <div class="item-main">
      <div class="commit-title">${esc(c.title)}</div>
      <div class="commit-meta">
        ${c.due_at ? `<span class="due-badge ${over ? 'overdue' : ''}">${esc(fmtDue(c.due_at))}</span>` : ''}
        ${c.counterparty ? `<span>${esc(c.counterparty)}</span>` : ''}
        ${who ? `<span>${esc(who)}</span>` : ''}
        <span class="chip ${chipClass(c.status)}">${esc(t('status_' + c.status))}</span>
      </div>
    </div>
    ${done ? '' : `<button class="btn btn-sm" data-done="${esc(c.id)}">${esc(t('money_mark_done'))}</button>`}
  </div>`;
}

export function paymentCard(p) {
  const over = isOverdue(p, new Date());
  const dir = paymentDirection(p) === 'payable' ? t('money_payable') : t('money_receivable');
  const inv = p.meta && p.meta.invoice ? p.meta.invoice : '';
  return `<div class="commit-card payment-card ${over ? 'is-overdue' : ''}">
    <div class="item-main">
      <div class="commit-title">${esc(p.counterparty || p.title)}</div>
      <div class="commit-meta">
        <span class="expense-amount">${esc(formatINR(p.amount))}</span>
        ${inv ? `<span>${esc(inv)}</span>` : ''}
        ${p.due_at ? `<span class="due-badge ${over ? 'overdue' : ''}">${esc(fmtDue(p.due_at))}</span>` : ''}
        <span class="chip chip-muted">${esc(dir)}</span>
      </div>
      <div class="row" style="margin-top:.4rem">
        <button class="btn btn-sm" data-followup="${esc(p.id)}">${esc(t('money_followup'))}</button>
        <button class="btn btn-sm btn-primary" data-verified="${esc(p.id)}">${esc(t('money_mark_verified'))}</button>
      </div>
    </div>
  </div>`;
}

function weeklyBars(commitments, now) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const k = dateKey(d);
    const done = commitments.filter((c) => (c.status === 'done' || c.status === 'verified') && dateKey(new Date(c.due_at || c.created_at)) === k).length;
    const pending = commitments.filter((c) => c.status === 'pending' && c.due_at && dateKey(new Date(c.due_at)) === k).length;
    days.push({ d, done, pending });
  }
  const max = Math.max(1, ...days.map((x) => x.done + x.pending));
  const cols = days.map((x) => {
    const total = x.done + x.pending;
    const h = Math.round((total / max) * 100);
    const wd = x.d.toLocaleDateString(localeFor(getLang()), { weekday: 'short' });
    return `<div class="week-col"><div class="week-track"><div class="week-bar" title="${esc(dateKey(x.d))}" style="height:${Math.max(h, 4)}%"><span style="height:${total ? Math.round((x.done / total) * 100) : 0}%"></span></div></div><div class="week-day">${esc(wd)}</div></div>`;
  });
  return `<div class="week-bars" role="img" aria-label="${esc(t('ws_weekly'))}">${cols.join('')}</div>`;
}

/* ------------------------------------------------------------------ dashboard (DO) */

export async function renderDashboard() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderDashboard());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  // --- the Open Initiative home: what needs attention today, who is being waited on ---
  let issues = []; let issueCmts = [];
  try {
    issues = await issueService.list(state.workspace.id);
    issueCmts = await issueService.commitments(state.workspace.id);
  } catch { /* the rest of the home page still works */ }
  const att = attentionToday({ issues, commitments: issueCmts }, new Date());
  const issueRow = (i) => `<a class="commit-card" href="issue.html?id=${encodeURIComponent(i.id)}">
      <span class="item-main">
        <span class="commit-title">${esc(i.title)}</span>
        <span class="commit-meta">
          <span class="chip chip-muted">${esc(t(categoryOf(i.category).labelKey))}</span>
          <span class="chip">${esc(t('st_' + String(i.status).toLowerCase()))}</span>
        </span>
      </span></a>`;
  const issueHome = `
    <section class="card section" id="home-issue-card">
      <div class="row-between">
        <h2>${esc(t('home_attention'))}</h2>
        <a class="btn btn-sm btn-primary" href="report.html">🎤 ${esc(t('nav_report'))}</a>
      </div>
      <p class="muted">${esc(t('home_ask_sub'))}</p>
      ${att.dueToday.concat(att.overdue).length
        ? `<div class="list">${att.dueToday.concat(att.overdue).slice(0, 4).map(issueRow).join('')}</div>`
        : `<p class="muted">${issues.length ? esc(t('issues_nothing_today')) : esc(t('home_no_issues'))}</p>`}
      ${att.waitingOn.length ? `<h3 style="margin-top:.7rem">${esc(t('home_waiting'))}</h3>
        <div class="list">${att.waitingOn.slice(0, 3).map(issueRow).join('')}</div>` : ''}
      ${att.recentlyResolved.length ? `<h3 style="margin-top:.7rem">${esc(t('home_recent_resolved'))}</h3>
        <div class="list">${att.recentlyResolved.slice(0, 3).map(issueRow).join('')}</div>` : ''}
      <p style="margin-top:.6rem"><a href="issues.html">${esc(t('nav_issues'))} →</a></p>
    </section>`;

  const all = await db.listCommitments(state.workspace.id);
  const now = new Date();
  const todayKey = dateKey(now);
  let rems = [];
  try { rems = await db.reminders.list(state.workspace.id); } catch { rems = []; }
  const due = dueReminders(rems, now);
  // one system notification per due reminder (never repeats for the same reminder)
  if (isSupported()) notifyDue(due, Date.now(), notifiedReminders);
  const tasks = all.filter((c) => c.kind === 'task');
  const expenses = all.filter((c) => c.kind === 'expense');
  const payments = pendingPayments(all, now);

  const todayTasks = tasks.filter((c) => c.due_at && dateKey(new Date(c.due_at)) === todayKey && c.status !== 'done' && c.status !== 'verified');
  const overdue = tasks.filter((c) => isOverdue(c, now));
  const shown = [...overdue, ...todayTasks.filter((c) => !overdue.includes(c))];
  const spentToday = sumAmounts(expenses.filter((c) => dateKey(c.due_at || c.created_at) === todayKey));
  const budget = getBudget();
  const b = budgetStatus(monthlyTotal(expenses, now), budget);
  const s = summarize(tasks, now);

  const dateStr = now.toLocaleDateString(localeFor(getLang()),
    { weekday: 'long', day: 'numeric', month: 'long' });

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('home_title'))}</h1>
      <p>${esc(dateStr)}</p>
      <div class="hero-amount">${esc(formatINR(spentToday))}</div>
      <p>${esc(t('home_spending'))}</p>
    </section>

    ${issueHome}

    ${due.length ? `<section class="card section" id="rem-card">
      <h2>${esc(t('rem_due'))}</h2>
      <div class="list">${due.map((r) => `<div class="commit-card is-overdue">
        <div class="item-main">
          <div class="commit-title">${esc(r.title)}</div>
          <div class="commit-meta"><span class="due-badge overdue">${esc(fmtDue(r.remind_at))}</span></div>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-primary" data-rem-done="${esc(r.id)}">${esc(t('rem_done'))}</button>
          <button class="btn btn-sm" data-rem-snooze="${esc(r.id)}">${esc(t('rem_snooze'))}</button>
        </div>
      </div>`).join('')}</div>
    </section>` : ''}

    <section class="stat-grid section">
      <div class="stat"><div class="stat-label">${esc(t('home_tasks'))}</div><div class="stat-value">${s.pending}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('home_spending'))}</div><div class="stat-value">${esc(formatINR(spentToday))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('home_budget_left'))}</div><div class="stat-value">${b.set ? esc(formatINR(b.remaining)) : '—'}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('home_overdue'))}</div><div class="stat-value">${s.overdue}</div></div>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_search'))}</h2>
      <label class="field"><span>${esc(t('rep_search'))}</span>
        <input type="search" id="home-search" placeholder="${esc(t('rep_search_ph'))}" aria-label="${esc(t('rep_search'))}" autocomplete="off"></label>
      <div class="list" id="home-search-results"></div>
    </section>

    <section class="section">
      <div class="row-between"><h2>${esc(t('home_tasks'))}</h2>
        <button class="btn btn-sm" id="home-add">${esc(t('home_add_text'))}</button></div>
      <div class="list" id="home-list">
        ${shown.length ? shown.map(taskCard).join('') : `<div class="empty"><p><strong>${esc(t('home_empty_title'))}</strong></p><p>${esc(t('home_empty_example'))}</p></div>`}
      </div>
    </section>

    ${payments.length ? `<section class="section"><h2>${esc(t('money_receivable'))}</h2><div class="list">${payments.slice(0, 3).map(paymentCard).join('')}</div></section>` : ''}

    <section class="card section">
      <div class="row-between"><h2>${esc(t('sv_title'))}</h2><a class="btn btn-sm" href="service.html">${esc(t('nav_service'))}</a></div>
      <p class="muted">${esc(t('sv_demo_note'))}</p>
    </section>

    <section class="section card weekly-card">
      <h2>${esc(t('home_weekly'))}</h2>
      <p class="muted">${esc(t('ws_weekly_done'))}: ${s.done} · ${esc(t('ws_weekly_pending'))}: ${s.pending}</p>
      ${weeklyBars(all, now)}
    </section>`;

  main.querySelector('#home-add').addEventListener('click', () => openVoiceSheet({ onSaved: () => renderDashboard() }));

  const searchInput = main.querySelector('#home-search');
  const searchOut = main.querySelector('#home-search-results');
  if (searchInput && searchOut) {
    searchInput.addEventListener('input', () => {
      const hits = searchAll(
        { commitments: all, serviceRequests: [], vendors: [], memory: [], sessions: [] },
        searchInput.value, 6);
      searchOut.innerHTML = hits.length ? hits.map((h) => `<a class="commit-card" href="${esc(h.href)}">
        <span class="item-main">
          <span class="commit-title">${esc(h.title)}</span>
          ${h.subtitle ? `<span class="item-sub">${esc(h.subtitle)}</span>` : ''}
        </span>
      </a>`).join('') : '';
    });
  }

  setMainClick(async (e) => {
    const remDone = e.target.closest('[data-rem-done]');
    if (remDone) {
      try { await db.reminders.update(remDone.dataset.remDone, { status: 'sent' }); renderDashboard(); } catch { toast(t('error_generic')); }
      return;
    }
    const remSnooze = e.target.closest('[data-rem-snooze]');
    if (remSnooze) {
      try {
        const cur = rems.find((r) => r.id === remSnooze.dataset.remSnooze);
        if (cur) await db.reminders.update(cur.id, snooze(cur, 30, new Date()));
        toast(t('rem_snoozed'));
        renderDashboard();
      } catch { toast(t('error_generic')); }
      return;
    }
    const doneBtn = e.target.closest('[data-done]');
    if (doneBtn) {
      try { await db.updateCommitment(doneBtn.dataset.done, { status: 'done' }); renderDashboard(); } catch { toast(t('error_generic')); }
      return;
    }
    const v = e.target.closest('[data-verified]');
    if (v) { await markVerified(v.dataset.verified); return; }
    const f = e.target.closest('[data-followup]');
    if (f) { await showFollowup(f.dataset.followup); }
  });
}

async function markVerified(id) {
  try { await db.updateCommitment(id, { status: 'verified' }); toast(t('confirm_saved')); if (pageRerender) pageRerender(); }
  catch { toast(t('error_generic')); }
}

/* ------------------------------------------------------------------ money (SAVE) */

export async function renderMoney() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderMoney());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  const all = await db.listCommitments(state.workspace.id);
  const now = new Date();
  const todayKey = dateKey(now);
  const expenses = all.filter((c) => c.kind === 'expense');
  const todayExp = expenses.filter((c) => dateKey(c.due_at || c.created_at) === todayKey);
  const spentToday = sumAmounts(todayExp);
  const monthTotal = monthlyTotal(expenses, now);
  const budget = getBudget();
  const b = budgetStatus(monthTotal, budget);
  const pending = pendingPayments(all, now);
  const receivable = pending.filter((p) => paymentDirection(p) === 'receivable');
  const payable = pending.filter((p) => paymentDirection(p) === 'payable');
  const cats = sumByCategory(expenses.filter((c) => dateKey(c.due_at || c.created_at).startsWith(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)));
  const maxCat = Math.max(1, ...cats.map((c) => c.total));
  const insights = buildInsights({ expenses, budget: getBudget() }, new Date());

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('money_title'))}</h1>
      <div class="hero-amount">${esc(formatINR(spentToday))}</div>
      <p>${esc(t('money_today_total'))}</p>
    </section>

    <section class="stat-grid section">
      <div class="stat"><div class="stat-label">${esc(t('money_month_total'))}</div><div class="stat-value">${esc(formatINR(monthTotal))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('money_budget'))}</div><div class="stat-value">${budget ? esc(formatINR(budget)) : '—'}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('money_receivable'))}</div><div class="stat-value">${esc(formatINR(sumAmounts(receivable)))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('money_payable'))}</div><div class="stat-value">${esc(formatINR(sumAmounts(payable)))}</div></div>
    </section>

    <section class="card section">
      <h2>${esc(t('money_budget'))}</h2>
      ${b.set ? `
        <div class="progress ${b.over ? 'over' : ''}" role="img" aria-label="${esc(t('money_budget_used', { pct: b.pct }))}"><span style="width:${Math.min(b.pct, 100)}%"></span></div>
        <p class="muted">${esc(t('money_budget_used', { pct: b.pct }))} · ${b.over ? esc(t('money_over_budget', { amt: formatINR(b.over) })) : esc(formatINR(b.remaining))}</p>` : ''}
      <form class="row" id="budget-form">
        <input type="number" min="0" step="100" id="budget-input" value="${budget || ''}" aria-label="${esc(t('money_budget'))}" placeholder="${esc(t('money_budget'))}">
        <button class="btn" type="submit">${esc(t('money_set_budget'))}</button>
      </form>
    </section>

    <section class="card section">
      <h2>${esc(t('rep_insights'))}</h2>
      ${insights.length ? `<div class="list">${insights.map((i) => `<div class="expense-row">
        <div>${esc(i.note)}</div>
        <div class="expense-amount">${esc(i.value)}</div>
      </div>`).join('')}</div>` : `<p class="muted">${esc(t('rep_no_data'))}</p>`}
    </section>

    <section class="card section">
      <h2>${esc(t('money_by_category'))}</h2>
      ${cats.length ? cats.map((c) => `<div class="bar"><span>${esc(t(CATEGORY_LABEL_KEYS[c.category] || 'cat_other'))}</span><div class="bar-meter"><span style="width:${Math.round((c.total / maxCat) * 100)}%"></span></div><span class="expense-amount">${esc(formatINR(c.total))}</span></div>`).join('')
    : `<p class="muted">${esc(t('money_empty'))}</p>`}
    </section>

    <section class="section">
      <div class="row-between"><h2>${esc(t('money_list'))}</h2>
        <button class="btn btn-sm" id="money-add">${esc(t('money_add_expense'))}</button></div>
      ${todayExp.length ? `<div class="list">${todayExp.map((c) => `<div class="expense-row"><div><div>${esc(c.title)}</div><div class="item-sub">${esc(t(CATEGORY_LABEL_KEYS[c.category] || 'cat_other'))}</div></div><div class="expense-amount">${esc(formatINR(c.amount))}</div></div>`).join('')}</div>`
    : `<div class="empty">${esc(t('money_empty'))}</div>`}
    </section>

    <section class="section">
      <h2>${esc(t('money_receivable'))}</h2>
      <div class="list">${receivable.length ? receivable.map(paymentCard).join('') : `<div class="empty">${esc(t('money_no_payments'))}</div>`}</div>
    </section>
    <section class="section">
      <h2>${esc(t('money_payable'))}</h2>
      <div class="list">${payable.length ? payable.map(paymentCard).join('') : `<div class="empty">${esc(t('money_no_payments'))}</div>`}</div>
    </section>

    <section class="card section">
      <h2>${esc(t('money_new_payment'))}</h2>
      <form id="pay-form">
        <label class="field"><span>${esc(t('money_counterparty'))}</span><input type="text" name="party" required maxlength="120"></label>
        <label class="field"><span>${esc(t('money_invoice'))}</span><input type="text" name="invoice" maxlength="60"></label>
        <div class="sheet-grid">
          <label class="field"><span>${esc(t('amount'))}</span><input type="number" name="amount" min="0" step="0.01" required></label>
          <label class="field"><span>${esc(t('money_due'))}</span><input type="date" name="due"></label>
        </div>
        <label class="field"><span>${esc(t('kind_payment'))}</span>
          <select name="direction"><option value="receivable">${esc(t('money_receivable'))}</option><option value="payable">${esc(t('money_payable'))}</option></select></label>
        <button class="btn btn-primary" type="submit">${esc(t('add'))}</button>
      </form>
    </section>`;

  main.querySelector('#money-add').addEventListener('click', () => openVoiceSheet({ onSaved: () => renderMoney() }));

  main.querySelector('#budget-form').addEventListener('submit', (e) => {
    e.preventDefault();
    setBudget(main.querySelector('#budget-input').value);
    toast(t('confirm_saved'));
    renderMoney();
  });

  main.querySelector('#pay-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const amount = Number(f.amount.value);
    if (!f.party.value.trim() || !(amount > 0)) return;
    const due = f.due.value ? new Date(f.due.value + 'T10:00:00').toISOString() : null;
    const row = toInsert({
      kind: 'payment', title: `${f.party.value.trim()}${f.invoice.value.trim() ? ' · ' + f.invoice.value.trim().toUpperCase() : ''}`,
      amount, counterparty: f.party.value.trim(), due_at: due, status: 'pending',
      meta: { invoice: f.invoice.value.trim().toUpperCase() || null, direction: f.direction.value }
    }, { workspace_id: state.workspace.id, created_by: state.user.id, source: 'manual' });
    try {
      await db.insertCommitments([row]);
      toast(t('confirm_saved'));
      renderMoney();
    } catch { toast(t('error_generic')); }
  });

  setMainClick(async (e) => {
    const v = e.target.closest('[data-verified]');
    if (v) { await markVerified(v.dataset.verified); return; }
    const f = e.target.closest('[data-followup]');
    if (f) await showFollowup(f.dataset.followup);
  });
}

export async function showFollowup(id) {
  const all = await db.listCommitments(state.workspace.id);
  const p = all.find((x) => x.id === id);
  if (!p) return;
  let text = '';
  try {
    if (await sarvam.proxyReady()) {
      const res = await sarvam.draft({
        counterparty: p.counterparty || '', invoice: (p.meta && p.meta.invoice) || '',
        amount: p.amount || 0, due: p.due_at ? new Date(p.due_at).toLocaleDateString(localeFor(getLang()), { day: '2-digit', month: 'short', year: 'numeric' }) : ''
      }, getLang());
      text = String((res && res.draft) || '').trim();
    }
  } catch { /* fall back to the local template */ }
  if (!text) text = draftFollowup(p, getLang());

  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="fd-title">
      <div class="sheet-head"><h2 id="fd-title">${esc(t('money_followup'))}</h2>
        <button class="btn btn-ghost btn-sm" data-close>${esc(t('close'))}</button></div>
      <textarea id="fd-text" rows="6" readonly>${esc(text)}</textarea>
      <div class="row" style="margin-top:.6rem">
        <button class="btn btn-primary grow" id="fd-copy">${esc(t('copy'))}</button>
        <a class="btn" id="fd-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${esc(t('money_whatsapp'))}</a>
      </div>
      <p class="muted">${esc(t('money_followup_copied'))}</p>
    </div>`;
  document.body.appendChild(backdrop);
  const close = bindSheet(backdrop, backdrop.querySelector('#fd-text'));
  backdrop.querySelector('#fd-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); toast(t('copied')); }
    catch { const ta = backdrop.querySelector('#fd-text'); ta.select(); try { document.execCommand('copy'); toast(t('copied')); } catch { toast(t('error_generic')); } }
  });
}

/* ------------------------------------------------------------------ landing (index.html) */

export async function initLanding() {
  await loadRuntimeConfig();
  await initI18n();
  registerSW();
  setupOffline();
  const user = await db.getUser();
  if (user) { location.href = 'dashboard.html'; return; }
  renderLanding();
  document.addEventListener('ds:lang', renderLanding);
}

function renderLanding() {
  const root = document.getElementById('landing');
  if (!root) return;
  const local = isLocal();
  applyPageTitle();
  root.innerHTML = `
    <div class="row-between" style="margin-bottom:.75rem">
      <strong class="brand">DailySarvam</strong>
      ${renderLangSwitcherHtml('landing-lang')}
    </div>
    <section class="hero">
      <h1>${esc(t('landing_title'))}</h1>
      <p>${esc(t('landing_sub'))}</p>
    </section>
    <section class="stat-grid section">
      <div class="stat"><div class="stat-label">${esc(t('f_issue_t'))}</div><div>${esc(t('f_issue_d'))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('f_track_t'))}</div><div>${esc(t('f_track_d'))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('f_resolve_t'))}</div><div>${esc(t('f_resolve_d'))}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('f_record_t'))}</div><div>${esc(t('f_record_d'))}</div></div>
    </section>
    <section class="card section">
      <h2>${esc(t('cta_login'))}</h2>
      ${local ? `
        <p class="muted">${esc(t('demo_note'))}</p>
        <a class="btn btn-primary btn-block" href="dashboard.html">${esc(t('cta_login'))}</a>` : `
        <form id="login-form">
          <label class="field"><span>${esc(t('email_label'))}</span>
            <input type="email" id="login-email" required autocomplete="email" placeholder="${esc(t('email_placeholder'))}"></label>
          <button class="btn btn-primary btn-block" type="submit">${esc(t('send_link'))}</button>
        </form>
        <form id="otp-form" hidden>
          <p class="muted">${esc(t('link_sent'))}</p>
          <label class="field"><span>${esc(t('otp_label'))}</span>
            <input type="text" id="otp-code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required></label>
          <button class="btn btn-primary btn-block" type="submit">${esc(t('verify_otp'))}</button>
        </form>`}
    </section>`;

  bindLangSwitcher(root);
  const lf = root.querySelector('#login-form');
  if (lf) {
    lf.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = root.querySelector('#login-email').value.trim();
      if (!email) return;
      try {
        const res = await db.signInWithOtp(email);
        if (res && res.error) { toast(t('error_generic')); return; }
        root.querySelector('#otp-form').hidden = false;
        root.querySelector('#otp-code').focus();
      } catch { toast(t('error_generic')); }
    });
    root.querySelector('#otp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = root.querySelector('#login-email').value.trim();
      const code = root.querySelector('#otp-code').value.trim();
      try {
        const res = await db.verifyOtp(email, code);
        if (res && res.error) { toast(t('error_generic')); return; }
        location.href = 'dashboard.html';
      } catch { toast(t('error_generic')); }
    });
  }
}
