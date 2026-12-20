import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { profile } from '../../data/portfolio';
import { themeToggleLabel, useTheme } from '../../lib/theme';
import { navItems } from './content';

type SiteHeaderProps = {
    activeIndex: number;
};

export function SiteHeader({ activeIndex }: SiteHeaderProps) {
    const { isDark, toggleTheme } = useTheme();

    return (
        <header className="portfolio-header landing-header container">
            <a className="brand" href="#home">
                <img src="/assets/profile.jpg" alt="" width={34} height={34} />
                {profile.shortName}
            </a>
            <nav className="landing-nav" aria-label="Section navigation">
                {navItems.map(({ id, label }, index) => (
                    <a
                        key={id}
                        href={`#${id}`}
                        aria-current={index === activeIndex ? 'location' : undefined}
                    >
                        {label}
                    </a>
                ))}
            </nav>
            <div className="portfolio-actions">
                <Link className="resume-link" to="/resume">Resume</Link>
                <button
                    className="icon-button"
                    type="button"
                    aria-label={themeToggleLabel(isDark, 'en')}
                    onClick={toggleTheme}
                >
                    {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                </button>
            </div>
        </header>
    );
}
