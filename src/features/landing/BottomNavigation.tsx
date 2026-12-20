import { useEffect, useState } from 'react';
import { BriefcaseBusiness, FolderCode, GraduationCap, House, Layers, Mail, UserRound } from 'lucide-react';
import { navItems } from './content';
import { useSmoothWheel } from './useSmoothWheel';

const icons = {
    home: House,
    about: UserRound,
    education: GraduationCap,
    experience: BriefcaseBusiness,
    skills: Layers,
    projects: FolderCode,
    contact: Mail,
};

function useActiveSection() {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const sections = navItems.map(item => document.getElementById(item.id));
        let frame = 0;
        let offsets: number[] = [];
        let maxScroll = 0;
        let previous = -1;

        function update() {
            frame = 0;
            const { scrollY, innerHeight } = window;
            const marker = scrollY + Math.min(innerHeight * 0.35, 360);
            let index = 0;
            // A short final section may never reach the reading position.
            if (maxScroll > 0 && scrollY >= maxScroll - 1) {
                index = sections.length - 1;
            } else if (scrollY > 0) {
                for (let i = 1; i < offsets.length; i++) {
                    if (offsets[i] <= marker) index = i;
                }
            }
            if (index !== previous) {
                previous = index;
                setActiveIndex(index);
            }
        }

        function requestUpdate() {
            if (!frame) frame = requestAnimationFrame(update);
        }

        function measure() {
            const y = window.scrollY;
            offsets = sections.map(section => section ? section.getBoundingClientRect().top + y : Infinity);
            maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            requestUpdate();
        }

        const observer = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
        observer?.observe(document.body);
        for (const section of sections) {
            if (section) observer?.observe(section);
        }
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

    return activeIndex;
}

export function BottomNavigation() {
    useSmoothWheel();
    const activeIndex = useActiveSection();

    return (
        <nav className="bottom-nav" aria-label="Main navigation">
            {navItems.map(({ id, label }, index) => {
                const Icon = icons[id];
                return (
                    <a
                        key={id}
                        href={`#${id}`}
                        aria-label={label}
                        aria-current={index === activeIndex ? 'location' : undefined}
                    >
                        <Icon aria-hidden="true" />
                        <span>{label}</span>
                    </a>
                );
            })}
        </nav>
    );
}
