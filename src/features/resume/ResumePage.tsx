import { ArrowLeft, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
    achievements, education, organizations, profile, projects, resumePath, technicalSkills, type ExperienceEntry,
} from '../../data/portfolio';
import { useDocumentMeta } from '../../lib/meta';
import { themeToggleLabel, useTheme } from '../../lib/theme';
import { DownloadCV } from './DownloadCV';

const meta = {
    title: `Resume - ${profile.name}`,
    description: profile.summary,
    canonical: `${profile.website}/resume`,
    lang: 'en' as const,
};

function Roles({ heading, entries }: { heading: string; entries: ExperienceEntry[] }) {
    return (
        <section>
            <h2>{heading}</h2>
            {entries.map(entry => (
                <div className="resume-entry" key={entry.title}>
                    <h3>{entry.title} <span>{entry.date}</span></h3>
                    <p><em>{entry.role}</em></p>
                    <p>{entry.description}</p>
                </div>
            ))}
        </section>
    );
}

export function ResumePage() {
    useDocumentMeta(meta);
    const { isDark, toggleTheme } = useTheme();

    return (
        <main className="resume-page container">
            <header className="resume-toolbar">
                <Link to="/"><ArrowLeft aria-hidden="true" /> Portfolio</Link>
                <button type="button" className="icon-button" onClick={toggleTheme} aria-label={themeToggleLabel(isDark, 'en')}>
                    {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                </button>
                <a href={resumePath} target="_blank" rel="noopener noreferrer">Open PDF <ArrowUpRight aria-hidden="true" /></a>
                <DownloadCV primary />
            </header>
            <article className="resume-sheet">
                <header>
                    <h1>{profile.name}</h1>
                    <p className="resume-role">{profile.role}</p>
                    <address>
                        {profile.location}
                        <a href={`mailto:${profile.email}`}>{profile.email}</a>
                        {[profile.website, profile.github, profile.linkedin].map(url => (
                            <a key={url} href={url}>{url.replace(/^https:\/\/(www\.)?/, '')}</a>
                        ))}
                    </address>
                    <p>{profile.summary}</p>
                </header>
                <section>
                    <h2>Education</h2>
                    {education.map(item => (
                        <div className="resume-entry" key={item.school}>
                            <h3>{item.school} <span>{item.date}</span></h3>
                            <p>{item.program}</p>
                        </div>
                    ))}
                </section>
                <section>
                    <h2>Technical Skills</h2>
                    {technicalSkills.map(({ group, tools }) => (
                        <p key={group}><strong>{group}</strong> {tools.map(tool => tool.name).join(', ')}</p>
                    ))}
                </section>
                <section>
                    <h2>Projects</h2>
                    {projects.map(item => (
                        <div className="resume-entry" key={item.url}>
                            <h3><a href={item.url}>{item.title}</a> <span>{item.stack}</span></h3>
                            <p>{item.description}</p>
                        </div>
                    ))}
                </section>
                <Roles heading="Organizational Experience" entries={organizations} />
                <Roles heading="Achievements" entries={achievements} />
            </article>
        </main>
    );
}
