/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { formatSilenceCountdown } from '../ts/voice/vad-engine.js';
import { voiceSessionState } from '../voice/voice-agent.js';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function micBadgeMeta(perm, visual, phase) {
  if (visual === 'speaking') return { cls: 'ds-badge-verified', label: 'Speaking · VAD Active' };
  if (visual === 'listening' || phase === 'listening') return { cls: 'ds-badge-verified', label: 'Listening Continuously' };
  if (visual === 'stopped' || phase === 'stopped') return { cls: 'ds-badge-executing', label: 'Stopped Cleanly' };
  if (phase === 'processing') return { cls: 'ds-badge-executing', label: 'Organising Speech...' };
  if (perm === 'granted') return { cls: 'ds-badge-verified', label: 'Mic Ready (1 Click)' };
  if (perm === 'denied') return { cls: 'ds-badge-blocked', label: 'Mic Blocked (Allow in Site Settings)' };
  if (perm === 'insecure_context') return { cls: 'ds-badge-waiting', label: 'HTTPS Needed on LAN' };
  if (perm === 'no_device') return { cls: 'ds-badge-waiting', label: 'No Microphone Found' };
  if (perm === 'busy') return { cls: 'ds-badge-waiting', label: 'Mic Busy Elsewhere' };
  return { cls: 'ds-badge-executing', label: 'Tap Mic Once to Start' };
}

function renderMicGlyphSvg(isActive) {
  return `
    <span class="ds-mic-glyph-wrap" aria-hidden="true">
      <svg class="ds-mic-svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="9" y="2.75" width="6" height="11" rx="3" stroke="currentColor" stroke-width="2" />
        <path d="M5.5 11.25C5.5 14.84 8.41 17.75 12 17.75C15.59 17.75 18.5 14.84 18.5 11.25" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M12 17.75V21.25M8.75 21.25H15.25" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
      ${
        isActive
          ? `<span class="ds-mic-eq">
               <span class="ds-mic-eq-bar"></span>
               <span class="ds-mic-eq-bar"></span>
               <span class="ds-mic-eq-bar"></span>
               <span class="ds-mic-eq-bar"></span>
             </span>`
          : ''
      }
    </span>
  `;
}

export function renderVoiceOrb() {
  const isListening = voiceSessionState.phase === 'listening';
  const visual = voiceSessionState.micVisual || (isListening ? 'listening' : 'inactive');
  const busy = voiceSessionState.phase === 'processing' || voiceSessionState.phase === 'requesting_mic';
  const badge = micBadgeMeta(voiceSessionState.permission, visual, voiceSessionState.phase);
  const timerLabel =
    visual === 'speaking'
      ? `Speaking · timer reset (${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)})`
      : isListening
        ? `Listening · auto-off in ${formatSilenceCountdown(voiceSessionState.silenceRemainingMs)}`
        : visual === 'stopped'
          ? 'Stopped · microphone released'
          : `1 click → auto-off after ${formatSilenceCountdown(voiceSessionState.silenceTimeoutMs)} silence`;

  return `
    <div class="ds-voice-center-stage">
      <div class="ds-voice-orb-shell" data-mic-state="${visual}">
        <div
          id="ds-voice-orb-stage"
          class="ds-voice-orb-stage ${isListening ? 'is-active' : ''} ${visual === 'speaking' ? 'is-speaking' : ''} ${visual === 'stopped' ? 'is-stopped' : ''}"
          data-mic-state="${visual}"
          style="--ds-mic-level:${Number(voiceSessionState.micLevel || 0).toFixed(3)}"
        >
          <button
            id="ds-voice-orb"
            class="ds-voice-orb ${isListening ? 'is-active' : ''} ${visual === 'speaking' ? 'is-speaking' : ''} ${visual === 'stopped' ? 'is-stopped' : ''}"
            data-mic-state="${visual}"
            type="button"
            aria-label="${isListening ? 'Stop continuous voice listening' : 'Tap once to allow microphone and listen continuously'}"
          >
            ${busy ? '<span style="font-size:.82rem">...</span>' : renderMicGlyphSvg(isListening)}
          </button>
        </div>
        <div style="text-align:left">
          <div class="ds-row" style="gap:.45rem">
            <strong>Speak once. Continuous VAD listening.</strong>
            <span id="ds-mic-perm-badge" class="ds-badge ${badge.cls}">${badge.label}</span>
          </div>
          <div class="ds-row" style="gap:.55rem;margin-top:.24rem">
            <span class="ds-muted">State: <span id="ds-voice-phase">${voiceSessionState.phase}</span></span>
            <span id="ds-vad-timer" class="ds-badge ds-badge-executing" style="font-variant-numeric:tabular-nums">${timerLabel}</span>
            ${
              isListening || busy || voiceSessionState.phase === 'speaking'
                ? '<button id="ds-voice-stop" class="ds-chip" type="button" style="padding:.15rem .62rem;font-size:.75rem;border-color:rgba(251,113,133,.45);color:#FECDD3">Stop Mic</button>'
                : ''
            }
          </div>
        </div>
      </div>
      ${
        voiceSessionState.liveTranscript || isListening
          ? `<div class="ds-voice-caption" aria-live="polite">
               <span class="ds-muted">Live Voice: </span>
               <span id="ds-voice-live-text">${esc(voiceSessionState.liveTranscript) || 'બોલવાનું શરૂ કરો — બોલતી વખતે 2-મિનિટનું ટાઇમર આપમેળે રીસેટ થશે...'}</span>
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
          ? `<div id="ds-mic-guidance" class="ds-muted" style="font-size:.85rem;max-width:600px">${esc(voiceSessionState.micMessage)}</div>`
          : ''
      }
    </div>
  `;
}
