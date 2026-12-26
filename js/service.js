/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — Service Execution Engine page (service.html).
// Demo mode: vendor calls are simulated (no telephony). The state machine,
// hard gates, ranking and the one-active-call rule follow docs/architecture.

import { t, getLang } from './i18n.js';
import { localeFor } from './locale.js';
import { db, getAccessToken } from './supabase.js';
import { state, esc, toast, onRerender } from './app.js';
import {
  SERVICE_TYPES, testVendors, screenCandidates, nextQueued, canStartCall, simulateCall,
  evaluateOutcome, quoteTotal, maskAddress, bookingGate, summarizeEngine, remoteScreen
} from './service-engine.js';
import { buildPersonalizedQuestions } from './memory.js';

let selectedId = null;

function fmtINR(n) {
  try { return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(n) || 0); }
  catch { return '₹' + (Number(n) || 0); }
}

function when(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(localeFor(getLang()), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

async function ensureVendors() {
  const ws = state.workspace;
  let vendors = await db.service.listVendors(ws.id);
  if (!vendors.length) {
    const rows = testVendors().map(({ id, ...rest }) => ({ ...rest, workspace_id: ws.id }));
    vendors = await db.service.saveVendors(rows);
  }
  return vendors;
}

export async function renderService() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderService());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  const ws = state.workspace;
  const requests = await db.service.listRequests(ws.id);
  if (!selectedId || !requests.some((r) => r.id === selectedId)) selectedId = requests[0] ? requests[0].id : null;
  const req = requests.find((r) => r.id === selectedId) || null;

  const vendors = await ensureVendors();
  const cands = req ? await db.service.listCandidates(req.id) : [];
  const attempts = await db.service.listAttempts(ws.id);
  const quotes = req ? await db.service.listQuotes(req.id) : [];
  let mem = [];
  try { mem = await db.memory.list(ws.id); } catch { mem = []; }
  const questions = req ? buildPersonalizedQuestions(req, mem) : [];
  const bookings = await db.service.listBookings(ws.id);
  const booking = req ? bookings.find((b) => b.request_id === req.id) : null;
  const sum = summarizeEngine(req, cands, attempts);

  const serviceOptions = SERVICE_TYPES.map((s) => `<option value="${s}">${esc(t('sv_service_' + s))}</option>`).join('');

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('sv_title'))}</h1>
      <p>${esc(t('sv_demo_note'))}</p>
    </section>

    <section class="card section">
      <h2>${esc(t('sv_new_request'))}</h2>
      <form id="sv-form">
        <label class="field"><span>${esc(t('sv_service_type'))}</span><select name="service_type">${serviceOptions}</select></label>
        <label class="field"><span>${esc(t('title'))}</span><input type="text" name="title" required maxlength="120"></label>
        <label class="field"><span>${esc(t('sv_description'))}</span><textarea name="description" maxlength="400"></textarea></label>
        <label class="field"><span>${esc(t('sv_locality'))}</span><input type="text" name="locality" maxlength="80"></label>
        <div class="sheet-grid">
          <label class="field"><span>${esc(t('sv_budget_max'))}</span><input type="number" name="budget_max_inr" min="1" step="1" required></label>
          <label class="field"><span>${esc(t('sv_budget_target'))}</span><input type="number" name="budget_target_inr" min="0" step="1"></label>
          <label class="field"><span>${esc(t('sv_min_exp'))}</span><input type="number" name="min_experience_years" min="0" max="50" value="3"></label>
          <label class="field"><span>${esc(t('sv_radius'))}</span><input type="number" name="radius_km" min="1" max="50" value="10"></label>
          <label class="field"><span>${esc(t('sv_max_attempts'))}</span><input type="number" name="max_attempts" min="1" max="20" value="5"></label>
        </div>
        <button class="btn btn-primary btn-block" type="submit">${esc(t('save'))}</button>
      </form>
    </section>

    <section class="section">
      <h2>${esc(t('sv_requests'))}</h2>
      <div class="list" id="sv-list">
        ${requests.length ? requests.map((r) => `
          <div class="commit-card ${r.id === selectedId ? '' : ''}" data-req="${esc(r.id)}" role="button" tabindex="0" style="cursor:pointer">
            <div class="item-main">
              <div class="commit-title">${esc(r.title)}</div>
              <div class="commit-meta">
                <span class="chip">${esc(t('sv_service_' + r.service_type))}</span>
                <span class="chip chip-muted">${esc(r.status)}</span>
                <span>${esc(fmtINR(r.budget_max_inr))}</span>
              </div>
            </div>
          </div>`).join('') : `<div class="empty">${esc(t('sv_no_requests'))}</div>`}
      </div>
    </section>

    ${req ? `
    <section class="card section">
      <div class="row-between"><h2>${esc(req.title)}</h2><span class="chip chip-muted">${esc(req.status)}</span></div>
      <p class="muted">${esc(t('sv_service_' + req.service_type))} · ${esc(fmtINR(req.budget_max_inr))} · ${esc(t('sv_radius'))}: ${esc(req.radius_km)} · ${esc(t('sv_min_exp'))}: ${esc(req.min_experience_years)}</p>
      <div class="row">
        <button class="btn btn-primary" id="sv-find">${esc(t('sv_find_candidates'))}</button>
        <button class="btn" id="sv-call" ${(sum.canStart && sum.queued > 0) ? '' : 'disabled'}>${esc(t('sv_start_call'))}</button>
      </div>
      <p class="muted" id="sv-sum">${esc(t('sv_candidates'))}: ${sum.total} · ${esc(t('status_pending'))}: ${sum.queued} · ${esc(t('sv_attempts'))}: ${sum.called} · ${esc(t('sv_score'))}: ${sum.matched ? 1 : 0}</p>
      ${sum.activeCall ? `<p class="muted">${esc(t('sv_call_active'))}</p>` : ''}
    </section>

    ${questions.length ? `<section class="card section">
      <h2>${esc(t('sv_questions'))}</h2>
      ${questions.map((q) => `<p class="muted">• ${esc(t(q.key))}</p>`).join('')}
    </section>` : ''}

    <section class="section">
      <h2>${esc(t('sv_candidates'))}</h2>
      <div class="list">
        ${cands.length ? cands.map((c) => {
          const v = vendors.find((x) => x.id === c.vendor_id) || {};
          const reason = (c.gate_reasons || []).join(', ');
          return `<div class="commit-card ${c.status === 'MATCH' ? 'is-done' : (c.gate_status === 'FAIL' ? 'is-overdue' : '')}">
            <div class="item-main">
              <div class="commit-title">${esc(c.rank)}. ${esc(v.name || '—')}</div>
              <div class="commit-meta">
                <span class="chip ${c.gate_status === 'PASS' ? 'chip-done' : 'chip-overdue'}">${esc(c.gate_status === 'PASS' ? t('sv_gate_pass') : t('sv_gate_fail'))}</span>
                <span class="chip chip-muted">${esc(c.status)}</span>
                <span>${esc(v.locality || '')}</span>
                <span>${v.distance_km != null ? esc(v.distance_km) + ' km' : ''}</span>
                <span>${v.experience_years != null ? esc(v.experience_years) + ' yr' : ''}</span>
                <span>${v.rating != null ? '★ ' + esc(v.rating) : '—'}</span>
                <span>${esc(t('sv_score'))}: ${esc(c.score)}</span>
                <span class="chip chip-muted">${esc(t('sv_source'))}: ${esc(v.source || 'test_catalog')}</span>
              </div>
              ${reason ? `<div class="item-sub">${esc(reason)}</div>` : ''}
            </div>
          </div>`;
        }).join('') : `<div class="empty">${esc(t('sv_need_candidates'))}</div>`}
      </div>
    </section>

    ${quotes.length ? `<section class="card section"><h2>${esc(t('sv_quote'))}</h2>
      ${quotes.map((q) => {
        const v = vendors.find((x) => x.id === q.vendor_id) || {};
        const lines = [
          [t('sv_visit_fee'), q.visit_fee_inr], [t('sv_labour'), q.labour_inr], [t('sv_materials'), q.materials_inr],
          [t('sv_travel'), q.travel_inr], [t('sv_tax'), q.tax_inr]
        ];
        return `<div class="card" style="box-shadow:none">
          <div class="row-between"><strong>${esc(v.name || '')}</strong><span class="expense-amount">${esc(fmtINR(q.total_inr))}</span></div>
          ${lines.map(([k, val]) => `<div class="bar"><span>${esc(k)}</span><span>${esc(fmtINR(val))}</span></div>`).join('')}
          <div class="bar"><strong>${esc(t('sv_total'))}</strong><strong>${esc(fmtINR(q.total_inr))}</strong></div>
          <p class="muted">${esc(t('sv_availability'))}: ${esc(q.availability || '—')} · ${esc(t('sv_warranty'))}: ${esc(q.warranty || '—')}</p>
        </div>`;
      }).join('')}
    </section>` : ''}

    ${(req.status === 'MATCH_FOUND' && !booking) ? (() => {
      const matched = cands.find((c) => c.status === 'MATCH');
      return matched ? `<section class="card section">
        <h2>${esc(t('sv_book'))}</h2>
        <p class="muted">${esc(t('sv_address_note'))}</p>
        <button class="btn btn-primary btn-block" id="sv-book" data-cand="${esc(matched.id)}">${esc(t('sv_book'))}</button>
      </section>` : '';
    })() : ''}

    ${booking ? `<section class="card section">
      <h2>${esc(t('sv_booked'))}</h2>
      <p class="muted">${esc(t('status'))}: <strong>${esc(booking.status)}</strong> · ${esc(t('sv_total'))}: ${esc(fmtINR(booking.agreed_total_inr))}</p>
      ${booking.address_released
        ? `<p class="chip chip-done">${esc(t('sv_address'))} ✓ ${esc(when(booking.address_released_at))}</p>`
        : `<label class="field"><span>${esc(t('sv_address'))}</span><input type="text" id="sv-addr" maxlength="200" placeholder="${esc(t('sv_address'))}"></label>
           <p class="muted">${esc(t('sv_address_note'))}</p>
           <button class="btn btn-primary" id="sv-release">${esc(t('sv_release_address'))}</button>`}
    </section>` : ''}

    <section class="card section">
      <h2>${esc(t('sv_attempts'))}</h2>
      ${attempts.length ? `<div class="list">${attempts.slice(0, 8).map((a) => {
        const v = vendors.find((x) => x.id === a.vendor_id) || {};
        return `<div class="item"><div class="item-main"><div class="item-title">${esc(v.name || '—')}</div><div class="item-sub">${esc(when(a.started_at))} · ${esc(a.provider)}</div></div><div class="item-side"><span class="chip ${a.status === 'COMPLETED' ? 'chip-done' : 'chip-pending'}">${esc(a.status)}</span></div></div>`;
      }).join('')}</div>` : `<p class="muted">${esc(t('none'))}</p>`}
    </section>` : ''}`;

  /* ---------------------------------------------------------- handlers */

  main.querySelector('#sv-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const row = {
      workspace_id: ws.id,
      created_by: state.user.id,
      service_type: f.service_type.value,
      title: f.title.value.trim(),
      description: f.description.value.trim() || null,
      locality: f.locality.value.trim() || null,
      budget_max_inr: Number(f.budget_max_inr.value),
      budget_target_inr: f.budget_target_inr.value ? Number(f.budget_target_inr.value) : null,
      min_experience_years: Number(f.min_experience_years.value) || 0,
      radius_km: Number(f.radius_km.value) || 10,
      max_attempts: Number(f.max_attempts.value) || 5,
      status: 'READY'
    };
    if (!row.title || !(row.budget_max_inr > 0)) return;
    try {
      const saved = await db.service.createRequest(row);
      selectedId = saved.id;
      toast(t('confirm_saved'));
      renderService();
    } catch { toast(t('error_generic')); }
  });

  main.querySelectorAll('[data-req]').forEach((el) => {
    el.addEventListener('click', () => { selectedId = el.dataset.req; renderService(); });
    el.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectedId = el.dataset.req; renderService(); } });
  });

  if (!req) return;

  main.querySelector('#sv-find').addEventListener('click', async () => {
    try {
      const { candidates, via } = await remoteScreen(req, vendors, await getAccessToken());
      await db.service.insertCandidates(candidates.map((c) => ({
        request_id: req.id, workspace_id: ws.id, vendor_id: c.vendor_id, rank: c.rank, score: c.score,
        gate_status: c.gate_status, gate_reasons: c.gate_reasons, status: c.status
      })));
      const queued = candidates.filter((c) => c.status === 'QUEUED').length;
      await db.service.updateRequest(req.id, { status: queued ? 'CALLING' : 'EXHAUSTED' });
      toast(via === 'python' ? t('sv_via_python') : t('sv_via_js'));
      renderService();
    } catch { toast(t('error_generic')); }
  });

  main.querySelector('#sv-call').addEventListener('click', async () => {
    try {
      const attemptsNow = await db.service.listAttempts(ws.id);
      if (!canStartCall(attemptsNow)) { toast(t('sv_call_active')); return; }
      const candsNow = await db.service.listCandidates(req.id);
      const next = nextQueued(candsNow);
      if (!next) { await db.service.updateRequest(req.id, { status: 'EXHAUSTED' }); toast(t('sv_exhausted')); renderService(); return; }
      const vendor = vendors.find((v) => v.id === next.vendor_id);
      if (!vendor) { toast(t('error_generic')); return; }

      const attempt = await db.service.insertAttempt({
        request_id: req.id, candidate_id: next.id, vendor_id: vendor.id, workspace_id: ws.id,
        status: 'INITIATING', provider: 'demo'
      });
      await db.service.updateCandidate(next.id, { status: 'CALL_ACTIVE' });
      await db.service.updateRequest(req.id, { status: 'CALLING', active_candidate_id: next.id, active_attempt_id: attempt.id });

      const outcome = simulateCall(vendor, req);
      const res = evaluateOutcome(req, vendor, outcome);
      const terminal = outcome.status === 'COMPLETED' ? 'COMPLETED' : outcome.status;
      await db.service.updateAttempt(attempt.id, {
        status: terminal, ended_at: new Date().toISOString(),
        duration_sec: 40 + (String(vendor.id).length * 7), outcome: outcome.quote || { status: outcome.status }
      });
      await db.service.updateCandidate(next.id, { status: res.state });

      if (outcome.status === 'COMPLETED' && res.state !== 'PARTIAL_MATCH' && outcome.quote) {
        const q = outcome.quote;
        await db.service.insertQuote({
          request_id: req.id, candidate_id: next.id, vendor_id: vendor.id, workspace_id: ws.id,
          visit_fee_inr: q.visit_fee_inr, labour_inr: q.labour_inr, materials_inr: q.materials_inr,
          travel_inr: q.travel_inr, tax_inr: q.tax_inr, total_inr: q.total_inr,
          is_fixed: !!q.is_fixed, availability: q.availability || null, warranty: q.warranty || null,
          notes: res.reasons.join(', ') || null
        });
      }

      if (res.state === 'MATCH') {
        for (const c of candsNow) {
          if (c.status === 'QUEUED' && c.id !== next.id) await db.service.updateCandidate(c.id, { status: 'NOT_CALLED_AFTER_MATCH' });
        }
        await db.service.updateRequest(req.id, { status: 'MATCH_FOUND', active_candidate_id: next.id, active_attempt_id: null });
      } else {
        const remaining = candsNow.filter((c) => c.status === 'QUEUED' && c.id !== next.id).length;
        await db.service.updateRequest(req.id, { status: remaining ? 'EVALUATING' : 'EXHAUSTED', active_candidate_id: null, active_attempt_id: null });
        if (!remaining) toast(t('sv_exhausted'));
      }
      renderService();
    } catch { toast(t('error_generic')); }
  });

  const bookBtn = main.querySelector('#sv-book');
  if (bookBtn) {
    bookBtn.addEventListener('click', async () => {
      const candId = bookBtn.dataset.cand;
      const cand = cands.find((c) => c.id === candId);
      if (!cand) return;
      const q = quotes.find((x) => x.candidate_id === candId);
      try {
        await db.service.insertBooking({
          request_id: req.id, candidate_id: candId, vendor_id: cand.vendor_id, workspace_id: ws.id,
          status: 'PENDING_ADDRESS_APPROVAL', agreed_total_inr: q ? q.total_inr : null,
          address_released: false, terms: q ? { is_fixed: q.is_fixed, warranty: q.warranty, availability: q.availability } : {}
        });
        await db.service.updateRequest(req.id, { status: 'BOOKING_PENDING' });
        renderService();
      } catch { toast(t('error_generic')); }
    });
  }

  const releaseBtn = main.querySelector('#sv-release');
  if (releaseBtn) {
    releaseBtn.addEventListener('click', async () => {
      const addr = (main.querySelector('#sv-addr').value || '').trim();
      if (!addr) { toast(t('sv_address')); return; }
      const gate = bookingGate({ ...booking, address_released: true, agreed_total_inr: booking.agreed_total_inr }, req);
      if (!gate.allowed) { toast(t('error_generic')); return; }
      try {
        await db.service.updateBooking(booking.id, { status: 'CONFIRMED', address_released: true, address_released_at: new Date().toISOString() });
        await db.service.updateRequest(req.id, { status: 'BOOKED' });
        toast(`${t('sv_booked')} · ${maskAddress(addr)}`);
        renderService();
      } catch { toast(t('error_generic')); }
    });
  }
}
