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
import type { MicVisualState } from '../types/voice.js';
import { DEFAULT_SILENCE_TIMEOUT_MS, SilenceCountdownTracker } from './vad-engine.js';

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
    // Safari and Firefox do not implement Permissions.query({ name: 'microphone' }) consistently.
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
    /* ignore */
  }
}

export function mapGetUserMediaError(err: unknown): { state: MicPermissionState; message: string } {
  const name = (err as { name?: string })?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      state: 'denied',
      message:
        'માઇક પરમિશન બ્લૉક છે: બ્રાઉઝર Address Bar આઇકન → Site settings → Microphone → Allow પસંદ કરો અને ફરી Mic ક્લિક કરો.'
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return {
      state: 'no_device',
      message: 'આ ડિવાઇસમાં માઇક્રોફોન હાર્ડવેર મળ્યું નથી. કૃપા કરીને માઇક્રોફોન કનેક્ટ કરો.'
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return {
      state: 'busy',
      message: 'માઇક્રોફોન બીજી એપ્લિકેશનમાં વ્યસ્ત છે. તેને બંધ કરીને ફરી પ્રયત્ન કરો.'
    };
  }
  return {
    state: 'unsupported',
    message: (err as { message?: string })?.message || 'આ બ્રાઉઝરમાં માઇક્રોફોન ઉપલબ્ધ નથી.'
  };
}

export interface MicSessionHooks {
  readonly languageBcp: string;
  readonly silenceTimeoutMs?: number;
  readonly utterancePauseMs?: number;
  readonly onLevel?: (level: number) => void;
  readonly onVadState?: (visualState: MicVisualState, silenceRemainingMs: number) => void;
  readonly onTranscript?: (text: string, isFinal: boolean) => void;
  readonly onUtteranceReady?: (segment: RecordedAudioCapture) => void;
  readonly onSilenceTimeout?: () => void;
}

/**
 * Single-Click Continuous Cross-Device Microphone + Web Audio VAD Session:
 * - Requests native device microphone permission once on click
 * - Keeps MediaStream continuously open across multiple utterances without re-clicking
 * - Runs Web Audio API AnalyserNode + adaptive VAD (listening / speaking states)
 * - Auto-rotates MediaRecorder segments cleanly when speech pauses, keeping the mic open
 * - Resets a strict 2-minute silence countdown on EVERY speech onset/activity
 * - Automatically closes AudioContext + stops all MediaStreamTracks on 2 minutes of silence
 */
export class MicrophoneCaptureSession {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private codec: AudioCodecCandidate = { mimeType: 'audio/webm', filename: 'voice.webm' };
  private audioCtx: AudioContext | null = null;
  private monitorTimer: number | null = null;
  private recognition: BrowserSpeechRecognition | null = null;
  private finalTranscript = '';
  private latestInterim = '';
  private startedAt = 0;
  private segmentStartedAt = 0;
  private tracker: SilenceCountdownTracker | null = null;
  private active = false;
  private rotatingSegment = false;
  private pausedForPlayback = false;
  private hooks: MicSessionHooks | null = null;

  async start(hooks: MicSessionHooks): Promise<void> {
    if (typeof window === 'undefined' || !window.isSecureContext) {
      throw Object.assign(
        new Error(
          'મોબાઇલ/LAN HTTP પર માઇક બંધ હોય છે — https://dailysarvam.vercel.app અથવા http://127.0.0.1:8000 ખોલો.'
        ),
        { name: 'SecurityError' }
      );
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      throw Object.assign(
        new Error('Browser does not support navigator.mediaDevices.getUserMedia audio input.'),
        { name: 'NotSupportedError' }
      );
    }

    // Acquire mic immediately inside user click gesture across Desktop, Android Chrome, and iOS Safari.
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      },
      video: false
    });

    const now = Date.now();
    this.hooks = hooks;
    this.active = true;
    this.pausedForPlayback = false;
    this.startedAt = now;
    this.segmentStartedAt = now;
    this.chunks = [];
    this.finalTranscript = '';
    this.latestInterim = '';
    this.codec = pickSupportedAudioMimeType();

    const silenceTimeoutMs = hooks.silenceTimeoutMs ?? DEFAULT_SILENCE_TIMEOUT_MS;
    this.tracker = new SilenceCountdownTracker(
      {
        silenceTimeoutMs,
        utterancePauseMs: hooks.utterancePauseMs ?? 1350
      },
      now
    );

    this.startSegmentRecorder();
    this.startVadAnalyserLoop();
    this.startSpeechRecognition(hooks.languageBcp);

    hooks.onVadState?.('listening', silenceTimeoutMs);
  }

  /** Pause utterance capture briefly during TTS playback without releasing the mic tracks. */
  setPausedForPlayback(paused: boolean): void {
    this.pausedForPlayback = paused;
    if (!paused && this.tracker) {
      // Do not penalize silence countdown for agent speaking time
      this.tracker.resetSilenceTimer(Date.now());
    }
  }

  /** Programmatic external signal (e.g., manual interaction or SpeechRecognition activity) resets silence clock. */
  notifySpeechActivity(): void {
    this.tracker?.notifyExternalSpeech(Date.now());
  }

  private startSegmentRecorder(): void {
    if (!this.stream || typeof MediaRecorder === 'undefined') return;
    this.chunks = [];
    this.segmentStartedAt = Date.now();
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
    try {
      this.recorder.start(250);
    } catch {
      this.recorder = null;
    }
  }

  private async harvestSegmentAndContinue(): Promise<void> {
    if (!this.active || !this.stream || this.rotatingSegment) return;
    this.rotatingSegment = true;

    try {
      const spokenText = `${this.finalTranscript} ${this.latestInterim}`.trim();
      this.finalTranscript = '';
      this.latestInterim = '';

      let segmentBlob: Blob | null = null;
      const oldRec = this.recorder;
      const prevChunks = this.chunks;
      this.recorder = null;
      this.chunks = [];

      if (oldRec && oldRec.state !== 'inactive') {
        segmentBlob = await new Promise<Blob | null>((resolve) => {
          oldRec.onstop = () => {
            const mime = oldRec.mimeType || this.codec.mimeType || 'audio/webm';
            resolve(prevChunks.length ? new Blob(prevChunks, { type: mime }) : null);
          };
          try {
            oldRec.stop();
          } catch {
            resolve(null);
          }
        });
      }

      const durationMs = this.segmentStartedAt ? Math.max(0, Date.now() - this.segmentStartedAt) : 0;
      if (this.active && this.stream) {
        // Immediately begin next segment on the SAME open MediaStream without re-prompting mic!
        this.startSegmentRecorder();
      }

      if ((segmentBlob || spokenText) && this.hooks?.onUtteranceReady) {
        this.hooks.onUtteranceReady({
          blob: segmentBlob,
          mimeType: segmentBlob?.type || this.codec.mimeType,
          filename: this.codec.filename,
          transcript: spokenText,
          durationMs
        });
      }
    } finally {
      this.rotatingSegment = false;
    }
  }

  private startVadAnalyserLoop(): void {
    if (!this.stream || typeof window === 'undefined') return;
    const win = window as ExtendedWindow;
    const Ctx = win.AudioContext || win.webkitAudioContext;

    let analyser: AnalyserNode | null = null;
    let timeBins: Uint8Array<ArrayBuffer> | null = null;
    let freqBins: Uint8Array<ArrayBuffer> | null = null;

    if (Ctx) {
      try {
        const ctx = new Ctx();
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => undefined);
        }
        const source = ctx.createMediaStreamSource(this.stream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);
        timeBins = new Uint8Array(new ArrayBuffer(analyser.fftSize));
        freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        this.audioCtx = ctx;
      } catch {
        analyser = null;
      }
    }

    // Use setInterval (~60ms cadence) instead of RAF alone so silence detection & 2-min auto-stop stay reliable even in background tabs.
    this.monitorTimer = window.setInterval(() => {
      if (!this.active || !this.tracker) return;

      const now = Date.now();
      let rms = 0;
      let speechBandEnergy = 0;

      if (analyser && timeBins && freqBins && !this.pausedForPlayback) {
        analyser.getByteTimeDomainData(timeBins);
        let sumSq = 0;
        for (let i = 0; i < timeBins.length; i += 1) {
          const centered = ((timeBins[i] ?? 128) - 128) / 128;
          sumSq += centered * centered;
        }
        rms = Math.sqrt(sumSq / timeBins.length);

        analyser.getByteFrequencyData(freqBins);
        // Estimate average energy across human voice bins (~300Hz-3400Hz)
        const startBin = 3;
        const endBin = Math.min(freqBins.length, 44);
        let freqSum = 0;
        for (let b = startBin; b < endBin; b += 1) {
          freqSum += (freqBins[b] ?? 0) / 255;
        }
        speechBandEnergy = endBin > startBin ? freqSum / (endBin - startBin) : 0;
      }

      if (this.pausedForPlayback) {
        this.tracker.resetSilenceTimer(now);
        this.hooks?.onLevel?.(0);
        return;
      }

      const scaledLevel = Math.min(1, rms * 5.2);
      this.hooks?.onLevel?.(scaledLevel);

      const vad = this.tracker.evaluateSample(rms, speechBandEnergy, now);
      const nextVisual: MicVisualState = vad.metrics.isSpeechActive ? 'speaking' : 'listening';
      this.hooks?.onVadState?.(nextVisual, vad.metrics.silenceRemainingMs);

      if (vad.utteranceReady) {
        void this.harvestSegmentAndContinue();
      }

      if (vad.silenceTimedOut) {
        this.hooks?.onVadState?.('stopped', 0);
        this.hooks?.onSilenceTimeout?.();
      }
    }, 65);
  }

  private startSpeechRecognition(languageBcp: string): void {
    if (typeof window === 'undefined') return;
    const win = window as ExtendedWindow;
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const launch = (): void => {
      if (!this.active) return;
      try {
        const rec = new Ctor();
        rec.lang = languageBcp || 'gu-IN';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev: BrowserSpeechRecognitionEvent) => {
          if (this.pausedForPlayback) return;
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
          if (combined) {
            this.tracker?.notifyExternalSpeech(Date.now());
            this.hooks?.onTranscript?.(combined, Boolean(this.finalTranscript && !this.latestInterim));
          }
        };
        rec.onerror = () => {
          /* Ignore transient WebSpeech aborts; MediaRecorder + VAD keep mic alive seamlessly */
        };
        rec.onend = () => {
          // Continuously revive SpeechRecognition without requiring another user click while mic session stays active!
          if (this.active && !this.pausedForPlayback) {
            window.setTimeout(() => launch(), 180);
          }
        };
        rec.start();
        this.recognition = rec;
      } catch {
        this.recognition = null;
      }
    };

    launch();
  }

  async stop(): Promise<RecordedAudioCapture> {
    this.active = false;
    this.hooks?.onLevel?.(0);

    if (this.monitorTimer !== null) {
      window.clearInterval(this.monitorTimer);
      this.monitorTimer = null;
    }

    if (this.recognition) {
      try {
        this.recognition.onend = null;
        this.recognition.stop();
      } catch {
        /* ignore */
      }
      this.recognition = null;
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
      /* Autoplay restricted in headless test */
    }
  }
}
