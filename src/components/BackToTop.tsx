import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { scrollToTop } from '../lib/motion';

/** Floating button that appears after the visitor scrolls past the hero. */
export function BackToTop() {
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const button = buttonRef.current;
        if (!button) return;
        let frame = 0;

        const update = () => {
            frame = 0;
            button.classList.toggle('visible', window.scrollY > 320);
        };
        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('pageshow', requestUpdate);
        update();

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('pageshow', requestUpdate);
        };
    }, []);

    return (
        <button
            ref={buttonRef}
            className="back-to-top"
            type="button"
            aria-label="Back to top"
            onClick={scrollToTop}
        >
            <ArrowUp aria-hidden="true" />
        </button>
    );
}
