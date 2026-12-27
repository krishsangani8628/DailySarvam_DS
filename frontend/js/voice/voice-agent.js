/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { apiRequest } from '../core/api-client.js';
import { store } from '../core/state-store.js';

export const voiceSessionState = {
  phase: 'idle', // idle | listening | processing | speaking | error | blocked
  config: null,
  recognition: null
};

export async function startVoiceAgentSession() {
  voiceSessionState.phase = 'processing';
  try {
    const cfg = await apiRequest('/api/v1/voice/session', {
      method: 'POST',
      body: { language: store.language || 'gu' }
    });
    voiceSessionState.config = cfg;
    if (cfg.status === 'READY' && cfg.session_config_id) {
      voiceSessionState.phase = 'listening';
      return cfg;
    }
    // Safe fallback to browser SpeechRecognition if Samvaad widget config is not yet provisioned
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      voiceSessionState.phase = 'listening';
      return { ...cfg, mode: 'browser_speech_recognition' };
    }
    voiceSessionState.phase = 'blocked';
    return cfg;
  } catch (err) {
    voiceSessionState.phase = 'error';
    return { status: 'ERROR', error: err.message };
  }
}

export function stopVoiceAgentSession() {
  if (voiceSessionState.recognition) {
    try { voiceSessionState.recognition.stop(); } catch { /* ignore */ }
    voiceSessionState.recognition = null;
  }
  voiceSessionState.phase = 'idle';
}

