import { useMemo } from 'react';
import { ArrowUp } from 'lucide-react';
import { siteConfig } from '../../config/site';
import { profile } from '../../data/portfolio';
import { useDocumentMeta } from '../../lib/meta';
import { ScrollProgress } from '../../components/ScrollProgress';
import { RevealManager } from '../../components/RevealManager';
import { BottomNavigation } from './BottomNavigation';
import { SiteHeader } from './SiteHeader';
import { Hero } from './Hero';
import { LandingSections } from './LandingSections';
import { MaintenanceView } from './MaintenanceView';

const landingMeta = {
    title: profile.shortName,
    description: profile.summary,
    lang: 'en' as const,
    canonical: `${profile.website}/`,
    og: {
        type: 'website',
        locale: 'id_ID',
        title: `${profile.name} - ${profile.role}`,
        description: profile.summary,
        url: `${profile.website}/`,
        image: `${profile.website}/assets/profile.jpg`,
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
                <a className="portfolio-skip" href="#home">Skip to content</a>
                <SiteHeader />
                <BottomNavigation />
                <main>
                    <Hero />
                    <LandingSections />
                </main>
                <footer className="container">
                    <span>© 2026 {profile.name}</span>
                    <a href="#home">Back to top <ArrowUp aria-hidden="true" /></a>
                </footer>
            </div>
            <div className="toast" id="toast" role="status" aria-live="polite" />
        </>
    );
}
