/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
/** Exact 2-minute silence auto-stop threshold measured strictly from last detected speech. */
export const DEFAULT_SILENCE_TIMEOUT_MS = 120_000;
export const DEFAULT_VAD_CONFIG = {
    silenceTimeoutMs: DEFAULT_SILENCE_TIMEOUT_MS,
    utterancePauseMs: 1350,
    speechOnsetHoldMs: 120,
    minSpeechDurationMs: 360,
    speechRmsThreshold: 0.024
};
/**
 * Pure deterministic tracker ensuring the 2-minute timer ALWAYS counts only from the last spoken instant,
 * NEVER from total session recording uptime.
 */
export class SilenceCountdownTracker {
    cfg;
    lastSpeechAt;
    speechStartedAt = null;
    onsetCandidateAt = null;
    silenceSinceSpeechAt = null;
    speaking = false;
    utteranceDirty = false;
    timedOut = false;
    noiseFloor = 0.012;
    constructor(config = {}, nowMs = Date.now()) {
        this.cfg = { ...DEFAULT_VAD_CONFIG, ...config };
        this.lastSpeechAt = nowMs;
    }
    get config() {
        return this.cfg;
    }
    isSpeaking() {
        return this.speaking;
    }
    hasTimedOut() {
        return this.timedOut;
    }
    /** Notify tracker that Web SpeechRecognition emitted text even if Web Audio RMS is low or muted cleanly. */
    notifyExternalSpeech(nowMs = Date.now()) {
        this.lastSpeechAt = nowMs;
        this.silenceSinceSpeechAt = null;
        this.utteranceDirty = true;
        if (!this.speaking) {
            this.speaking = true;
            this.speechStartedAt = nowMs;
        }
    }
    resetSilenceTimer(nowMs = Date.now()) {
        this.lastSpeechAt = nowMs;
        this.silenceSinceSpeechAt = null;
        this.timedOut = false;
    }
    evaluateSample(rms, speechBandEnergy, nowMs = Date.now()) {
        let speechStarted = false;
        let speechEnded = false;
        let utteranceReady = false;
        const onsetThreshold = Math.max(this.cfg.speechRmsThreshold, this.noiseFloor * 2.1);
        const sustainThreshold = Math.max(this.cfg.speechRmsThreshold * 0.68, this.noiseFloor * 1.45);
        const activeThreshold = this.speaking ? sustainThreshold : onsetThreshold;
        // Require BOTH overall RMS and human speech-band presence when noisy floor rises
        const voiceLike = rms >= activeThreshold && (speechBandEnergy >= 0.08 || rms >= activeThreshold * 1.35);
        if (voiceLike) {
            if (!this.speaking) {
                if (this.onsetCandidateAt === null) {
                    this.onsetCandidateAt = nowMs;
                }
                if (nowMs - this.onsetCandidateAt >= this.cfg.speechOnsetHoldMs) {
                    this.speaking = true;
                    this.speechStartedAt = nowMs;
                    this.utteranceDirty = true;
                    speechStarted = true;
                }
            }
            if (this.speaking) {
                this.lastSpeechAt = nowMs;
                this.silenceSinceSpeechAt = null;
            }
        }
        else {
            this.onsetCandidateAt = null;
            // Gently adapt ambient noise floor while truly quiet
            this.noiseFloor = Math.min(0.06, Math.max(0.008, this.noiseFloor * 0.985 + rms * 0.015));
            if (this.speaking) {
                if (this.silenceSinceSpeechAt === null) {
                    this.silenceSinceSpeechAt = nowMs;
                }
                if (nowMs - this.silenceSinceSpeechAt >= this.cfg.utterancePauseMs) {
                    const spokenDuration = this.speechStartedAt ? nowMs - this.speechStartedAt : 0;
                    this.speaking = false;
                    this.speechStartedAt = null;
                    speechEnded = true;
                    if (this.utteranceDirty && spokenDuration >= this.cfg.minSpeechDurationMs) {
                        utteranceReady = true;
                    }
                    this.utteranceDirty = false;
                }
            }
        }
        const silenceElapsedMs = this.speaking ? 0 : Math.max(0, nowMs - this.lastSpeechAt);
        const silenceRemainingMs = Math.max(0, this.cfg.silenceTimeoutMs - silenceElapsedMs);
        const silenceTimedOut = !this.speaking && !this.timedOut && silenceElapsedMs >= this.cfg.silenceTimeoutMs;
        if (silenceTimedOut) {
            this.timedOut = true;
        }
        return {
            metrics: {
                rms,
                speechBandEnergy,
                isSpeechActive: this.speaking,
                silenceElapsedMs,
                silenceRemainingMs
            },
            speechStarted,
            speechEnded,
            utteranceReady,
            silenceTimedOut
        };
    }
}
export function formatSilenceCountdown(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
