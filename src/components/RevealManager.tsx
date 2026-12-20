import { useEffect, useLayoutEffect } from 'react';

/**
 * Content is visible by default. Only animate once, on entry from below.
 * Skip the reading area and focused controls, including after a direct jump.
 */
export function RevealManager({ pathname }: { pathname: string }) {
    useLayoutEffect(() => {
        const motion = matchMedia('(prefers-reduced-motion: reduce)');
        if (motion.matches || !('IntersectionObserver' in window)) return;

        const items = document.querySelectorAll<HTMLElement>('.reveal');
        const observer = new IntersectionObserver(entries => {
            let order = 0;
            for (const { target, isIntersecting, boundingClientRect } of entries) {
                if (!isIntersecting || !(target instanceof HTMLElement)) continue;
                observer.unobserve(target);
                if (motion.matches || target.matches(':focus-within') || boundingClientRect.top < window.innerHeight * 0.5) continue;
                // Stagger only elements entering together, never by position in a long list.
                target.style.setProperty('--entry-delay', `${Math.min(order++, 3) * 45}ms`);
                target.classList.add('is-entering');
            }
        }, { rootMargin: '0px 0px 24px' });
        items.forEach(item => observer.observe(item));

        const onFocus = (event: FocusEvent) => {
            if (!(event.target instanceof Element)) return;
            const item = event.target.closest('.reveal');
            if (!item) return;
            observer.unobserve(item);
            item.classList.remove('is-entering');
        };
        const stop = () => {
            observer.disconnect();
            items.forEach(item => item.classList.remove('is-entering'));
        };
        document.addEventListener('focusin', onFocus);
        motion.addEventListener?.('change', stop, { once: true });

        return () => {
            stop();
            document.removeEventListener('focusin', onFocus);
            motion.removeEventListener?.('change', stop);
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
