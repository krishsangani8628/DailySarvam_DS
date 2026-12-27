/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { voiceSessionState } from '../voice/voice-agent.js';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function micBadgeMeta(perm, phase) {
  if (phase === 'listening') return { cls: 'ds-badge-verified', label: 'Mic Active · Recording' };
  if (phase === 'processing') return { cls: 'ds-badge-executing', label: 'Transcribing...' };
  if (perm === 'granted') return { cls: 'ds-badge-verified', label: 'Mic Permitted' };
  if (perm === 'denied') return { cls: 'ds-badge-blocked', label: 'Mic Blocked (Allow in Site Settings)' };
  if (perm === 'insecure_context') return { cls: 'ds-badge-waiting', label: 'HTTPS Needed on LAN' };
  if (perm === 'no_device') return { cls: 'ds-badge-waiting', label: 'No Microphone Detected' };
  if (perm === 'busy') return { cls: 'ds-badge-waiting', label: 'Mic In Use Elsewhere' };
  return { cls: 'ds-badge-executing', label: 'Tap Mic to Allow Access' };
}

export function renderVoiceOrb() {
  const active = voiceSessionState.phase === 'listening';
  const busy = voiceSessionState.phase === 'processing' || voiceSessionState.phase === 'requesting_mic';
  const badge = micBadgeMeta(voiceSessionState.permission, voiceSessionState.phase);
  const btnText = active ? 'Stop' : busy ? '...' : 'Mic';

  return `
    <div style="display:flex;flex-direction:column;align-items:center;gap:.65rem;width:100%">
      <div class="ds-voice-orb-shell">
        <div id="ds-voice-orb-stage" class="ds-voice-orb-stage ${active ? 'is-active' : ''}">
          <button
            id="ds-voice-orb"
            class="ds-voice-orb ${active ? 'is-active' : ''}"
            type="button"
            aria-label="${active ? 'Stop and send voice input' : 'Request microphone and start voice assistant'}"
          >${btnText}</button>
        </div>
        <div style="text-align:left">
          <div class="ds-row" style="gap:.45rem">
            <strong>Speak once. Get the work handled.</strong>
            <span id="ds-mic-perm-badge" class="ds-badge ${badge.cls}">${badge.label}</span>
          </div>
          <div class="ds-row" style="gap:.5rem;margin-top:.2rem">
            <span class="ds-muted">Voice status: <span id="ds-voice-phase">${voiceSessionState.phase}</span></span>
            <button id="ds-voice-handsfree" class="ds-chip" type="button" style="padding:.15rem .6rem;font-size:.75rem">
              Hands-Free: ${voiceSessionState.handsFree ? 'On' : 'Off'}
            </button>
            ${
              active || busy || voiceSessionState.phase === 'speaking'
                ? '<button id="ds-voice-stop" class="ds-chip" type="button" style="padding:.15rem .6rem;font-size:.75rem;border-color:rgba(251,113,133,.45);color:#FECDD3">Cancel</button>'
                : ''
            }
          </div>
        </div>
      </div>
      ${
        voiceSessionState.liveTranscript || active
          ? `<div class="ds-voice-caption" aria-live="polite">
               <span class="ds-muted">Heard: </span>
               <span id="ds-voice-live-text">${esc(voiceSessionState.liveTranscript) || 'Speak naturally in Gujarati, Hindi, or English...'}</span>
             </div>`
          : ''
      }
      ${
        Array.isArray(voiceSessionState.messages) && voiceSessionState.messages.length
          ? `<div class="ds-voice-dialogue" aria-label="Live Voice Conversation">
               ${voiceSessionState.messages.slice(-4).map((m) => `
                 <div class="ds-voice-bubble ${m.role === 'user' ? 'ds-voice-bubble-user' : 'ds-voice-bubble-agent'}">
                   <strong>${m.role === 'user' ? 'You (Voice)' : 'DailySarvam Agent'}:</strong> ${esc(m.text)}
                 </div>
               `).join('')}
             </div>`
          : voiceSessionState.lastReplyText
            ? `<div class="ds-voice-caption" role="status">${esc(voiceSessionState.lastReplyText)}</div>`
            : ''
      }
      ${
        voiceSessionState.micMessage
          ? `<div id="ds-mic-guidance" class="ds-muted" style="font-size:.84rem;max-width:580px">${esc(voiceSessionState.micMessage)}</div>`
          : ''
      }
    </div>
  `;
}
