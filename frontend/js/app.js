/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from './core/api-client.js';
import { on } from './core/event-bus.js';
import { clearLocalGuestState, ensureGuestSession, exportLocalGuestState, saveUiPreferences } from './core/guest-session.js';
import { navigate, resolveRoute } from './core/router.js';
import { setState, store } from './core/state-store.js';
import { applyCelestialTheme, QUICK_INTAKE_PROMPTS } from './ts/theme/celestial-theme.js';
import { mountConstellationCanvas } from './ts/motion/constellation-canvas.js';
import { initSoftMotion } from './ts/motion/soft-motion.js';
import { renderHeader } from './components/header.js';
import { renderSidebar } from './components/sidebar.js';
import { renderErrorBox } from './core/error-ui.js';
import { fetchNextClarification, submitClarificationAnswer } from './intake/clarification-panel.js';
import { updateItemQuick } from './intake/item-editor.js';
import { handleIntakeSubmit } from './voice/text-intake.js';
import {
  finishListeningAndSend,
  refreshMicrophoneCapabilities,
  startVoiceAgentSession,
  stopVoiceAgentSession,
  voiceSessionState
} from './voice/voice-agent.js';
import { renderDashboardView } from './modules/dashboard.js';
import { renderRequestsView } from './modules/requests.js';
import { discoverDemoService, renderServicesView } from './modules/services.js';
import { renderBookingsView } from './modules/bookings.js';
import { renderCallsView } from './modules/calls.js';
import { renderComplaintsView } from './modules/complaints.js';
import { renderMedicalView } from './modules/medical.js';
import { renderFamilyView } from './modules/family.js';
import { renderFinanceView } from './modules/finance.js';
import { renderLearningView } from './modules/learning.js';
import { renderMemoryView } from './modules/memory.js';
import { renderSettingsView } from './modules/settings.js';

let currentClarification = null;
let heroCanvasHandle = null;
let softMotionHandle = null;

async function refreshClarification() {
  if (!store.activeBatch?.id) {
    currentClarification = null;
    return;
  }
  try {
    currentClarification = await fetchNextClarification(store.activeBatch.id);
  } catch {
    currentClarification = null;
  }
}

function renderViewHtml() {
  switch (store.route) {
    case 'requests': return renderRequestsView(currentClarification);
    case 'services': return renderServicesView();
    case 'bookings': return renderBookingsView();
    case 'calls': return renderCallsView();
    case 'complaints': return renderComplaintsView();
    case 'medical': return renderMedicalView();
    case 'family': return renderFamilyView();
    case 'finance': return renderFinanceView();
    case 'learning': return renderLearningView();
    case 'memory': return renderMemoryView();
    case 'settings': return renderSettingsView();
    default: return renderDashboardView(currentClarification);
  }
}

function renderAll() {
  if (heroCanvasHandle) {
    heroCanvasHandle.destroy();
    heroCanvasHandle = null;
  }
  const hdr = document.getElementById('app-header');
  const side = document.getElementById('app-sidebar');
  const main = document.getElementById('main-content');
  if (hdr) hdr.innerHTML = renderHeader();
  if (side) side.innerHTML = renderSidebar();
  if (main) main.innerHTML = `${renderErrorBox(store.lastError)}${renderViewHtml()}`;
  const canvas = document.getElementById('ds-hero-canvas');
  if (canvas) {
    heroCanvasHandle = mountConstellationCanvas(canvas);
  }
  if (!softMotionHandle) {
    softMotionHandle = initSoftMotion(document.body);
  } else {
    softMotionHandle.refresh(document.body);
  }
  bindInteractions();
}

function focusIntakeArea(prefillText = null) {
  const focusEl = () => {
    const inp = document.getElementById('ds-intake-text');
    if (!inp) return;
    if (prefillText !== null) inp.value = prefillText;
    inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
    inp.focus();
  };
  if (store.route !== 'dashboard' && store.route !== 'requests') {
    navigate('dashboard');
    window.requestAnimationFrame(focusEl);
    return;
  }
  focusEl();
}

function syncDocumentLanguage() {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = store.language || 'gu';
  }
}

function bindInteractions() {
  const langSel = document.getElementById('ds-lang-select');
  if (langSel) {
    langSel.onchange = async () => {
      setState({ language: langSel.value });
      syncDocumentLanguage();
      await saveUiPreferences({ language: langSel.value });
    };
  }
  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.onclick = () => navigate(btn.getAttribute('data-route'));
    if (btn.getAttribute('role') === 'button') {
      btn.onkeydown = (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          navigate(btn.getAttribute('data-route'));
        }
      };
    }
  });

  const hdrCta = document.getElementById('ds-hdr-cta');
  if (hdrCta) {
    hdrCta.onclick = () => focusIntakeArea(null);
  }
  const heroPrimary = document.getElementById('ds-hero-cta-primary');
  if (heroPrimary) {
    heroPrimary.onclick = () => focusIntakeArea(null);
  }
  const heroDemo = document.getElementById('ds-hero-cta-demo');
  if (heroDemo) {
    heroDemo.onclick = () => focusIntakeArea(QUICK_INTAKE_PROMPTS[0]?.text || '');
  }
  document.querySelectorAll('[data-quick-prompt]').forEach((chip) => {
    chip.onclick = () => {
      const text = chip.getAttribute('data-quick-prompt') || '';
      focusIntakeArea(text);
    };
  });

  const orb = document.getElementById('ds-voice-orb');
  if (orb) {
    orb.onclick = async () => {
      if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'speaking') {
        await finishListeningAndSend({ reason: 'manual' });
      } else if (voiceSessionState.phase === 'processing' || voiceSessionState.phase === 'requesting_mic') {
        stopVoiceAgentSession();
      } else {
        await startVoiceAgentSession();
      }
      await refreshClarification();
      renderAll();
    };
  }
  const hfBtn = document.getElementById('ds-voice-handsfree');
  if (hfBtn) {
    hfBtn.onclick = () => {
      voiceSessionState.handsFree = !voiceSessionState.handsFree;
      renderAll();
    };
  }
  const stopBtn = document.getElementById('ds-voice-stop');
  if (stopBtn) {
    stopBtn.onclick = () => {
      stopVoiceAgentSession();
      renderAll();
    };
  }

  const subBtn = document.getElementById('ds-intake-submit');
  if (subBtn) {
    subBtn.onclick = async () => {
      await handleIntakeSubmit(false);
      await refreshClarification();
      renderAll();
    };
  }
  const appBtn = document.getElementById('ds-intake-append');
  if (appBtn) {
    appBtn.onclick = async () => {
      await handleIntakeSubmit(true);
      await refreshClarification();
      renderAll();
    };
  }

  const clarBtn = document.getElementById('ds-clar-submit');
  if (clarBtn) {
    clarBtn.onclick = async () => {
      const inp = document.getElementById('ds-clar-answer');
      await submitClarificationAnswer(
        clarBtn.getAttribute('data-item-id'),
        clarBtn.getAttribute('data-field'),
        inp ? inp.value : ''
      );
      const batch = await apiRequest(`/api/v1/intake/batches/${store.activeBatch.id}`);
      setState({ activeBatch: batch });
      await refreshClarification();
      renderAll();
    };
  }

  document.querySelectorAll('[data-action="execute-ready"]').forEach((b) => {
    b.onclick = async () => {
      const bid = b.getAttribute('data-batch-id');
      await apiRequest(`/api/v1/intake/batches/${bid}/execute-ready`, { method: 'POST' });
      setState({ activeBatch: await apiRequest(`/api/v1/intake/batches/${bid}`) });
      renderAll();
    };
  });
  document.querySelectorAll('[data-action="confirm-batch"]').forEach((b) => {
    b.onclick = async () => {
      const bid = b.getAttribute('data-batch-id');
      await apiRequest(`/api/v1/intake/batches/${bid}/confirm-summary`, { method: 'POST', body: { approved: true } });
      setState({ activeBatch: await apiRequest(`/api/v1/intake/batches/${bid}`) });
      renderAll();
    };
  });
  document.querySelectorAll('[data-action="cancel-item"]').forEach((b) => {
    b.onclick = async () => {
      await apiRequest(`/api/v1/intake/items/${b.getAttribute('data-item-id')}/cancel`, { method: 'POST' });
      setState({ activeBatch: await apiRequest(`/api/v1/intake/batches/${store.activeBatch.id}`) });
      await refreshClarification();
      renderAll();
    };
  });
  document.querySelectorAll('[data-action="edit-item"]').forEach((b) => {
    b.onclick = async () => {
      const site = window.prompt('Site alias (e.g. Home, Office, Warehouse, School):');
      const budget = window.prompt('Max budget in ₹ (leave blank to keep unchanged):');
      if (site || budget) {
        await updateItemQuick(b.getAttribute('data-item-id'), {
          locationAlias: site || undefined,
          budgetInr: budget || undefined,
          expectedVersion: store.activeBatch?.version
        });
        setState({ activeBatch: await apiRequest(`/api/v1/intake/batches/${store.activeBatch.id}`) });
        await refreshClarification();
        renderAll();
      }
    };
  });

  const srvBtn = document.getElementById('ds-srv-discover');
  if (srvBtn) {
    srvBtn.onclick = async () => {
      const res = await discoverDemoService({
        service_category: document.getElementById('ds-srv-cat')?.value || 'plumbing',
        problem_symptoms: 'User reported issue',
        coarse_location: document.getElementById('ds-srv-loc')?.value || 'Satellite',
        min_experience_years: Number(document.getElementById('ds-srv-exp')?.value || 0)
      });
      const out = document.getElementById('ds-srv-results');
      if (out) {
        out.textContent = '';
        const pre = document.createElement('pre');
        pre.textContent = JSON.stringify(res, null, 2);
        out.appendChild(pre);
      }
    };
  }

  const locSave = document.getElementById('ds-loc-save');
  if (locSave) {
    locSave.onclick = async () => {
      await apiRequest('/api/v1/locations', {
        method: 'POST',
        body: {
          alias: document.getElementById('ds-loc-alias')?.value || 'Home',
          city: document.getElementById('ds-loc-city')?.value || '',
          locality: document.getElementById('ds-loc-area')?.value || '',
          exact_address: document.getElementById('ds-loc-exact')?.value || null
        }
      });
      setState({ locations: await apiRequest('/api/v1/locations') });
      renderAll();
    };
  }

  const expLocal = document.getElementById('ds-export-local');
  if (expLocal) {
    expLocal.onclick = async () => {
      const data = await exportLocalGuestState();
      const out = document.getElementById('ds-settings-out');
      if (out) out.textContent = JSON.stringify(data, null, 2);
    };
  }
  const clrLocal = document.getElementById('ds-clear-local');
  if (clrLocal) {
    clrLocal.onclick = async () => {
      await clearLocalGuestState();
      await ensureGuestSession(store.language);
      renderAll();
    };
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./service-worker.js').catch(() => { /* offline shell is optional */ });
}

async function bootApp() {
  applyCelestialTheme(document);
  registerServiceWorker();
  on('state:changed', renderAll);
  on('voice:updated', async () => {
    await refreshClarification();
    renderAll();
  });
  await ensureGuestSession('gu');
  syncDocumentLanguage();
  await refreshMicrophoneCapabilities(() => renderAll());
  try {
    setState({ locations: await apiRequest('/api/v1/locations') });
  } catch { /* ignore */ }
  const hashRoute = (window.location.hash || '').replace(/^#/, '');
  if (hashRoute) setState({ route: resolveRoute(hashRoute) });
  window.addEventListener('hashchange', () => {
    const next = resolveRoute((window.location.hash || '').replace(/^#/, ''));
    if (next !== store.route) setState({ route: next });
  });
  renderAll();
}

bootApp().catch((e) => console.error(e));

