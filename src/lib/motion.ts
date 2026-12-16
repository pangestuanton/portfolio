import type { RefObject } from 'react';

export function prefersReducedMotion(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isFinePointer(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/** Plays the shared fade/slide entrance animation through the Web Animations API. */
export function animateIn(element: Element | null, delay = 0): void {
    if (!element || prefersReducedMotion() || typeof element.animate !== 'function') return;
    element.animate(
        [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 240, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' },
    );
}

/** Pointer-only 3D tilt complementing reveal and orbit animations. */
export function attachTilt(element: HTMLElement | null): () => void {
    if (!element) return () => {};
    let tiltFrame = 0;
    let x = 0;
    let y = 0;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

    const resetTilt = () => {
        cancelAnimationFrame(tiltFrame);
        tiltFrame = 0;
        delete element.dataset.tiltActive;
        element.style.removeProperty('--tilt-x');
        element.style.removeProperty('--tilt-y');
    };

    const onPointerMove = (event: PointerEvent) => {
        if (motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
        x = event.clientX;
        y = event.clientY;
        if (tiltFrame) return;
        tiltFrame = requestAnimationFrame(() => {
            tiltFrame = 0;
            const bounds = element.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;
            const px = Math.max(-0.5, Math.min(0.5, (x - bounds.left) / bounds.width - 0.5));
            const py = Math.max(-0.5, Math.min(0.5, (y - bounds.top) / bounds.height - 0.5));
            element.dataset.tiltActive = '';
            element.style.setProperty('--tilt-x', `${-py * 5}deg`);
            element.style.setProperty('--tilt-y', `${px * 5}deg`);
        });
    };

    element.addEventListener('pointermove', onPointerMove, { passive: true });
    element.addEventListener('pointerleave', resetTilt);
    element.addEventListener('pointercancel', resetTilt);
    motion.addEventListener?.('change', resetTilt);
    finePointer.addEventListener?.('change', resetTilt);

    return () => {
        cancelAnimationFrame(tiltFrame);
        element.removeEventListener('pointermove', onPointerMove);
        element.removeEventListener('pointerleave', resetTilt);
        element.removeEventListener('pointercancel', resetTilt);
        motion.removeEventListener?.('change', resetTilt);
        finePointer.removeEventListener?.('change', resetTilt);
    };
}

export type ElementRef = RefObject<HTMLElement | null>;
