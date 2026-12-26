/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — LEARN capability: one 5-minute voice roleplay a day + feedback + progress.
import { t, getLang } from './i18n.js';
import { localeFor } from './locale.js';
import { db } from './supabase.js';
import * as sarvam from './sarvam.js';
import { state, esc, toast, onRerender } from './app.js';
import { createRecorder, transcribeBlob, browserListen, speak, micSupported } from './voice.js';

let lessonsCache = null;

async function loadLessons() {
  if (lessonsCache) return lessonsCache;
  const res = await fetch('learn-content/lessons.json');
  lessonsCache = await res.json();
  return lessonsCache;
}

function pickLang(obj) {
  const l = getLang();
  return (obj && (obj[l] || obj.gu || obj.en)) || '';
}

function dayOfYear(d) {
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
}

// Deterministic fallback feedback (used when the Sarvam proxy is unavailable).
export function localFeedback(lesson, transcript) {
  const text = String(transcript || '').toLowerCase();
  const kws = lesson.keywords || [];
  const matched = kws.filter((k) => text.includes(String(k).toLowerCase()));
  const missing = kws.filter((k) => !matched.includes(k));
  const score = Math.max(20, Math.min(100, Math.round(30 + (kws.length ? (matched.length / kws.length) * 70 : 50))));
  const lines = [];
  if (matched.length) lines.push(`✓ ${matched.join(', ')}`);
  if (missing.length) lines.push(`${t('learn_tips')}: ${missing.join(', ')}`);
  const tips = pickLang(lesson.tips) || [];
  if (tips.length) lines.push(tips.map((x) => '• ' + x).join('\n'));
  return { feedback: lines.join('\n') || t('error_generic'), score };
}

async function renderProgress() {
  const box = document.getElementById('learn-progress');
  if (!box) return;
  let sessions = [];
  try { sessions = await db.listSessions(state.user.id); } catch { sessions = []; }
  const avg = sessions.length ? Math.round(sessions.reduce((a, s) => a + (Number(s.score) || 0), 0) / sessions.length) : 0;
  box.innerHTML = `
    <div class="stat-grid">
      <div class="stat"><div class="stat-label">${esc(t('learn_sessions'))}</div><div class="stat-value">${sessions.length}</div></div>
      <div class="stat"><div class="stat-label">${esc(t('learn_avg'))}</div><div class="stat-value">${avg}</div></div>
    </div>
    ${sessions.length ? `<div class="list" style="margin-top:.6rem">${sessions.slice(0, 5).map((s) => {
      const d = new Date(s.created_at);
      return `<div class="item"><div class="item-main"><div class="item-title">${esc(s.lesson_id)}</div><div class="item-sub">${esc(d.toLocaleDateString(localeFor(getLang()), { day: '2-digit', month: 'short' }))}</div></div><div class="item-side"><span class="chip">${Number(s.score) || 0}</span></div></div>`;
    }).join('')}</div>` : `<p class="muted">${esc(t('learn_empty'))}</p>`}`;
}

export async function renderLearn() {
  const main = document.getElementById('main');
  if (!main) return;
  onRerender(() => renderLearn());
  main.innerHTML = '<div class="skeleton"></div><div class="skeleton" style="margin-top:.6rem"></div>';

  const lessons = await loadLessons();
  const now = new Date();
  const lesson = lessons[dayOfYear(now) % lessons.length];
  const scenario = pickLang(lesson.scenario);
  const tips = pickLang(lesson.tips) || [];

  main.innerHTML = `
    <section class="hero">
      <h1>${esc(t('learn_title'))}</h1>
      <p>${esc(t('learn_today'))} · ${esc(pickLang(lesson.title))}</p>
    </section>

    <section class="card section">
      <h2>${esc(pickLang(lesson.title))}</h2>
      <div class="lesson-scenario">${esc(scenario)}</div>
      <div class="row">
        <button class="btn btn-sm" id="learn-listen">${esc(t('learn_speak_prompt'))}</button>
        <span class="muted">${esc(lesson.minutes || 5)} min</span>
      </div>
      <h3 style="margin-top:.8rem">${esc(t('learn_tips'))}</h3>
      <ul class="tips">${tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </section>

    <section class="card section">
      <h2>${esc(t('learn_answer'))}</h2>
      <div class="row" style="justify-content:center;margin:.4rem 0 .6rem">
        <button class="record-btn" id="learn-rec" aria-label="${esc(t('mic_record_start'))}">🎤</button>
      </div>
      <p class="mic-status" id="learn-status" data-state="idle" aria-live="polite"></p>
      <label class="field"><span>${esc(t('learn_answer'))}</span>
        <textarea id="learn-text" placeholder="${esc(t('learn_record'))}"></textarea></label>
      <button class="btn btn-primary btn-block" id="learn-go">${esc(t('learn_get_feedback'))}</button>
    </section>

    <section class="card section" id="learn-result" hidden>
      <h2>${esc(t('learn_feedback'))}</h2>
      <div class="feedback-box"><pre id="learn-feedback" style="white-space:pre-wrap;margin:0;font:inherit"></pre></div>
      <p style="margin-top:.5rem">${esc(t('learn_score'))}: <span class="score-ring" id="learn-score">0</span></p>
    </section>

    <section class="card section" id="learn-progress"></section>`;

  const textEl = main.querySelector('#learn-text');
  const statusEl = main.querySelector('#learn-status');
  const recBtn = main.querySelector('#learn-rec');
  const goBtn = main.querySelector('#learn-go');
  const setStatus = (msg, st) => { statusEl.textContent = msg; statusEl.dataset.state = st || 'idle'; };
  const setRecLabel = (recording) => recBtn.setAttribute('aria-label', t(recording ? 'mic_record_stop' : 'mic_record_start'));
  let recorder = null;

  main.querySelector('#learn-listen').addEventListener('click', () => { speak(scenario); });

  recBtn.addEventListener('click', async () => {
    if (recorder && recorder.isRecording()) {
      setStatus(t('mic_processing'), 'processing');
      recBtn.classList.remove('recording'); recBtn.textContent = '🎤'; setRecLabel(false);
      const blob = await recorder.stop();
      recorder = null;
      try {
        const r = await transcribeBlob(blob);
        textEl.value = r.text;
        setStatus(t('mic_done'), 'done');
      } catch {
        try { const r2 = await browserListen(); textEl.value = r2.text; setStatus(t('mic_done'), 'done'); }
        catch { setStatus(t('mic_error'), 'error'); }
      }
      return;
    }
    if (!micSupported()) {
      try { setStatus(t('mic_listening'), 'listening'); const r = await browserListen(); textEl.value = r.text; setStatus(t('mic_done'), 'done'); }
      catch { setStatus(t('mic_error'), 'error'); }
      return;
    }
    try {
      recorder = createRecorder({ onLimit: () => recBtn.click() });
      await recorder.start();
      recBtn.classList.add('recording'); recBtn.textContent = '⏹'; setRecLabel(true);
      setStatus(t('mic_listening'), 'listening');
    } catch { setStatus(t('mic_error'), 'error'); }
  });

  goBtn.addEventListener('click', async () => {
    const transcript = textEl.value.trim();
    if (!transcript) { toast(t('learn_answer')); return; }
    goBtn.disabled = true;
    setStatus(t('mic_processing'), 'processing');
    let result = null;
    try {
      if (await sarvam.proxyReady()) {
        const r = await sarvam.feedback({ scenario, transcript, lang: getLang() });
        if (r && r.feedback) {
          const local = localFeedback(lesson, transcript);
          result = { feedback: r.feedback, score: r.score == null ? local.score : r.score };
        }
      }
    } catch { /* fall back to local rubric */ }
    if (!result) result = localFeedback(lesson, transcript);

    try {
      await db.insertSession({ user_id: state.user.id, lesson_id: lesson.id, transcript, feedback: result.feedback, score: result.score });
    } catch { toast(t('error_generic')); }

    main.querySelector('#learn-result').hidden = false;
    main.querySelector('#learn-feedback').textContent = result.feedback;
    main.querySelector('#learn-score').textContent = String(result.score);
    setStatus(t('mic_done'), 'done');
    goBtn.disabled = false;
    await renderProgress();
  });

  await renderProgress();
}
