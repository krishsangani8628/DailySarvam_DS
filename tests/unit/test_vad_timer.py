# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Deterministic Node-backed tests for compiled TypeScript Web Audio VAD and 2-minute silence timer."""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VAD_JS = (ROOT / "frontend" / "js" / "ts" / "voice" / "vad-engine.js").resolve().as_uri()


def test_vad_two_minute_silence_timer_resets_from_last_speech_not_total_time():
    script = f"""
import assert from 'node:assert/strict';
import {{
  DEFAULT_SILENCE_TIMEOUT_MS,
  SilenceCountdownTracker,
  formatSilenceCountdown
}} from '{VAD_JS}';

assert.equal(DEFAULT_SILENCE_TIMEOUT_MS, 120000);
assert.equal(formatSilenceCountdown(120000), '02:00');
assert.equal(formatSilenceCountdown(59000), '00:59');

const tracker = new SilenceCountdownTracker({{}}, 0);

// User speaks for first time (sustained >= 120ms speech onset hold)
tracker.evaluateSample(0.08, 0.25, 100);
const onset = tracker.evaluateSample(0.09, 0.28, 250);
assert.equal(onset.speechStarted, true);
assert.equal(onset.metrics.isSpeechActive, true);
assert.equal(onset.metrics.silenceRemainingMs, 120000);

// Speech pauses -> utterance ready after ~1350ms silence, total clock is ~2000ms
tracker.evaluateSample(0.004, 0.01, 600);
const ended = tracker.evaluateSample(0.004, 0.01, 2000);
assert.equal(ended.speechEnded, true);
assert.equal(ended.utteranceReady, true);
assert.equal(ended.silenceTimedOut, false);

// Simulate 115 seconds of quiet after last speech -> still NOT timed out
const almostExpired = tracker.evaluateSample(0.004, 0.01, 115000);
assert.equal(almostExpired.silenceTimedOut, false);
assert.equal(almostExpired.metrics.silenceRemainingMs, 5250);

// User speaks again at 116s (before 2 minutes finish) -> timer resets completely to 120s!
tracker.evaluateSample(0.11, 0.30, 116000);
const resumed = tracker.evaluateSample(0.12, 0.32, 116150);
assert.equal(resumed.speechStarted, true);
assert.equal(resumed.metrics.silenceRemainingMs, 120000);

// Even at 230,000ms total elapsed (~3m50s total uptime > 2m), silence since last speech is only ~114s -> stays open!
tracker.evaluateSample(0.004, 0.01, 118000);
const longTotalStillAlive = tracker.evaluateSample(0.004, 0.01, 230000);
assert.equal(longTotalStillAlive.silenceTimedOut, false);

// At 236,150ms total elapsed (exact 120,000ms quiet since last speech at 116,150ms) -> auto-stops cleanly!
const expired = tracker.evaluateSample(0.004, 0.01, 236150);
assert.equal(expired.silenceTimedOut, true);
assert.equal(expired.metrics.silenceRemainingMs, 0);
console.log('vad-2min-ok');
"""
    res = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    assert "vad-2min-ok" in res.stdout
