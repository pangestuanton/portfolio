import { useEffect, useLayoutEffect, type Dispatch, type SetStateAction } from 'react';

/**
 * Observes .reveal elements on the active route and adds .is-visible once they
 * enter the viewport. Falls back to visible content without JS observers or
 * when the visitor prefers reduced motion.
 */
export function RevealManager({ pathname }: { pathname: string }) {
    useLayoutEffect(() => {
        const root = document.documentElement;
        const motion = matchMedia('(prefers-reduced-motion: reduce)');
        let observer: IntersectionObserver | null = null;

        const revealAll = () => {
            observer?.disconnect();
            observer = null;
            delete root.dataset.revealReady;
            document.querySelectorAll('.reveal').forEach(item => item.classList.add('is-visible'));
        };

        const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)'));
        if (motion.matches || !('IntersectionObserver' in window)) {
            revealAll();
        } else {
            root.dataset.revealReady = '';
            observer = new IntersectionObserver(
                entries => {
                    entries.forEach(entry => {
                        if (!entry.isIntersecting) return;
                        entry.target.classList.add('is-visible');
                        observer?.unobserve(entry.target);
                    });
                },
                { threshold: 0.12, rootMargin: '0px 0px -4% 0px' },
            );
            items.forEach(item => observer?.observe(item));
        }

        const onMotionChange = () => {
            if (motion.matches) revealAll();
        };
        motion.addEventListener?.('change', onMotionChange);

        return () => {
            observer?.disconnect();
            motion.removeEventListener?.('change', onMotionChange);
        };
    }, [pathname]);

    return null;
}

/** Shared auto-hide header behaviour for pages with the fixed site header. */
export function useAutoHideHeader(
    pathname: string,
    headerRef: React.RefObject<HTMLElement | null>,
    isProtected: () => boolean,
): void {
    useEffect(() => {
        const header = headerRef.current;
        if (!header) return;
        let previousY = window.scrollY;
        let frame = 0;

        const update = () => {
            frame = 0;
            const y = Math.max(0, window.scrollY);
            const protectedHeader = isProtected();
            if (Math.abs(y - previousY) >= 8 || y <= 100 || protectedHeader) {
                const shouldHide = !protectedHeader && y > previousY && y > 100;
                header.classList.toggle('nav-hidden', shouldHide);
                if (!shouldHide) header.classList.remove('nav-hidden');
                previousY = y;
            }
        };
        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        const onFocusIn = (event: FocusEvent) => {
            const target = event.target;
            if (target instanceof Node && header.contains(target)) header.classList.remove('nav-hidden');
        };
        document.addEventListener('focusin', onFocusIn);

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('pageshow', requestUpdate);
        update();

        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener('focusin', onFocusIn);
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('pageshow', requestUpdate);
        };
    }, [pathname, headerRef, isProtected]);
}

export type ActiveSectionSetter = Dispatch<SetStateAction<string>>;
