/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
const LANG_BCP_MAP = {
    gu: 'gu-IN',
    hi: 'hi-IN',
    mr: 'mr-IN',
    bn: 'bn-IN',
    pa: 'pa-IN',
    or: 'od-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    kn: 'kn-IN',
    ml: 'ml-IN',
    en: 'en-IN'
};
export function resolveSpeechBcp(langCode) {
    const short = (langCode || 'gu').split('-')[0].toLowerCase();
    return LANG_BCP_MAP[short] || 'gu-IN';
}
export function formatOrbButtonLabel(phase) {
    switch (phase) {
        case 'connecting':
            return 'Init';
        case 'listening':
            return 'Send';
        case 'processing':
            return '...';
        case 'speaking':
            return 'Talk';
        default:
            return 'Mic';
    }
}
export function formatVoiceHeadline(phase) {
    switch (phase) {
        case 'listening':
            return 'Listening... Speak naturally (click Send or pause to submit)';
        case 'processing':
            return 'DailySarvam is organising your voice input...';
        case 'speaking':
            return 'Voice Agent is speaking...';
        case 'connecting':
            return 'Preparing zero-setup Sarvam Voice Companion...';
        case 'error':
            return 'Microphone or network issue — click Mic to try again';
        default:
            return 'Speak once. No login, no typing — voice-to-voice automation.';
    }
}
export async function playTtsOrSpeechFallback(audios, replyText, langCode) {
    if (typeof window === 'undefined')
        return;
    if (Array.isArray(audios) && audios.length > 0) {
        for (const b64 of audios) {
            if (!b64)
                continue;
            await new Promise((resolve) => {
                try {
                    const audio = new Audio(`data:audio/wav;base64,${b64}`);
                    audio.onended = () => resolve();
                    audio.onerror = () => resolve();
                    const p = audio.play();
                    if (p && typeof p.catch === 'function') {
                        p.catch(() => resolve());
                    }
                }
                catch {
                    resolve();
                }
            });
        }
        return;
    }
    if (!replyText || !('speechSynthesis' in window) || navigator.webdriver)
        return;
    await new Promise((resolve) => {
        try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(replyText);
            utter.lang = resolveSpeechBcp(langCode);
            utter.rate = 0.98;
            let done = false;
            const finish = () => {
                if (!done) {
                    done = true;
                    resolve();
                }
            };
            utter.onend = finish;
            utter.onerror = finish;
            window.speechSynthesis.speak(utter);
            window.setTimeout(finish, 9000);
        }
        catch {
            resolve();
        }
    });
}
