/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from '../core/api-client.js';
import { emit } from '../core/event-bus.js';
import { setState, store } from '../core/state-store.js';
import { getSelectedLanguageMeta } from './language-state.js';
import { playTtsOrSpeechFallback } from '../ts/voice/voice-loop-helpers.js';
import {
  DEFAULT_SILENCE_TIMEOUT_MS,
  formatSilenceCountdown
} from '../ts/voice/vad-engine.js';
import {
  inspectMicrophoneSupport,
  mapGetUserMediaError,
  MicrophoneCaptureSession,
  watchMicrophonePermission
} from '../ts/voice/microphone-controller.js';

export const voiceSessionState = {
  phase: 'idle', // idle | requesting_mic | listening | processing | speaking | stopped | error | blocked
  micVisual: 'inactive', // inactive | listening | speaking | stopped
  permission: 'prompt', // prompt | granted | denied | insecure_context | unsupported | no_device | busy
  handsFree: true,
  config: null,
  capture: null,
  liveTranscript: '',
  lastReplyText: '',
  micMessage: '',
  micLevel: 0,
  silenceTimeoutMs: DEFAULT_SILENCE_TIMEOUT_MS,
  silenceRemainingMs: DEFAULT_SILENCE_TIMEOUT_MS,
  messages: [],
  manualStopped: false,
  isSecureContext: typeof window !== 'undefined' ? Boolean(window.isSecureContext) : true
};

let processingChain = Promise.resolve();
let settleTimer = null;

function applyLiveOrbDomUpdates(visualState, level, silenceRemainingMs) {
  voiceSessionState.micVisual = visualState;
  voiceSessionState.micLevel = level;
  voiceSessionState.silenceRemainingMs = silenceRemainingMs;
  if (typeof document === 'undefined') return;

  const stage = document.getElementById('ds-voice-orb-stage');
  if (stage) {
    stage.setAttribute('data-mic-state', visualState);
    stage.classList.toggle('is-active', visualState === 'listening' || visualState === 'speaking');
    stage.classList.toggle('is-speaking', visualState === 'speaking');
    stage.classList.toggle('is-stopped', visualState === 'stopped');
    stage.style.setProperty('--ds-mic-level', level.toFixed(3));
  }

  const orb = document.getElementById('ds-voice-orb');
  if (orb) {
    orb.setAttribute('data-mic-state', visualState);
    orb.classList.toggle('is-active', visualState === 'listening' || visualState === 'speaking');
    orb.classList.toggle('is-speaking', visualState === 'speaking');
  }

  const timerEl = document.getElementById('ds-vad-timer');
  if (timerEl) {
    if (visualState === 'speaking') {
      timerEl.textContent = `Speaking · timer reset (${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)})`;
    } else if (visualState === 'listening') {
      timerEl.textContent = `Listening · auto-off in ${formatSilenceCountdown(silenceRemainingMs)}`;
    } else if (visualState === 'stopped') {
      timerEl.textContent = 'Stopped · microphone released';
    } else {
      timerEl.textContent = `1 click → auto-off after ${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)} silence`;
    }
  }
}

function transitionToStoppedThenInactive(reasonText) {
  if (settleTimer) {
    window.clearTimeout(settleTimer);
    settleTimer = null;
  }
  voiceSessionState.phase = 'stopped';
  voiceSessionState.micMessage = reasonText;
  applyLiveOrbDomUpdates('stopped', 0, voiceSessionState.silenceTimeoutMs);
  emit('voice:updated', { status: 'STOPPED' });

  if (typeof window !== 'undefined') {
    settleTimer = window.setTimeout(() => {
      if (voiceSessionState.phase === 'stopped') {
        voiceSessionState.phase = 'idle';
        applyLiveOrbDomUpdates('inactive', 0, voiceSessionState.silenceTimeoutMs);
        emit('voice:updated', { status: 'INACTIVE' });
      }
    }, 700);
  } else {
    voiceSessionState.phase = 'idle';
    voiceSessionState.micVisual = 'inactive';
  }
}

async function submitCapturedSegment(capture, { resumeListeningAfterTts = true } = {}) {
  const capturedTranscript = (capture?.transcript || '').trim();
  if (capturedTranscript) {
    voiceSessionState.liveTranscript = capturedTranscript;
    const inp = document.getElementById('ds-intake-text');
    if (inp) inp.value = capturedTranscript;
  }

  const hasAudioBytes = Boolean(capture?.blob && capture.blob.size > 0);
  if (!hasAudioBytes && !capturedTranscript) {
    return { status: 'NO_SPEECH' };
  }

  if (store.guestSession?.static_preview || !store.guestSession?.access_token) {
    voiceSessionState.lastReplyText = capturedTranscript
      ? `Captured speech cleanly (${capture.durationMs}ms). Connect API backend to process automatically.`
      : `Recorded ${Math.round((capture.blob?.size || 0) / 1024)} KB audio while staying continuously open.`;
    emit('voice:updated', { status: 'CAPTURED_LOCAL' });
    return { status: 'CAPTURED_LOCAL', transcript: capturedTranscript };
  }

  try {
    const form = new FormData();
    if (hasAudioBytes) {
      form.append('audio', capture.blob, capture.filename || 'voice.webm');
    }
    if (capturedTranscript) {
      form.append('transcript', capturedTranscript);
    }
    form.append('language', store.language || 'gu');
    form.append('timezone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata');
    if (store.activeBatch?.id) {
      form.append('batch_id', store.activeBatch.id);
    }
    form.append('speak_reply', 'true');

    const reply = await apiRequest('/api/v1/voice/converse', {
      method: 'POST',
      body: form
    });
    if (reply.transcript) {
      voiceSessionState.liveTranscript = reply.transcript;
      voiceSessionState.messages.push({ role: 'user', text: reply.transcript });
      const inp = document.getElementById('ds-intake-text');
      if (inp) inp.value = reply.transcript;
    }
    voiceSessionState.lastReplyText = reply.reply_text || '';
    if (reply.reply_text) {
      voiceSessionState.messages.push({ role: 'agent', text: reply.reply_text });
    }
    if (voiceSessionState.messages.length > 8) {
      voiceSessionState.messages = voiceSessionState.messages.slice(-8);
    }
    if (reply.batch_id) {
      const batch = await apiRequest(`/api/v1/intake/batches/${reply.batch_id}`);
      setState({ activeBatch: batch });
    }
    if (reply.status !== 'NO_SPEECH_DETECTED' && reply.reply_text && voiceSessionState.capture) {
      voiceSessionState.capture.setPausedForPlayback(true);
      try {
        await playTtsOrSpeechFallback(reply.tts_audios || [], reply.reply_text, store.language || 'gu');
      } finally {
        voiceSessionState.capture?.setPausedForPlayback(false);
      }
    } else if (reply.status !== 'NO_SPEECH_DETECTED' && reply.reply_text && !resumeListeningAfterTts) {
      await playTtsOrSpeechFallback(reply.tts_audios || [], reply.reply_text, store.language || 'gu');
    }
    emit('voice:updated', reply);
    return reply;
  } catch (err) {
    voiceSessionState.micMessage = err?.message || 'Could not process voice segment cleanly.';
    emit('voice:updated', { status: 'ERROR', error: voiceSessionState.micMessage });
    return { status: 'ERROR', error: voiceSessionState.micMessage };
  }
}

export async function refreshMicrophoneCapabilities(onChange) {
  const report = await inspectMicrophoneSupport();
  voiceSessionState.permission = report.permission;
  voiceSessionState.isSecureContext = report.isSecureContext;
  if (report.permission === 'insecure_context') {
    voiceSessionState.micMessage =
      'મોબાઇલ/LAN HTTP પર માઇક બંધ હોય છે. https://dailysarvam.vercel.app અથવા http://127.0.0.1:8000 વાપરો.';
  } else if (report.permission === 'denied') {
    voiceSessionState.micMessage =
      'માઇક પરમિશન બ્લૉક છે: બ્રાઉઝર Address Bar આઇકન → Site settings → Microphone → Allow કરો અને Mic પર ક્લિક કરો.';
  } else if (report.permission === 'unsupported') {
    voiceSessionState.micMessage = 'Microphone API unavailable in this browser. You can still type below.';
  } else {
    voiceSessionState.micMessage = '';
  }

  await watchMicrophonePermission((nextState) => {
    voiceSessionState.permission = nextState;
    if (nextState === 'granted' && voiceSessionState.phase !== 'blocked') {
      voiceSessionState.micMessage = '';
    }
    if (typeof onChange === 'function') onChange();
  });
  return report;
}

export async function startVoiceAgentSession({ silenceTimeoutMs, utterancePauseMs } = {}) {
  if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'requesting_mic') {
    return { status: 'ALREADY_ACTIVE' };
  }
  if (settleTimer) {
    window.clearTimeout(settleTimer);
    settleTimer = null;
  }

  const effectiveTimeout = Number(silenceTimeoutMs) > 0 ? Number(silenceTimeoutMs) : DEFAULT_SILENCE_TIMEOUT_MS;
  voiceSessionState.silenceTimeoutMs = effectiveTimeout;
  voiceSessionState.silenceRemainingMs = effectiveTimeout;
  voiceSessionState.phase = 'requesting_mic';
  voiceSessionState.manualStopped = false;
  voiceSessionState.liveTranscript = '';
  voiceSessionState.micMessage = 'માઇક્રોફોન પરમિશન માટે પૂછી રહ્યા છીએ...';

  const langMeta = getSelectedLanguageMeta();
  const session = new MicrophoneCaptureSession();

  try {
    await session.start({
      languageBcp: langMeta.bcp || 'gu-IN',
      silenceTimeoutMs: effectiveTimeout,
      utterancePauseMs: utterancePauseMs ?? 1350,
      onLevel: (rms) => {
        applyLiveOrbDomUpdates(voiceSessionState.micVisual, rms, voiceSessionState.silenceRemainingMs);
      },
      onVadState: (visualState, remainingMs) => {
        const nextPhase = visualState === 'speaking' ? 'speaking' : visualState === 'listening' ? 'listening' : voiceSessionState.phase;
        voiceSessionState.phase = nextPhase === 'stopped' ? 'stopped' : 'listening';
        applyLiveOrbDomUpdates(visualState, voiceSessionState.micLevel, remainingMs);
      },
      onTranscript: (text) => {
        voiceSessionState.liveTranscript = text;
        const capEl = document.getElementById('ds-voice-live-text');
        if (capEl) capEl.textContent = text;
        const inp = document.getElementById('ds-intake-text');
        if (inp && text) inp.value = text;
      },
      onUtteranceReady: (segment) => {
        processingChain = processingChain.then(() =>
          submitCapturedSegment(segment, { resumeListeningAfterTts: true })
        );
      },
      onSilenceTimeout: () => {
        void finishListeningAndSend({ reason: 'silence_timeout' });
      }
    });

    voiceSessionState.capture = session;
    voiceSessionState.permission = 'granted';
    voiceSessionState.phase = 'listening';
    voiceSessionState.micMessage = 'માઇક્રોફોન ચાલુ છે — બસ બોલતા રહો. ૨ મિનિટ અવાજ ન આવે તો આપમેળે બંધ થશે.';
    applyLiveOrbDomUpdates('listening', 0, effectiveTimeout);
  } catch (err) {
    const mapped = mapGetUserMediaError(err);
    voiceSessionState.permission = mapped.state;
    voiceSessionState.phase = mapped.state === 'denied' || mapped.state === 'insecure_context' ? 'blocked' : 'error';
    voiceSessionState.micMessage = mapped.message;
    applyLiveOrbDomUpdates('inactive', 0, effectiveTimeout);
    return { status: 'BLOCKED', permission: mapped.state, error: mapped.message };
  }

  try {
    const cfg = await apiRequest('/api/v1/voice/session', {
      method: 'POST',
      body: { language: store.language || 'gu' }
    });
    voiceSessionState.config = cfg;
    return cfg;
  } catch {
    return { status: 'READY', mode: 'continuous_vad_mic' };
  }
}

export async function finishListeningAndSend({ reason = 'manual' } = {}) {
  const session = voiceSessionState.capture;
  voiceSessionState.capture = null;
  if (reason === 'manual') {
    voiceSessionState.manualStopped = true;
  }

  if (!session) {
    transitionToStoppedThenInactive(
      reason === 'silence_timeout'
        ? 'સતત ૨ મિનિટ સુધી કોઈ અવાજ ન મળતાં માઇક્રોફોન આપમેળે બંધ થયો.'
        : 'માઇક્રોફોન બંધ થયો.'
    );
    return { status: 'IDLE' };
  }

  voiceSessionState.phase = 'processing';
  const capture = await session.stop();
  await processingChain;

  const hasTrailingSpeech = Boolean((capture.transcript || '').trim() || (capture.blob && capture.blob.size > 0));
  if (hasTrailingSpeech) {
    await submitCapturedSegment(capture, { resumeListeningAfterTts: false });
  }

  transitionToStoppedThenInactive(
    reason === 'silence_timeout'
      ? '૨ મિનિટ સુધી કોઈ અવાજ ન મળવાથી માઇક્રોફોન અને audio streams આપમેળે સુરક્ષિત બંધ થઈ ગયા.'
      : 'માઇક્રોફોન અને તમામ audio streams સુરક્ષિત બંધ થયા.'
  );
  return { status: 'STOPPED', reason };
}

export function stopVoiceAgentSession() {
  voiceSessionState.manualStopped = true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
  const session = voiceSessionState.capture;
  voiceSessionState.capture = null;
  if (session) {
    void session.stop();
  }
  transitionToStoppedThenInactive('માઇક્રોફોન અને તમામ audio tracks બંધ કરી દેવાયા છે.');
}
