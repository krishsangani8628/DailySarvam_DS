/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
export const FRONTEND_CONFIG = {
  API_BASE: (typeof window !== 'undefined' && window.__DS_API_BASE__) || '',
  THEMES: [
    { id: 'blended', label: 'Blended (Sarvam + Patola)' },
    { id: 'sarvam', label: 'Sarvam Modern' },
    { id: 'patola', label: 'Patola Heritage' }
  ],
  LANGUAGES: [
    { code: 'gu', label: 'ગુજરાતી', bcp: 'gu-IN' },
    { code: 'hi', label: 'हिंदी', bcp: 'hi-IN' },
    { code: 'mr', label: 'मराठी', bcp: 'mr-IN' },
    { code: 'bn', label: 'বাংলা', bcp: 'bn-IN' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ', bcp: 'pa-IN' },
    { code: 'or', label: 'ଓଡ଼ିଆ', bcp: 'od-IN' },
    { code: 'ta', label: 'தமிழ்', bcp: 'ta-IN' },
    { code: 'te', label: 'తెలుగు', bcp: 'te-IN' },
    { code: 'kn', label: 'ಕನ್ನಡ', bcp: 'kn-IN' },
    { code: 'ml', label: 'മലയാളം', bcp: 'ml-IN' },
    { code: 'en', label: 'English (India)', bcp: 'en-IN' }
  ]
};

