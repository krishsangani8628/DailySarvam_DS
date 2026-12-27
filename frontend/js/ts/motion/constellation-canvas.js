/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
const GLYPHS = [
    'અ', 'આ', 'ક', 'ગ', 'જ', 'દ', 'પ', 'મ', 'વ', 'સ',
    'अ', 'न', 'ર', 'હ', '·', '•', '+', '✦', '◦'
];
/**
 * Renders a soft, ultra-low-glare drifting glyph and starfield horizon behind the hero.
 * Inspired by deep obsidian twilight horizons with Indic micro-accents.
 */
export function mountConstellationCanvas(canvas) {
    if (!canvas || typeof window === 'undefined') {
        return { destroy: () => undefined, resize: () => undefined };
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return { destroy: () => undefined, resize: () => undefined };
    }
    const reducedMotion = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let disposed = false;
    let particles = [];
    const createParticles = (w, h) => {
        const count = Math.min(135, Math.max(48, Math.floor((w * h) / 7200)));
        const next = [];
        for (let i = 0; i < count; i += 1) {
            const pick = Math.random();
            const tone = pick > 0.88 ? 'silk' : pick > 0.45 ? 'periwinkle' : 'indigo';
            next.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vy: 0.14 + Math.random() * 0.28,
                vx: (Math.random() - 0.5) * 0.08,
                glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '·',
                size: 10 + Math.random() * 3.5,
                baseAlpha: 0.08 + Math.random() * 0.28,
                phase: Math.random() * Math.PI * 2,
                phaseSpeed: 0.008 + Math.random() * 0.014,
                tone
            });
        }
        return next;
    };
    const resize = () => {
        const parent = canvas.parentElement;
        if (!parent)
            return;
        const rect = parent.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(300, Math.floor(rect.width));
        height = Math.max(220, Math.floor(rect.height));
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particles = createParticles(width, height);
    };
    const toneRgba = (tone, alpha) => {
        if (tone === 'silk')
            return `rgba(242, 201, 125, ${alpha.toFixed(3)})`;
        if (tone === 'periwinkle')
            return `rgba(165, 180, 252, ${alpha.toFixed(3)})`;
        return `rgba(108, 122, 245, ${alpha.toFixed(3)})`;
    };
    const drawFrame = (animate) => {
        ctx.clearRect(0, 0, width, height);
        // Horizon radial luminescence near the lower edge
        const horizonGrad = ctx.createRadialGradient(width * 0.5, height * 1.06, width * 0.05, width * 0.5, height * 0.96, Math.max(width * 0.65, height * 0.85));
        horizonGrad.addColorStop(0, 'rgba(124, 114, 255, 0.24)');
        horizonGrad.addColorStop(0.42, 'rgba(86, 77, 246, 0.11)');
        horizonGrad.addColorStop(1, 'rgba(4, 6, 20, 0)');
        ctx.fillStyle = horizonGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const p of particles) {
            if (animate) {
                p.y += p.vy;
                p.x += p.vx;
                p.phase += p.phaseSpeed;
                if (p.y > height + 16) {
                    p.y = -14;
                    p.x = Math.random() * width;
                }
                if (p.x < -12)
                    p.x = width + 12;
                if (p.x > width + 12)
                    p.x = -12;
            }
            // Soften glyphs behind the center headline band so text stays effortless to read
            const dxCenter = Math.abs(p.x - width * 0.5) / Math.max(width * 0.5, 1);
            const dyCenter = Math.abs(p.y - height * 0.44) / Math.max(height * 0.44, 1);
            const centerMask = Math.min(1, 0.35 + (dxCenter * dxCenter + dyCenter * dyCenter) * 0.58);
            const breath = 0.58 + 0.42 * Math.sin(p.phase);
            const alpha = p.baseAlpha * breath * centerMask;
            if (alpha < 0.025)
                continue;
            ctx.font = `500 ${p.size.toFixed(1)}px "Inter", "Noto Sans Gujarati", monospace`;
            ctx.fillStyle = toneRgba(p.tone, alpha);
            ctx.fillText(p.glyph, p.x, p.y);
        }
    };
    const loop = () => {
        if (disposed)
            return;
        if (!document.hidden) {
            drawFrame(true);
        }
        rafId = window.requestAnimationFrame(loop);
    };
    const onResize = () => resize();
    window.addEventListener('resize', onResize, { passive: true });
    resize();
    if (reducedMotion) {
        drawFrame(false);
    }
    else {
        rafId = window.requestAnimationFrame(loop);
    }
    return {
        resize,
        destroy: () => {
            disposed = true;
            window.removeEventListener('resize', onResize);
            if (rafId)
                window.cancelAnimationFrame(rafId);
        }
    };
}
