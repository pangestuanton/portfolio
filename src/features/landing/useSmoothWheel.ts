import { useEffect } from 'react';
import type Lenis from 'lenis';

/** Only enhance wheel input. Keep fragment history, focus, keys and touch native. */
export function useSmoothWheel() {
    useEffect(() => {
        if (!('ResizeObserver' in window)) return;
        const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
        let wheel: Lenis | undefined;
        let disposed = false;

        async function sync() {
            if (!enabled.matches) {
                wheel?.destroy();
                wheel = undefined;
                return;
            }

            const module = await import('lenis').catch(() => null);
            if (!module || disposed || !enabled.matches || wheel) return;
            wheel = new module.default({
                autoRaf: true,
                lerp: 0.18,
                virtualScroll: ({ event }) => !event.defaultPrevented && !event.altKey && !event.shiftKey,
            });
        }

        function interrupt() {
            if (wheel?.isScrolling === 'smooth') wheel.reset();
        }

        void sync();
        enabled.addEventListener('change', sync);
        window.addEventListener('keydown', interrupt);
        window.addEventListener('pointerdown', interrupt, { passive: true });
        window.addEventListener('pagehide', interrupt);

        return () => {
            disposed = true;
            enabled.removeEventListener('change', sync);
            window.removeEventListener('keydown', interrupt);
            window.removeEventListener('pointerdown', interrupt);
            window.removeEventListener('pagehide', interrupt);
            wheel?.destroy();
        };
    }, []);
}
