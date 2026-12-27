/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
import { CELESTIAL_THEME } from '../theme/celestial-theme.js';
/**
 * Silky lerped cursor halo, ultra-subtle glass tilt, and smooth staggered reveals.
 */
export function initSoftMotion(rootEl) {
    if (typeof window === 'undefined') {
        return { refresh: () => undefined, destroy: () => undefined };
    }
    const reducedMotion = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tracked = new Map();
    let rafId = 0;
    let disposed = false;
    const attachSurfaceListeners = (scope) => {
        const cards = scope.querySelectorAll('.ds-glass-interactive');
        cards.forEach((el) => {
            if (tracked.has(el))
                return;
            const entry = {
                el,
                targetX: 50,
                targetY: 50,
                currentX: 50,
                currentY: 50,
                active: false
            };
            tracked.set(el, entry);
            if (reducedMotion)
                return;
            el.addEventListener('pointermove', (ev) => {
                const rect = el.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0)
                    return;
                entry.targetX = ((ev.clientX - rect.left) / rect.width) * 100;
                entry.targetY = ((ev.clientY - rect.top) / rect.height) * 100;
                entry.active = true;
            }, { passive: true });
            el.addEventListener('pointerleave', () => {
                entry.active = false;
                entry.targetX = 50;
                entry.targetY = 50;
                el.style.setProperty('--ds-tilt-x', '0deg');
                el.style.setProperty('--ds-tilt-y', '0deg');
            }, { passive: true });
        });
    };
    const applyStaggeredReveals = (scope) => {
        const items = scope.querySelectorAll('.ds-reveal');
        items.forEach((el, idx) => {
            const cappedIdx = Math.min(idx, 10);
            el.style.setProperty('--ds-stagger', `${cappedIdx * 48}ms`);
            if (reducedMotion) {
                el.classList.add('is-revealed');
            }
            else {
                window.requestAnimationFrame(() => {
                    el.classList.add('is-revealed');
                });
            }
        });
    };
    const tick = () => {
        if (disposed)
            return;
        const lerp = CELESTIAL_THEME.motion.spotlightLerp;
        const maxTilt = CELESTIAL_THEME.motion.tiltMaxDeg;
        tracked.forEach((entry) => {
            entry.currentX += (entry.targetX - entry.currentX) * lerp;
            entry.currentY += (entry.targetY - entry.currentY) * lerp;
            entry.el.style.setProperty('--mx', `${entry.currentX.toFixed(2)}%`);
            entry.el.style.setProperty('--my', `${entry.currentY.toFixed(2)}%`);
            if (entry.active) {
                const rx = ((50 - entry.currentY) / 50) * maxTilt;
                const ry = ((entry.currentX - 50) / 50) * maxTilt;
                entry.el.style.setProperty('--ds-tilt-x', `${rx.toFixed(3)}deg`);
                entry.el.style.setProperty('--ds-tilt-y', `${ry.toFixed(3)}deg`);
            }
        });
        if (!reducedMotion && tracked.size > 0) {
            rafId = window.requestAnimationFrame(tick);
        }
        else {
            rafId = 0;
        }
    };
    const refresh = (nextScope) => {
        const scope = nextScope || rootEl || document;
        // Prune detached nodes to avoid memory buildup across SPA route swaps
        tracked.forEach((_, node) => {
            if (!document.body.contains(node)) {
                tracked.delete(node);
            }
        });
        attachSurfaceListeners(scope);
        applyStaggeredReveals(scope);
        if (!reducedMotion && rafId === 0 && tracked.size > 0) {
            rafId = window.requestAnimationFrame(tick);
        }
    };
    refresh(rootEl);
    return {
        refresh,
        destroy: () => {
            disposed = true;
            tracked.clear();
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
            }
        }
    };
}
