/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
/**
 * Single locked signature theme for DailySarvam:
 * Celestial Obsidian Indigo fused with subtle soft silk luminance.
 */
export const CELESTIAL_THEME = {
    id: 'celestial',
    label: 'DailySarvam Celestial',
    themeColorMeta: '#050716',
    palette: {
        voidBg: '#040614',
        obsidianSurface: '#080C22',
        glassPanel: 'rgba(13, 18, 46, 0.72)',
        glassElevated: 'rgba(18, 25, 62, 0.82)',
        glassBorder: 'rgba(148, 163, 255, 0.14)',
        glassBorderActive: 'rgba(165, 180, 252, 0.34)',
        primary: '#564DF6',
        primaryBright: '#7C72FF',
        periwinkle: '#A5B4FC',
        silkGold: '#F2C97D',
        peacockGlow: '#2DD4BF',
        inkPrimary: '#F4F6FF',
        inkSecondary: '#C7D2FE',
        inkMuted: '#94A0CE',
        verified: '#34D399',
        waiting: '#FBBF24',
        executing: '#38BDF8',
        blocked: '#FB7185'
    },
    motion: {
        orbPulseMs: 4600,
        auroraDriftMs: 14000,
        revealDurationMs: 560,
        spotlightLerp: 0.085,
        canvasDensity: 1,
        tiltMaxDeg: 1.35
    }
};
export const QUICK_INTAKE_PROMPTS = [
    {
        id: 'multi-gu',
        label: 'Home + TV + School (ગુજરાતી)',
        text: 'ઘરમાં પાણીની પાઇપ લીક છે, TVની picture blur થાય છે under ₹4,000, અને કાલે સવારે school meeting છે.'
    },
    {
        id: 'office-hi',
        label: 'Office AC + Internet (हिंदी)',
        text: 'ऑफिस का AC ठंडा नहीं कर रहा, Wi-Fi बार-बार बंद हो रहा है, ISP complaint draft बनाओ.'
    },
    {
        id: 'health-en',
        label: 'Medical + Pharmacy + Bill',
        text: 'Organise father lipid profile blood report questions for doctor tomorrow and remind me about electricity bill payment at Home.'
    }
];
/** Enforce the single canonical theme across the document root and theme-color meta tag. */
export function applyCelestialTheme(doc = document) {
    const root = doc.documentElement;
    root.setAttribute('data-theme', CELESTIAL_THEME.id);
    const metaTheme = doc.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
        metaTheme.setAttribute('content', CELESTIAL_THEME.themeColorMeta);
    }
    const p = CELESTIAL_THEME.palette;
    root.style.setProperty('--ds-void', p.voidBg);
    root.style.setProperty('--ds-obsidian', p.obsidianSurface);
    root.style.setProperty('--ds-glass', p.glassPanel);
    root.style.setProperty('--ds-glass-elevated', p.glassElevated);
    root.style.setProperty('--ds-border', p.glassBorder);
    root.style.setProperty('--ds-border-active', p.glassBorderActive);
    root.style.setProperty('--ds-primary', p.primary);
    root.style.setProperty('--ds-primary-bright', p.primaryBright);
    root.style.setProperty('--ds-periwinkle', p.periwinkle);
    root.style.setProperty('--ds-saffron', p.silkGold);
    root.style.setProperty('--ds-peacock', p.peacockGlow);
    root.style.setProperty('--ds-ink', p.inkPrimary);
    root.style.setProperty('--ds-ink-soft', p.inkSecondary);
    root.style.setProperty('--ds-muted', p.inkMuted);
    return CELESTIAL_THEME;
}
