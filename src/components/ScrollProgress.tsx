import { useEffect, useRef } from 'react';

/** Fixed accent bar at the top of the page reflecting reading progress. */
export function ScrollProgress() {
    const progressRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = document.documentElement;
        let frame = 0;

        const update = () => {
            frame = 0;
            const y = Math.max(0, window.scrollY);
            const distance = Math.max(0, root.scrollHeight - window.innerHeight);
            const progress = distance ? Math.min(1, y / distance) : 0;
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
        };
        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate, { passive: true });
        window.addEventListener('pageshow', requestUpdate);
        update();

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('resize', requestUpdate);
            window.removeEventListener('pageshow', requestUpdate);
        };
    }, []);

    return <div ref={progressRef} className="reading-progress" aria-hidden="true" />;
}
