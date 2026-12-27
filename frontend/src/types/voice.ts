/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */

export type VoicePhase = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking' | 'error';

export interface VoiceDialogueMessage {
  readonly role: 'user' | 'agent';
  readonly text: string;
  readonly meta?: string;
}

export interface VoiceTurnPayload {
  readonly status: string;
  readonly turn_kind?: string;
  readonly transcript?: string;
  readonly detected_language?: string;
  readonly stt_provider?: string;
  readonly reply_text: string;
  readonly reply_model?: string;
  readonly tts_model?: string | null;
  readonly tts_audios?: readonly string[];
  readonly batch_id?: string | null;
  readonly pending_clarification?: {
    readonly pending: boolean;
    readonly item_id?: string;
    readonly field_name?: string;
    readonly question_text?: string;
  };
  readonly should_listen_next?: boolean;
}

export interface VoiceSessionState {
  phase: VoicePhase;
  mode: string;
  handsFree: boolean;
  liveTranscript: string;
  lastError: string | null;
  messages: VoiceDialogueMessage[];
}

