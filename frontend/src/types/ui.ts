/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */

export type ThemeId = 'celestial';

export type MicPermissionState =
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'insecure_context'
  | 'unsupported'
  | 'no_device'
  | 'busy';

export interface MicSupportReport {
  readonly isSecureContext: boolean;
  readonly hasMediaDevices: boolean;
  readonly hasMediaRecorder: boolean;
  readonly hasSpeechRecognition: boolean;
  readonly permission: MicPermissionState;
}

export interface RecordedAudioCapture {
  readonly blob: Blob | null;
  readonly mimeType: string;
  readonly filename: string;
  readonly transcript: string;
  readonly durationMs: number;
}

export interface CelestialPalette {
  readonly voidBg: string;
  readonly obsidianSurface: string;
  readonly glassPanel: string;
  readonly glassElevated: string;
  readonly glassBorder: string;
  readonly glassBorderActive: string;
  readonly primary: string;
  readonly primaryBright: string;
  readonly periwinkle: string;
  readonly silkGold: string;
  readonly peacockGlow: string;
  readonly inkPrimary: string;
  readonly inkSecondary: string;
  readonly inkMuted: string;
  readonly verified: string;
  readonly waiting: string;
  readonly executing: string;
  readonly blocked: string;
}

export interface MotionProfile {
  readonly orbPulseMs: number;
  readonly auroraDriftMs: number;
  readonly revealDurationMs: number;
  readonly spotlightLerp: number;
  readonly canvasDensity: number;
  readonly tiltMaxDeg: number;
}

export interface CelestialThemeConfig {
  readonly id: ThemeId;
  readonly label: string;
  readonly themeColorMeta: string;
  readonly palette: CelestialPalette;
  readonly motion: MotionProfile;
}

export interface ConstellationHandle {
  destroy(): void;
  resize(): void;
}

export interface SoftMotionHandle {
  refresh(root?: HTMLElement | null): void;
  destroy(): void;
}

export interface NavItemDescriptor {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly featuredInHeader?: boolean;
}

export interface QuickPromptChip {
  readonly id: string;
  readonly label: string;
  readonly text: string;
}
