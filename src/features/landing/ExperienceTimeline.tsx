import { useState } from 'react';
import { SplitHeading } from '../../components/SplitHeading';
import { experienceEntries } from '../../data/portfolio';

const categories = ['All', 'Technology', 'Leadership', 'Organization', 'Achievement'] as const;
const timeline = experienceEntries.map((entry, index) => ({
    ...entry,
    number: String(index + 1).padStart(2, '0'),
}));

export function ExperienceTimeline() {
    const [filter, setFilter] = useState<typeof categories[number]>('All');
    const entries = timeline.filter(entry => filter === 'All' || entry.category === filter);

    return (
        <section className="section container" id="experience">
            <header className="section-header reveal">
                <p className="section-label">Experience</p>
                <SplitHeading as="h2" text="Campus, organizational and school experience." />
            </header>
            <div className="experience-filters" role="group" aria-label="Filter experience">
                {categories.map(category => (
                    <button
                        type="button"
                        key={category}
                        className="secondary-button"
                        aria-pressed={filter === category}
                        aria-controls="experienceList"
                        onClick={() => setFilter(category)}
                    >
                        {category === 'Technology' ? 'Tech' : category}
                    </button>
                ))}
            </div>
            <span className="experience-status" role="status">
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'} shown
            </span>
            <div id="experienceList">
                <div className="experience-list" key={filter}>
                    {!entries.length && <p>No matching experience. Choose another category.</p>}
                    {entries.map(entry => (
                        <article className="experience-item" key={entry.title}>
                            <div className="experience-index" aria-hidden="true">{entry.number}</div>
                            <div className="experience-content">
                                <div className="item-meta">
                                    <span className="mono">{entry.date}</span>
                                    <span>{entry.category}</span>
                                </div>
                                <h3>{entry.title}</h3>
                                <p className="role">{entry.role}</p>
                                <p>{entry.description}</p>
                                <ul className="tag-list">
                                    {entry.tags.map(tag => <li key={tag}>{tag}</li>)}
                                </ul>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
