import { BottomNavigation } from './BottomNavigation';
import { SiteHeader } from './SiteHeader';
import { useActiveSection } from './useActiveSection';
import { useSmoothWheel } from './useSmoothWheel';

/** One scrollspy and one wheel enhancer for both the mobile bar and desktop header. */
export function LandingNavigation() {
    useSmoothWheel();
    const activeIndex = useActiveSection();

    return (
        <>
            <SiteHeader activeIndex={activeIndex} />
            <BottomNavigation activeIndex={activeIndex} />
        </>
    );
}
