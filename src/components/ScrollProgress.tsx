import { useEffect, useRef } from 'react';

/** Fixed accent bar at the top of the page reflecting reading progress. */
export function ScrollProgress() {
    const progressRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = document.documentElement;
        let frame = 0;
        let distance = 0;

        const update = () => {
            frame = 0;
            const y = Math.max(0, window.scrollY);
            const progress = distance ? Math.min(1, y / distance) : 0;
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
        };
        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        const measure = () => {
            distance = Math.max(0, root.scrollHeight - window.innerHeight);
            requestUpdate();
        };

        const observer = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
        observer?.observe(document.body);
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', measure);
        window.addEventListener('pageshow', measure);
        measure();

        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('resize', measure);
            window.removeEventListener('pageshow', measure);
        };
    }, []);

    return <div ref={progressRef} className="reading-progress" aria-hidden="true" />;
}
