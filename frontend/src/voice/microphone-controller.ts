/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */

import type {
  MicPermissionState,
  MicSupportReport,
  RecordedAudioCapture
} from '../types/ui.js';

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

interface ExtendedWindow extends Window {
  SpeechRecognition?: SpeechCtor;
  webkitSpeechRecognition?: SpeechCtor;
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

interface AudioCodecCandidate {
  readonly mimeType: string;
  readonly filename: string;
}

const CODEC_PRIORITY: readonly AudioCodecCandidate[] = [
  { mimeType: 'audio/webm;codecs=opus', filename: 'voice.webm' },
  { mimeType: 'audio/webm', filename: 'voice.webm' },
  { mimeType: 'audio/mp4;codecs=mp4a.40.2', filename: 'voice.m4a' },
  { mimeType: 'audio/mp4', filename: 'voice.m4a' },
  { mimeType: 'audio/ogg;codecs=opus', filename: 'voice.ogg' }
];

export function pickSupportedAudioMimeType(): AudioCodecCandidate {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return { mimeType: 'audio/webm', filename: 'voice.webm' };
  }
  for (const cand of CODEC_PRIORITY) {
    try {
      if (MediaRecorder.isTypeSupported(cand.mimeType)) {
        return cand;
      }
    } catch {
      /* ignore browser codec probe quirks */
    }
  }
  return { mimeType: 'audio/webm', filename: 'voice.webm' };
}

export async function inspectMicrophoneSupport(): Promise<MicSupportReport> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isSecureContext: false,
      hasMediaDevices: false,
      hasMediaRecorder: false,
      hasSpeechRecognition: false,
      permission: 'unsupported'
    };
  }

  const win = window as ExtendedWindow;
  const isSecureContext = Boolean(win.isSecureContext);
  const hasMediaDevices = Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
  const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
  const hasSpeechRecognition = Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);

  if (!isSecureContext) {
    return {
      isSecureContext,
      hasMediaDevices,
      hasMediaRecorder,
      hasSpeechRecognition,
      permission: 'insecure_context'
    };
  }
  if (!hasMediaDevices) {
    return {
      isSecureContext,
      hasMediaDevices,
      hasMediaRecorder,
      hasSpeechRecognition,
      permission: 'unsupported'
    };
  }

  let permission: MicPermissionState = 'prompt';
  try {
    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
        permission = status.state;
      }
    }
  } catch {
    // Safari and Firefox do not always implement Permissions.query({ name: 'microphone' }); keep 'prompt'.
  }

  return {
    isSecureContext,
    hasMediaDevices,
    hasMediaRecorder,
    hasSpeechRecognition,
    permission
  };
}

export async function watchMicrophonePermission(
  onChange: (state: MicPermissionState) => void
): Promise<void> {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
  try {
    const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    status.onchange = () => {
      if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
        onChange(status.state);
      }
    };
  } catch {
    /* ignore browsers without permission change events */
  }
}

export function mapGetUserMediaError(err: unknown): { state: MicPermissionState; message: string } {
  const name = (err as { name?: string })?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      state: 'denied',
      message: 'Microphone access was blocked. Allow Microphone in browser site settings and tap Mic again.'
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return {
      state: 'no_device',
      message: 'No working microphone device was detected on this device.'
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return {
      state: 'busy',
      message: 'Microphone is busy in another app. Close other audio apps and try again.'
    };
  }
  return {
    state: 'unsupported',
    message: (err as { message?: string })?.message || 'Unable to access microphone on this browser.'
  };
}

export interface MicSessionHooks {
  readonly languageBcp: string;
  readonly onLevel?: (level: number) => void;
  readonly onTranscript?: (text: string, isFinal: boolean) => void;
}

/**
 * Real cross-device microphone capture engine:
 * 1) Calls navigator.mediaDevices.getUserMedia() immediately on user gesture (Desktop, Android, iOS Safari)
 * 2) Meters RMS audio level via Web Audio API without clipping
 * 3) Records compressed opus/mp4 audio via MediaRecorder for Sarvam Saaras STT
 * 4) Runs Web SpeechRecognition in parallel where supported for live instant captions
 */
export class MicrophoneCaptureSession {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private codec: AudioCodecCandidate = { mimeType: 'audio/webm', filename: 'voice.webm' };
  private audioCtx: AudioContext | null = null;
  private meterRaf = 0;
  private recognition: BrowserSpeechRecognition | null = null;
  private finalTranscript = '';
  private latestInterim = '';
  private startedAt = 0;

  async start(hooks: MicSessionHooks): Promise<void> {
    if (typeof window === 'undefined' || !window.isSecureContext) {
      throw Object.assign(
        new Error('Microphone requires HTTPS or localhost / 127.0.0.1. Open https://dailysarvam.vercel.app or http://127.0.0.1:8000.'),
        { name: 'SecurityError' }
      );
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      throw Object.assign(
        new Error('Browser does not support navigator.mediaDevices.getUserMedia audio input.'),
        { name: 'NotSupportedError' }
      );
    }

    // Must be called immediately on user gesture so iOS Safari and Android Chrome show permission prompt reliably.
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      },
      video: false
    });

    this.startedAt = Date.now();
    this.chunks = [];
    this.finalTranscript = '';
    this.latestInterim = '';
    this.codec = pickSupportedAudioMimeType();

    // Start MediaRecorder for cross-browser compressed audio upload to /api/v1/voice/converse
    if (typeof MediaRecorder !== 'undefined') {
      try {
        this.recorder = this.codec.mimeType
          ? new MediaRecorder(this.stream, { mimeType: this.codec.mimeType })
          : new MediaRecorder(this.stream);
      } catch {
        this.recorder = new MediaRecorder(this.stream);
      }
      this.recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          this.chunks.push(ev.data);
        }
      };
      this.recorder.start(250);
    }

    // Start live Web Audio RMS meter
    this.startAudioLevelMeter(hooks.onLevel);

    // Best-effort progressive SpeechRecognition captions alongside real MediaRecorder audio
    this.startSpeechRecognition(hooks.languageBcp, hooks.onTranscript);
  }

  private startAudioLevelMeter(onLevel?: (level: number) => void): void {
    if (!this.stream || !onLevel || typeof window === 'undefined') return;
    const win = window as ExtendedWindow;
    const Ctx = win.AudioContext || win.webkitAudioContext;
    if (!Ctx) return;

    try {
      const ctx = new Ctx();
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      const source = ctx.createMediaStreamSource(this.stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const bins = new Uint8Array(analyser.frequencyBinCount);
      this.audioCtx = ctx;

      const sample = (): void => {
        if (!this.audioCtx) return;
        analyser.getByteTimeDomainData(bins);
        let sumSq = 0;
        for (let i = 0; i < bins.length; i += 1) {
          const centered = ((bins[i] ?? 128) - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.min(1, Math.sqrt(sumSq / bins.length) * 3.4);
        onLevel(rms);
        this.meterRaf = window.requestAnimationFrame(sample);
      };
      this.meterRaf = window.requestAnimationFrame(sample);
    } catch {
      /* AudioContext unavailable or blocked in headless environment; recording continues cleanly */
    }
  }

  private startSpeechRecognition(
    languageBcp: string,
    onTranscript?: (text: string, isFinal: boolean) => void
  ): void {
    if (typeof window === 'undefined') return;
    const win = window as ExtendedWindow;
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    try {
      const rec = new Ctor();
      rec.lang = languageBcp || 'gu-IN';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (ev: BrowserSpeechRecognitionEvent) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
          const res = ev.results[i];
          const text = res?.[0]?.transcript || '';
          if (res?.isFinal) {
            this.finalTranscript = `${this.finalTranscript} ${text}`.trim();
          } else {
            interim = `${interim} ${text}`.trim();
          }
        }
        this.latestInterim = interim;
        const combined = `${this.finalTranscript} ${this.latestInterim}`.trim();
        if (combined && onTranscript) {
          onTranscript(combined, Boolean(this.finalTranscript && !this.latestInterim));
        }
      };
      rec.onerror = () => {
        // Android Chrome or offline devices can reject WebSpeech while MediaRecorder still captures audio cleanly.
      };
      rec.start();
      this.recognition = rec;
    } catch {
      this.recognition = null;
    }
  }

  async stop(): Promise<RecordedAudioCapture> {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        /* ignore */
      }
      this.recognition = null;
    }

    if (this.meterRaf) {
      window.cancelAnimationFrame(this.meterRaf);
      this.meterRaf = 0;
    }

    if (this.audioCtx) {
      try {
        await this.audioCtx.close();
      } catch {
        /* ignore */
      }
      this.audioCtx = null;
    }

    let recordedBlob: Blob | null = null;
    if (this.recorder && this.recorder.state !== 'inactive') {
      recordedBlob = await new Promise<Blob | null>((resolve) => {
        const rec = this.recorder;
        if (!rec) {
          resolve(null);
          return;
        }
        rec.onstop = () => {
          const mime = rec.mimeType || this.codec.mimeType || 'audio/webm';
          resolve(this.chunks.length ? new Blob(this.chunks, { type: mime }) : null);
        };
        try {
          rec.stop();
        } catch {
          resolve(null);
        }
      });
    } else if (this.chunks.length) {
      recordedBlob = new Blob(this.chunks, { type: this.codec.mimeType });
    }
    this.recorder = null;

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        try {
          track.stop();
        } catch {
          /* ignore */
        }
      }
      this.stream = null;
    }

    const transcript = `${this.finalTranscript} ${this.latestInterim}`.trim();
    const durationMs = this.startedAt ? Math.max(0, Date.now() - this.startedAt) : 0;

    return {
      blob: recordedBlob,
      mimeType: recordedBlob?.type || this.codec.mimeType,
      filename: this.codec.filename,
      transcript,
      durationMs
    };
  }
}

export async function playBase64AudioList(audios: readonly string[]): Promise<void> {
  if (typeof Audio === 'undefined' || !audios || !audios.length) return;
  for (const raw of audios) {
    const clean = String(raw || '').trim();
    if (!clean) continue;
    const src = clean.startsWith('data:') ? clean : `data:audio/wav;base64,${clean}`;
    try {
      const audio = new Audio(src);
      await audio.play();
      break;
    } catch {
      /* Autoplay or unsupported codec in headless test; never block turn completion */
    }
  }
}
