import { BriefcaseBusiness, FolderCode, GraduationCap, House, Layers, Mail, UserRound } from 'lucide-react';
import { navItems } from './content';

const icons = {
    home: House,
    about: UserRound,
    education: GraduationCap,
    experience: BriefcaseBusiness,
    skills: Layers,
    projects: FolderCode,
    contact: Mail,
};

type BottomNavigationProps = {
    activeIndex: number;
};

export function BottomNavigation({ activeIndex }: BottomNavigationProps) {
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
