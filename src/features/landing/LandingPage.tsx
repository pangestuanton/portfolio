import { useMemo } from 'react';
import { ArrowUp } from 'lucide-react';
import { siteConfig } from '../../config/site';
import { useDocumentMeta } from '../../lib/meta';
import { ScrollProgress } from '../../components/ScrollProgress';
import { RevealManager } from '../../components/RevealManager';
import { BackToTop } from '../../components/BackToTop';
import { SiteHeader } from './SiteHeader';
import { Hero } from './Hero';
import { LandingSections } from './LandingSections';
import { MaintenanceView } from './MaintenanceView';

const landingMeta = {
    title: 'Pangestu Anton',
    description: 'Portfolio of Pangestu Anton Widodo, an Informatics Engineering student at ITERA who builds web applications and automation systems.',
    lang: 'en' as const,
    canonical: 'https://antonique.web.id/',
    og: {
        type: 'website',
        locale: 'id_ID',
        title: 'Pangestu Anton Widodo - Software Developer',
        description: 'An Informatics Engineering student building web applications and automation systems.',
        url: 'https://antonique.web.id/',
        image: 'https://antonique.web.id/assets/profile.jpg',
    },
};

export function LandingPage() {
    const meta = useMemo(() => landingMeta, []);
    useDocumentMeta(meta);

    if (siteConfig.maintenanceMode) return <MaintenanceView />;

    return (
        <>
            <ScrollProgress />
            <RevealManager pathname="/" />
            <div id="siteContent">
                <SiteHeader />
                <main>
                    <Hero />
                    <LandingSections />
                </main>
                <footer className="container">
                    <span>© 2026 Pangestu Anton Widodo</span>
                    <a href="#home">Back to top <ArrowUp aria-hidden="true" /></a>
                </footer>
                <BackToTop />
            </div>
            <div className="toast" id="toast" role="status" aria-live="polite" />
        </>
    );
}
