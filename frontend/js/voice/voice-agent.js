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
  inspectMicrophoneSupport,
  mapGetUserMediaError,
  MicrophoneCaptureSession,
  watchMicrophonePermission
} from '../ts/voice/microphone-controller.js';

export const voiceSessionState = {
  phase: 'idle', // idle | requesting_mic | listening | processing | speaking | error | blocked
  permission: 'prompt', // prompt | granted | denied | insecure_context | unsupported | no_device | busy
  handsFree: true,
  config: null,
  capture: null,
  liveTranscript: '',
  lastReplyText: '',
  micMessage: '',
  micLevel: 0,
  messages: [],
  manualStopped: false,
  isSecureContext: typeof window !== 'undefined' ? Boolean(window.isSecureContext) : true
};

function updateMicLevelVisual(level) {
  voiceSessionState.micLevel = level;
  if (typeof document === 'undefined') return;
  const stage = document.getElementById('ds-voice-orb-stage');
  if (stage) {
    stage.style.setProperty('--ds-mic-level', level.toFixed(3));
  }
}

export async function refreshMicrophoneCapabilities(onChange) {
  const report = await inspectMicrophoneSupport();
  voiceSessionState.permission = report.permission;
  voiceSessionState.isSecureContext = report.isSecureContext;
  if (report.permission === 'insecure_context') {
    voiceSessionState.micMessage =
      'Microphone requires HTTPS on LAN IPs. Use https://dailysarvam.vercel.app (all devices) or http://127.0.0.1:8000 / http://localhost:8000 (this PC).';
  } else if (report.permission === 'denied') {
    voiceSessionState.micMessage =
      'Microphone permission is blocked in your browser. Allow Microphone in Site Settings and tap Mic again.';
  } else if (report.permission === 'unsupported') {
    voiceSessionState.micMessage = 'Microphone API unavailable in this browser. You can still type below.';
  } else {
    voiceSessionState.micMessage = '';
  }

  await watchMicrophonePermission((nextState) => {
    voiceSessionState.permission = nextState;
    if (nextState === 'granted') voiceSessionState.micMessage = '';
    if (typeof onChange === 'function') onChange();
  });
  return report;
}

export async function startVoiceAgentSession({ onTranscriptUpdate, onStateUpdate } = {}) {
  if (voiceSessionState.phase === 'listening' || voiceSessionState.phase === 'processing') {
    return { status: 'ALREADY_ACTIVE' };
  }

  voiceSessionState.phase = 'requesting_mic';
  voiceSessionState.manualStopped = false;
  voiceSessionState.liveTranscript = '';
  voiceSessionState.micMessage = 'Requesting browser microphone access...';

  const langMeta = getSelectedLanguageMeta();
  const session = new MicrophoneCaptureSession();

  try {
    // Invoke getUserMedia first on direct user tap so Desktop, Android Chrome, and iOS Safari prompt reliably.
    await session.start({
      languageBcp: langMeta.bcp || 'gu-IN',
      onLevel: (rms) => updateMicLevelVisual(rms),
      onTranscript: (text, isFinal) => {
        voiceSessionState.liveTranscript = text;
        const capEl = document.getElementById('ds-voice-live-text');
        if (capEl) capEl.textContent = text;
        const inp = document.getElementById('ds-intake-text');
        if (inp && text) inp.value = text;
        if (typeof onTranscriptUpdate === 'function') onTranscriptUpdate(text, isFinal);
      }
    });
    voiceSessionState.capture = session;
    voiceSessionState.permission = 'granted';
    voiceSessionState.phase = 'listening';
    voiceSessionState.micMessage = 'Listening live — tap Stop to send & organise.';
    if (typeof onStateUpdate === 'function') onStateUpdate();
  } catch (err) {
    const mapped = mapGetUserMediaError(err);
    voiceSessionState.permission = mapped.state;
    voiceSessionState.phase = mapped.state === 'denied' || mapped.state === 'insecure_context' ? 'blocked' : 'error';
    voiceSessionState.micMessage = mapped.message;
    updateMicLevelVisual(0);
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
    return { status: 'READY', mode: 'local_mic_capture' };
  }
}

export async function finishListeningAndSend() {
  const session = voiceSessionState.capture;
  voiceSessionState.capture = null;
  updateMicLevelVisual(0);

  if (!session) {
    voiceSessionState.phase = 'idle';
    return { status: 'IDLE' };
  }

  voiceSessionState.phase = 'processing';
  const capture = await session.stop();
  const capturedTranscript = (capture.transcript || voiceSessionState.liveTranscript || '').trim();
  if (capturedTranscript) {
    const inp = document.getElementById('ds-intake-text');
    if (inp) inp.value = capturedTranscript;
  }

  if (!capture.blob && !capturedTranscript) {
    voiceSessionState.phase = 'idle';
    voiceSessionState.micMessage = 'No speech detected. Speak clearly after tapping Mic.';
    return { status: 'NO_SPEECH' };
  }

  if (store.guestSession?.static_preview || !store.guestSession?.access_token) {
    voiceSessionState.phase = 'idle';
    voiceSessionState.lastReplyText = capturedTranscript
      ? `Captured speech (${capture.durationMs}ms). Connect API backend to execute automatically.`
      : `Recorded ${Math.round((capture.blob?.size || 0) / 1024)} KB audio. Live backend required for Sarvam STT.`;
    emit('voice:updated', { status: 'CAPTURED_LOCAL' });
    return { status: 'CAPTURED_LOCAL', transcript: capturedTranscript, duration_ms: capture.durationMs };
  }

  try {
    const form = new FormData();
    if (capture.blob && capture.blob.size > 0) {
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
    voiceSessionState.micMessage = '';
    if (reply.batch_id) {
      const batch = await apiRequest(`/api/v1/intake/batches/${reply.batch_id}`);
      setState({ activeBatch: batch });
    }
    if (reply.status !== 'NO_SPEECH_DETECTED' && reply.reply_text) {
      voiceSessionState.phase = 'speaking';
      emit('voice:updated', reply);
      await playTtsOrSpeechFallback(reply.tts_audios || [], reply.reply_text, store.language || 'gu');
    }
    if (!voiceSessionState.manualStopped && voiceSessionState.handsFree && reply.should_listen_next) {
      return await startVoiceAgentSession();
    }
    voiceSessionState.phase = 'idle';
    emit('voice:updated', reply);
    return reply;
  } catch (err) {
    voiceSessionState.phase = 'error';
    voiceSessionState.micMessage = err?.message || 'Could not process voice audio.';
    return { status: 'ERROR', error: voiceSessionState.micMessage };
  }
}

export function stopVoiceAgentSession() {
  voiceSessionState.manualStopped = true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  const session = voiceSessionState.capture;
  voiceSessionState.capture = null;
  updateMicLevelVisual(0);
  if (session) {
    void session.stop();
  }
  voiceSessionState.phase = 'idle';
}
