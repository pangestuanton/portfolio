import { ArrowUpRight } from 'lucide-react';
import { SplitHeading } from '../../components/SplitHeading';
import { education, experienceEntries, profile, projects } from '../../data/portfolio';
import { StackShowcase } from './StackShowcase';

/** About, education, experience, stack, projects and contact sections. */
export function LandingSections() {
    return (
        <>
            <section className="section container" id="about">
                <header className="section-header reveal">
                    <p className="section-label">About</p>
                    <SplitHeading as="h2" text="Learning through real work." />
                </header>
                <div className="about-layout reveal">
                    <p className="lead">I am interested in web development, backend systems, and API integration. I like breaking problems into smaller parts and building solutions people can use.</p>
                    <div className="about-copy">
                        <p>Beyond programming, organizational work has taught me how to manage tasks, communicate with a team, and take responsibility for the outcome.</p>
                        <p>I am still learning. This portfolio documents what I have built and the skills I am currently developing.</p>
                    </div>
                </div>
            </section>

            <section className="section container" id="education">
                <header className="section-header reveal">
                    <p className="section-label">Education</p>
                    <SplitHeading as="h2" text="Academic background." />
                </header>
                <article className="education-panel reveal">
                    <div className="education-entries">
                        {education.map(item => (
                            <div key={item.school} className={item.status ? 'education-current' : undefined}>
                                <div>
                                    <span className="mono">{item.date}</span>
                                    <h3>{item.school}</h3>
                                    <p>
                                        {item.program}
                                        {item.url && <> · <a href={item.url} target="_blank" rel="noopener noreferrer">{new URL(item.url).hostname}</a></>}
                                    </p>
                                </div>
                                {item.status && (
                                    <dl>
                                        <div><dt>Focus</dt><dd>{item.focus}</dd></div>
                                        <div><dt>Status</dt><dd>{item.status}</dd></div>
                                    </dl>
                                )}
                            </div>
                        ))}
                    </div>
                </article>
            </section>

            <section className="section container" id="experience">
                <header className="section-header reveal">
                    <p className="section-label">Experience</p>
                    <SplitHeading as="h2" text="Campus, organizational and school experience." />
                </header>
                <div className="experience-list">
                    {experienceEntries.map((entry, index) => (
                        <article className="experience-item reveal" key={entry.title}>
                            <div className="experience-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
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
            </section>

            <section className="section container" id="skills" aria-labelledby="stackTitle">
                <header className="section-header reveal">
                    <p className="section-label">Stack</p>
                    <SplitHeading as="h2" text="What I Build With" id="stackTitle" />
                </header>
                <div className="stack-layout reveal" id="stackLayout">
                    <StackShowcase />
                </div>
            </section>

            <section className="section container" id="projects">
                <header className="section-header reveal">
                    <p className="section-label">Projects</p>
                    <SplitHeading as="h2" text="See my work on GitHub." />
                </header>
                <article className="project-panel reveal">
                    <div className="project-copy">
                        {projects.map(project => (
                            <div className="project-row" key={project.url}>
                                <span className="mono">{project.stack}</span>
                                <h3><a href={project.url} target="_blank" rel="noopener noreferrer">
                                    {project.title} <ArrowUpRight aria-hidden="true" />
                                </a></h3>
                                <p>{project.description}</p>
                            </div>
                        ))}
                        <div className="button-row">
                            <a className="primary-button" href={profile.github} target="_blank" rel="noopener noreferrer">
                                View GitHub <ArrowUpRight aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </article>
            </section>

            <section className="contact-section" id="contact">
                <div className="container reveal">
                    <p className="section-label">Contact</p>
                    <SplitHeading as="h2" text="Want to discuss a project or opportunity?" />
                    <p>I am open to conversations about web development, project collaboration, and learning opportunities.</p>
                    <a className="contact-link" href={`mailto:${profile.email}`}>
                        {profile.email} <ArrowUpRight aria-hidden="true" />
                    </a>
                    <div className="social-row">
                        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                        <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                        <a href={profile.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
                    </div>
                </div>
            </section>
        </>
    );
}
