/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — voice chain: MediaRecorder → proxy STT (Saaras) → browser
// SpeechRecognition → plain text (always available). TTS: Bulbul → speechSynthesis.

import { LANG_BCP } from './config.js';
import { getLang } from './i18n.js';
import * as sarvam from './sarvam.js';

export function micSupported() {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices
    && typeof navigator.mediaDevices.getUserMedia === 'function' && typeof MediaRecorder !== 'undefined';
}

export function browserSttSupported() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

// Saaras takes clips under 30 seconds, and the proxy caps the audio at 2 MB base64.
// The recorder stops itself at 25 s instead of letting the upload be refused.
export const MAX_SECONDS = 25;

export function createRecorder({ maxSeconds = MAX_SECONDS, onLimit = null } = {}) {
  let rec = null; let chunks = []; let stream = null; let stopped = false; let timer = null;
  const clear = () => { if (timer) { clearTimeout(timer); timer = null; } };
  return {
    isRecording() { return !!rec && rec.state === 'recording'; },
    async start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      stopped = false;
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.start();
      timer = setTimeout(() => {
        timer = null;
        if (!rec || rec.state !== 'recording') return;
        // The caller decides what a long recording means; it stops the recorder itself.
        if (typeof onLimit === 'function') { try { onLimit(); } catch { /* caller's problem */ } }
        else { try { rec.stop(); } catch { /* already stopped */ } }
      }, Math.max(1, Number(maxSeconds) || MAX_SECONDS) * 1000);
    },
    stop() {
      return new Promise((resolve) => {
        clear();
        if (!rec) { resolve(null); return; }
        const done = () => {
          if (stopped) return;
          stopped = true;
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          if (stream) stream.getTracks().forEach((tr) => tr.stop());
          resolve(blob);
        };
        rec.onstop = done;
        try { rec.stop(); } catch { done(); }
      });
    }
  };
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => {
      const s = String(fr.result || '');
      resolve(s.includes(',') ? s.split(',')[1] : s);
    };
    fr.onerror = () => reject(new Error('READ_FAILED'));
    fr.readAsDataURL(blob);
  });
}

// Sarvam STT via the proxy; returns { text, via: 'sarvam' }.
export async function transcribeBlob(blob) {
  const b64 = await blobToBase64(blob);
  const res = await sarvam.stt(b64, blob.type || 'audio/webm', LANG_BCP[getLang()] || 'gu-IN');
  const text = String(res.transcript || '').trim();
  if (!text) throw new Error('EMPTY_TRANSCRIPT');
  return { text, via: 'sarvam' };
}

// Browser SpeechRecognition fallback; returns { text, via: 'browser' }.
export function browserListen() {
  return new Promise((resolve, reject) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { reject(new Error('NOT_SUPPORTED')); return; }
    const r = new SR();
    r.lang = LANG_BCP[getLang()] || 'gu-IN';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = String(e.results[0][0].transcript || '').trim();
      if (text) resolve({ text, via: 'browser' }); else reject(new Error('EMPTY_TRANSCRIPT'));
    };
    r.onerror = () => reject(new Error('RECOGNITION_FAILED'));
    r.onend = () => reject(new Error('NO_SPEECH'));
    try { r.start(); } catch { reject(new Error('RECOGNITION_FAILED')); }
  });
}

// Bulbul TTS via the proxy, device speechSynthesis as fallback.
export async function speak(text) {
  const clean = String(text || '').slice(0, 600);
  if (!clean) return false;
  try {
    if (await sarvam.proxyReady()) {
      const res = await sarvam.tts(clean, LANG_BCP[getLang()] || 'gu-IN');
      const b64 = res.audios && res.audios[0];
      if (b64) {
        const audio = new Audio(`data:audio/wav;base64,${b64}`);
        await audio.play();
        return true;
      }
    }
  } catch { /* fall through to device speech */ }
  try {
    if (typeof speechSynthesis === 'undefined') return false;
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = LANG_BCP[getLang()] || 'gu-IN';
    speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}
