import { ArrowUpRight } from 'lucide-react';
import { SplitHeading } from '../../components/SplitHeading';
import { education, profile, projects } from '../../data/portfolio';
import { DownloadCV } from '../resume/DownloadCV';
import { Portrait } from './Portrait';
import { ExperienceTimeline } from './ExperienceTimeline';
import { ContactEmail } from './ContactEmail';
import { featuredProjects } from './content';
import { StackShowcase } from './StackShowcase';

/** About, education, experience, stack, projects and contact sections. */
export function LandingSections() {
    return (
        <>
            <section className="section container about-layout" id="about">
                <div className="about-intro">
                    <header className="section-header reveal">
                        <p className="section-label">About</p>
                        <SplitHeading as="h2" text="Learning through real work." />
                    </header>
                    <Portrait />
                </div>
                <div className="about-details">
                    <div className="about-bio reveal">
                        <p className="lead">I am interested in web development, backend systems, and API integration. I like breaking problems into smaller parts and building solutions people can use.</p>
                        <div className="about-copy">
                            <p>{profile.studies}</p>
                            <p>Beyond programming, organizational work has taught me how to manage tasks, communicate with a team, and take responsibility for the outcome.</p>
                            <p>I am still learning. This portfolio documents what I have built and the skills I am currently developing.</p>
                        </div>
                        <dl className="quick-facts">
                            <div><dt>Location</dt><dd>{profile.location}</dd></div>
                            <div><dt>Education</dt><dd>{education[0].shortProgram ?? education[0].school}</dd></div>
                        </dl>
                        <DownloadCV />
                    </div>

                    <section id="education">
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
                </div>
            </section>

            <ExperienceTimeline />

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
                    <SplitHeading as="h2" text="Explore my work." />
                </header>
                <div className="project-grid">
                    {featuredProjects.map(({ title, url, description, action, cover, icon: Icon }) => (
                        <article className="project-panel reveal" key={url}>
                            <div className="project-preview">
                                {cover ? <img src={cover} width={960} height={540} alt="" loading="lazy" /> : <Icon aria-hidden="true" />}
                            </div>
                            <div className="project-copy">
                                <h3>{title}</h3>
                                <p>{description}</p>
                                <a className="primary-button" href={url} target="_blank" rel="noopener noreferrer">
                                    {action} <ArrowUpRight aria-hidden="true" />
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
                <details className="project-repositories">
                    <summary>Selected GitHub repositories</summary>
                    <div>
                        {projects.map(project => (
                            <div className="project-row" key={project.url}>
                                <span className="mono">{project.stack}</span>
                                <h3><a href={project.url} target="_blank" rel="noopener noreferrer">
                                    {project.title} <ArrowUpRight aria-hidden="true" />
                                </a></h3>
                                <p>{project.description}</p>
                            </div>
                        ))}
                    </div>
                </details>
            </section>

            <section className="contact-section" id="contact">
                <div className="container reveal">
                    <p className="section-label">Contact</p>
                    <SplitHeading as="h2" text="Want to discuss a project or opportunity?" />
                    <p>I am open to conversations about web development, project collaboration, and learning opportunities.</p>
                    <ContactEmail />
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
