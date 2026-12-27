/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — "Tell us your problem": the voice-first entry into the issue engine.
//
// Speak or type → Sarvam 105B (or the local rules when the AI is unavailable)
// reads the problem → the user corrects and confirms what was understood →
// only then is an issue saved. The model never saves anything on its own.

import { esc, toast, state, onRerender } from './app.js';
import { t, getLang } from './i18n.js';
import { extractIssue, clarificationKeys, suggestionKeyFor } from './issue-ai.js';
import { CATEGORIES, URGENCY, STATUS, normalizeIssue } from './issue-engine.js';
import { issueService } from './issue-store.js';
import { createRecorder, transcribeBlob, browserListen, micSupported } from './voice.js';

const toLocal = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocal = (v) => (v ? new Date(v).toISOString() : null);

let current = null; // the extraction being edited

export async function renderReport() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => {
    const prev = document.getElementById('rp-text');
    const draft = prev ? prev.value : '';
    renderReport().then(() => {
      const el = document.getElementById('rp-text');
      if (el && draft) el.value = draft;
    });
  });

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('home_ask_title'))}</h1>
      <p>${esc(t('home_ask_sub'))}</p>
    </section>

    <section class="card section">
      <div class="row" style="justify-content:center;margin:.2rem 0 .6rem">
        <button class="record-btn" id="rp-rec" aria-label="${esc(t('mic_record_start'))}">🎤</button>
      </div>
      <p class="mic-status" id="rp-status" data-state="idle" aria-live="polite"></p>
      <label class="field"><span>${esc(t('mic_type_instead'))}</span>
        <textarea id="rp-text" placeholder="${esc(t('rp_example'))}"></textarea></label>
      <div class="row">
        <button class="btn btn-primary grow" id="rp-go">${esc(t('mic_process'))}</button>
      </div>
      <p class="muted" style="margin-top:.5rem">${esc(t('rp_examples_hint'))}</p>
      <div class="row">
        ${['ac_repair', 'plumber_missed', 'water_society'].map((k) =>
    `<button class="btn btn-sm" data-example="${k}">${esc(t('rp_ex_' + k))}</button>`).join('')}
      </div>
    </section>

    <div id="rp-result"></div>`;

  const statusEl = main.querySelector('#rp-status');
  const textEl = main.querySelector('#rp-text');
  const recBtn = main.querySelector('#rp-rec');
  const setStatus = (msg, st) => { statusEl.textContent = msg; statusEl.dataset.state = st || 'idle'; };

  const examples = getLang() === 'gu' ? {
    ac_repair: 'AC ઠંડું નથી કરતું. ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું. પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે.',
    plumber_missed: 'પ્લમ્બરે ગઈકાલે આવવાનું કહ્યું હતું પણ આવ્યો નહીં. બાથરૂમમાં નળ લીક છે.',
    water_society: 'સોસાયટીમાં ત્રણ દિવસથી પાણી નથી આવતું. મેનેજરને કહ્યું પણ કોઈ જવાબ નથી.'
  } : getLang() === 'hi' ? {
    ac_repair: 'AC ठंडा नहीं कर रहा है। तकनीशियन ने कल सुबह आने को कहा था। पहले ₹1,500 बताया, अब ₹2,500 कह रहा है।',
    plumber_missed: 'प्लंबर ने कल आने को कहा था लेकिन नहीं आया। बाथरूम का नल लीक हो रहा है।',
    water_society: 'सोसाइटी में तीन दिन से पानी नहीं आ रहा है। मैनेजर को बताया लेकिन कोई जवाब नहीं मिला।'
  } : {
    ac_repair: 'The AC is not cooling. The technician promised to come tomorrow morning. First he quoted ₹1,500, now he says ₹2,500.',
    plumber_missed: 'The plumber promised to come yesterday but did not show up. The bathroom tap is leaking.',
    water_society: 'There has been no water supply in our society for three days. Told the manager, no response yet.'
  };
  main.querySelectorAll('[data-example]').forEach((b) => b.addEventListener('click', () => {
    textEl.value = examples[b.dataset.example] || '';
    textEl.focus();
  }));

  let recorder = null;
  const runProcess = async (text) => {
    const clean = String(text || '').trim();
    if (!clean) { setStatus(t('mic_error'), 'error'); return; }
    setStatus(t('rp_processing'), 'processing');
    const res = await extractIssue(clean, getLang());
    current = { ...res.extraction, text: clean, via: res.via };
    setStatus(res.via === 'sarvam' ? t('mic_done') : t('rp_local_note'), 'done');
    renderConfirm(main, current);
  };

  recBtn.addEventListener('click', async () => {
    if (recorder && recorder.isRecording()) {
      setStatus(t('rp_processing'), 'processing');
      recBtn.classList.remove('recording');
      recBtn.textContent = '🎤';
      recBtn.setAttribute('aria-label', t('mic_record_start'));
      const blob = await recorder.stop();
      recorder = null;
      if (!blob) { setStatus(t('mic_error'), 'error'); return; }
      try {
        const r = await transcribeBlob(blob);
        textEl.value = r.text;
        await runProcess(r.text);
      } catch {
        try {
          const r2 = await browserListen();
          textEl.value = r2.text;
          await runProcess(r2.text);
        } catch { setStatus(t('rp_voice_fail'), 'error'); }
      }
      return;
    }
    if (!micSupported()) {
      try { setStatus(t('mic_listening'), 'listening'); const r = await browserListen(); textEl.value = r.text; await runProcess(r.text); }
      catch { setStatus(t('rp_voice_fail'), 'error'); }
      return;
    }
    try {
      recorder = createRecorder();
      await recorder.start();
      recBtn.classList.add('recording');
      recBtn.textContent = '⏹';
      recBtn.setAttribute('aria-label', t('mic_record_stop'));
      setStatus(t('mic_listening'), 'listening');
    } catch { setStatus(t('mic_error'), 'error'); }
  });

  main.querySelector('#rp-go').addEventListener('click', () => runProcess(textEl.value));
}

/* ------------------------------------------------------------------ confirmation */

function renderConfirm(main, ex) {
  const box = main.querySelector('#rp-result');
  if (!box) return;
  const cats = CATEGORIES.map((c) =>
    `<option value="${c.id}" ${c.id === ex.category ? 'selected' : ''}>${esc(t(c.labelKey))}</option>`).join('');
  const urgs = URGENCY.map((u) =>
    `<option value="${u}" ${u === ex.urgency ? 'selected' : ''}>${esc(t('urg_' + u))}</option>`).join('');

  const amountRow = (a, i) => `<div class="sheet-item" data-amt="${i}">
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('iss_cost_kind'))}</span>
          <select data-f="kind">${['quote', 'revised_quote', 'approved', 'invoice', 'payment', 'refund'].map((k) =>
    `<option value="${k}" ${k === a.kind ? 'selected' : ''}>${esc(t('ck_' + k))}</option>`).join('')}</select></label>
        <label class="field"><span>${esc(t('amount'))} ₹</span>
          <input type="number" inputmode="decimal" min="0" step="0.01" data-f="amount" value="${a.amount == null ? '' : esc(a.amount)}"></label>
      </div>
      <button class="btn btn-sm btn-ghost" data-del-amt>${esc(t('delete'))}</button>
    </div>`;

  const commitRow = (c, i) => `<div class="sheet-item" data-cmt="${i}">
      <div class="sheet-grid">
        <label class="field"><span>${esc(t('iss_who'))}</span><input type="text" data-f="madeBy" value="${esc(c.madeBy || '')}"></label>
        <label class="field"><span>${esc(t('iss_due'))}</span><input type="datetime-local" data-f="dueAt" value="${esc(toLocal(c.dueAt))}"></label>
      </div>
      <label class="field"><span>${esc(t('iss_promise'))}</span><input type="text" data-f="promise" value="${esc(c.promise || '')}"></label>
      <button class="btn btn-sm btn-ghost" data-del-cmt>${esc(t('delete'))}</button>
    </div>`;

  const missing = clarificationKeys(ex);

  box.innerHTML = `
    <section class="card section" id="rp-confirm">
      <div class="row-between"><h2>${esc(t('rp_understood'))}</h2>
        <span class="chip ${ex.via === 'sarvam' ? '' : 'chip-muted'}">${esc(ex.via === 'sarvam' ? 'Sarvam 105B' : t('rp_local_note'))}</span></div>
      <p class="muted">${esc(t('rp_edit_hint'))}</p>

      ${missing.length ? `<div class="feedback-box" style="margin-bottom:.6rem">
        <strong>${esc(t('rp_need_more'))}</strong>
        <p class="muted" style="margin:.25rem 0 0">${esc(t('rp_need_more_hint'))}</p>
      </div>` : ''}

      <label class="field"><span>${esc(t('iss_title'))}</span>
        <input type="text" id="rp-title" value="${esc(ex.title || '')}"></label>

      <div class="sheet-grid">
        <label class="field"><span>${esc(t('iss_category'))}</span><select id="rp-cat">${cats}</select></label>
        <label class="field"><span>${esc(t('iss_urgency'))}</span><select id="rp-urg">${urgs}</select></label>
      </div>

      <label class="field"><span>${esc(t('iss_desc'))}</span>
        <textarea id="rp-desc">${esc(ex.description || '')}</textarea></label>

      <div class="sheet-grid">
        <label class="field"><span>${esc(t('iss_location'))}</span>
          <input type="text" id="rp-loc" value="${esc(ex.location || '')}"></label>
        <label class="field"><span>${esc(t('iss_responsible'))}</span>
          <input type="text" id="rp-party" value="${esc(ex.responsibleParty || '')}"></label>
      </div>

      <label class="field"><span>${esc(t('iss_next_action'))}</span>
        <input type="text" id="rp-next" placeholder="${esc(t(suggestionKeyFor(ex.category)))}" value="${esc(ex.nextAction || '')}"></label>

      <div class="sheet-grid">
        <label class="field"><span>${esc(t('iss_follow_up'))}</span>
          <input type="datetime-local" id="rp-follow" value="${esc(toLocal(ex.followUpAt || ex.nextActionDue))}"></label>
        <label class="field"><span>${esc(t('iss_next_due'))}</span>
          <input type="datetime-local" id="rp-nextdue" value="${esc(toLocal(ex.nextActionDue))}"></label>
      </div>

      <h3>${esc(t('iss_costs'))}</h3>
      <div id="rp-amts">${(ex.amounts || []).map(amountRow).join('')}</div>
      <button class="btn btn-sm" id="rp-add-amt">+ ${esc(t('iss_add_cost'))}</button>

      <h3 style="margin-top:.8rem">${esc(t('iss_commitments'))}</h3>
      <div id="rp-cmts">${(ex.commitments || []).map(commitRow).join('')}</div>
      <button class="btn btn-sm" id="rp-add-cmt">+ ${esc(t('iss_add_commitment'))}</button>

      <div class="row" style="margin-top:.8rem">
        <button class="btn btn-primary grow" id="rp-save">${esc(t('rp_confirm_save'))}</button>
        <button class="btn" id="rp-cancel">${esc(t('cancel'))}</button>
      </div>
      <p class="muted" style="margin-top:.4rem">${esc(t('rp_private_note'))}</p>
    </section>`;

  box.scrollIntoView({ behavior: 'smooth', block: 'start' });

  box.querySelector('#rp-add-amt').addEventListener('click', () => {
    const host = box.querySelector('#rp-amts');
    const i = host.children.length;
    host.insertAdjacentHTML('beforeend', amountRow({ kind: i === 0 ? 'quote' : 'revised_quote', amount: null }, i));
  });
  box.querySelector('#rp-add-cmt').addEventListener('click', () => {
    const host = box.querySelector('#rp-cmts');
    const i = host.children.length;
    host.insertAdjacentHTML('beforeend', commitRow({ madeBy: '', promise: '', dueAt: null }, i));
  });
  box.addEventListener('click', (e) => {
    const a = e.target.closest('[data-del-amt]');
    if (a) { a.closest('.sheet-item').remove(); return; }
    const c = e.target.closest('[data-del-cmt]');
    if (c) { c.closest('.sheet-item').remove(); return; }
  });

  box.querySelector('#rp-cancel').addEventListener('click', () => { box.innerHTML = ''; });

  box.querySelector('#rp-save').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const title = box.querySelector('#rp-title').value.trim();
    if (!title) { toast(t('iss_title') + ' ?'); box.querySelector('#rp-title').focus(); return; }
    const amounts = [...box.querySelectorAll('[data-amt]')].map((el) => ({
      kind: el.querySelector('[data-f="kind"]').value,
      amount: Number(el.querySelector('[data-f="amount"]').value),
      note: null
    })).filter((a) => Number.isFinite(a.amount) && a.amount > 0);
    const commitments = [...box.querySelectorAll('[data-cmt]')].map((el) => ({
      madeBy: el.querySelector('[data-f="madeBy"]').value.trim() || null,
      promise: el.querySelector('[data-f="promise"]').value.trim(),
      dueAt: fromLocal(el.querySelector('[data-f="dueAt"]').value),
      evidence: null
    })).filter((c) => c.promise);

    const extraction = {
      category: box.querySelector('#rp-cat').value,
      title,
      description: box.querySelector('#rp-desc').value.trim(),
      urgency: box.querySelector('#rp-urg').value,
      location: box.querySelector('#rp-loc').value.trim() || null,
      responsibleParty: box.querySelector('#rp-party').value.trim() || null,
      nextAction: box.querySelector('#rp-next').value.trim() || null,
      nextActionDue: fromLocal(box.querySelector('#rp-nextdue').value),
      followUpAt: fromLocal(box.querySelector('#rp-follow').value),
      amounts,
      commitments,
      parties: []
    };

    btn.disabled = true;
    try {
      const issue = await issueService.create({
        workspaceId: state.workspace.id,
        userId: state.user.id,
        input: normalizeIssue({ ...extraction, workspaceId: state.workspace.id }),
        extraction,
        lang: getLang()
      });
      toast(t('rp_saved'));
      location.href = `issue.html?id=${encodeURIComponent(issue.id)}`;
    } catch (err) {
      console.error(err);
      toast(t('error_generic'));
      btn.disabled = false;
    }
  });
}

export { STATUS };
