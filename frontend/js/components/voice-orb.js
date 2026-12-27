/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { voiceSessionState } from '../voice/voice-agent.js';

export function renderVoiceOrb() {
  const active = voiceSessionState.phase === 'listening';
  return `
    <div class="ds-voice-orb-shell">
      <div class="ds-voice-orb-stage ${active ? 'is-active' : ''}">
        <button id="ds-voice-orb" class="ds-voice-orb ${active ? 'is-active' : ''}" type="button" aria-label="${active ? 'Stop voice session' : 'Start Laxmi voice assistant'}">
          ${active ? 'Stop' : 'Mic'}
        </button>
      </div>
      <div style="text-align:left">
        <strong>Speak once. Get the work handled.</strong>
        <div class="ds-muted">Voice status: <span id="ds-voice-phase">${voiceSessionState.phase}</span></div>
      </div>
    </div>
  `;
}
