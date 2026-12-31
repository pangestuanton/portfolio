import { ArrowRight } from 'lucide-react';
import { stackConfig, type StackTool } from './stack-config';

function ToolLogo({ path }: { path: string }) {
    return (
        <span className="stack-logo">
            <img src={path} alt="" width={24} height={24} loading="lazy" decoding="async" />
        </span>
    );
}

function ChipList({ tools }: { tools: StackTool[] }) {
    return (
        <ul className="tag-list stack-tags">
            {tools.map(tool => (
                <li key={tool.name}>
                    <ToolLogo path={tool.logo} />
                    <span>{tool.name}</span>
                </li>
            ))}
        </ul>
    );
}

/** Tech stack and AI development workflow panels. */
export function StackShowcase() {
    const { techStack, aiStack } = stackConfig;
    const flowLabel = aiStack.secondary.flow.map(stage => stage.name).join(' → ');

    return (
        <>
            <section className="stack-panel stack-tech" aria-labelledby="stackTechTitle">
                <header className="stack-panel-header">
                    <h3 id="stackTechTitle">{techStack.label}</h3>
                    <p className="stack-panel-note">{techStack.note}</p>
                </header>
                <div className="workflow-grid">
                    {techStack.groups.map(group => (
                        <article className="workflow-card" key={group.label}>
                            <h4 className="section-label">{group.label}</h4>
                            <ChipList tools={group.tools} />
                        </article>
                    ))}
                </div>
            </section>
            <section className="stack-panel stack-ai" aria-labelledby="stackAiTitle">
                <header className="stack-panel-header">
                    <h3 id="stackAiTitle">{aiStack.label}</h3>
                    <p className="stack-panel-note">{aiStack.note}</p>
                </header>
                <div className="workflow-grid">
                    <article className="workflow-card workflow-primary">
                        <h4 className="section-label">{aiStack.primary.label}</h4>
                        <div className="primary-tools">
                            {aiStack.primary.tools.map(tool => (
                                <div className="primary-tool" key={tool.name}>
                                    <ToolLogo path={tool.logo} />
                                    <div className="primary-tool-copy">
                                        <strong>{tool.name}</strong>
                                        <span>{tool.detail || ''}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>
                    <article className="workflow-card workflow-secondary">
                        <h4 className="section-label">{aiStack.secondary.label}</h4>
                        <ol className="workflow-flow" aria-label={flowLabel}>
                            {aiStack.secondary.flow.map((stage, index) => (
                                <FlowItem key={stage.name} stage={stage} showArrow={index > 0} />
                            ))}
                        </ol>
                    </article>
                    <article className="workflow-card workflow-supporting">
                        <h4 className="section-label">{aiStack.supporting.label}</h4>
                        <ChipList tools={aiStack.supporting.tools} />
                    </article>
                </div>
            </section>
        </>
    );
}

function FlowItem({ stage, showArrow }: { stage: { name: string; role: string; logo: string }; showArrow: boolean }) {
    return (
        <>
            {showArrow ? (
                <li className="workflow-arrow" aria-hidden="true">
                    <ArrowRight aria-hidden="true" />
                </li>
            ) : null}
            <li className="flow-node">
                <ToolLogo path={stage.logo} />
                <div className="flow-node-copy">
                    <strong>{stage.name}</strong>
                    <span>{stage.role}</span>
                </div>
            </li>
        </>
    );
}
