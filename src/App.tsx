import { useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './lib/theme';
import { useDocumentMeta } from './lib/meta';
import { prefersReducedMotion } from './lib/motion';
import { LandingPage } from './features/landing/LandingPage';
import { ResumePage } from './features/resume/ResumePage';
import { LovePage } from './features/love/LovePage';
import { SchedulePage } from './features/schedule/SchedulePage';
import { GpaPage } from './features/gpa/GpaPage';

const notFoundMeta = {
    title: 'Page not found - Pangestu Anton',
    description: 'The requested page is not available on antonique.web.id.',
    lang: 'en' as const,
    robots: 'noindex, nofollow',
};

function NotFoundPage() {
    useDocumentMeta(notFoundMeta);
    return (
        <main className="container" style={{ paddingTop: 140, paddingBottom: 80 }}>
            <p className="section-label">404</p>
            <h1 style={{ fontSize: 'clamp(36px, 8vw, 64px)', letterSpacing: '-0.04em' }}>Page not found.</h1>
            <p style={{ color: 'var(--text-soft)' }}>The page you were looking for is not available.</p>
            <p><Link to="/">Back to portfolio</Link></p>
        </main>
    );
}

function RouteEffects() {
    const { pathname, hash } = useLocation();
    const previous = useRef<string | null>(null);

    useLayoutEffect(() => {
        const from = previous.current;
        previous.current = pathname;
        // Same-page anchors own their scrolling, focus and history.
        if (from === pathname) return;
        const target = hash && document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'instant' });
        else if (from !== null) window.scrollTo({ top: 0, behavior: 'instant' });

        if (from === null || prefersReducedMotion()) return;
        const page = document.getElementById('root');
        const fade = page?.animate?.([{ opacity: 0.72 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
        return () => fade?.cancel();
    }, [pathname, hash]);
    return null;
}

/** Route table shared by the app shell and route-level tests. */
export function AppRoutes() {
    return (
        <>
            <RouteEffects />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/love" element={<LovePage />} />
                <Route path="/schedule" element={<SchedulePage />} />
                <Route path="/gpa" element={<GpaPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </>
    );
}

export function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </ThemeProvider>
    );
}
