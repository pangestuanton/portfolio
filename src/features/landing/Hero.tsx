import type { CSSProperties } from 'react';
import { ArrowDown } from 'lucide-react';
import { profile } from '../../data/portfolio';
import { SplitHeading } from '../../components/SplitHeading';
import { WorkspaceStage } from './WorkspaceStage';

const delay = (ms: number): CSSProperties => ({ '--reveal-delay': `${ms}ms` } as CSSProperties);

export function Hero() {
    return (
        <section className="hero container" id="home">
            <div className="hero-copy reveal">
                <span className="status-chip" style={delay(0)}><span /> Open to collaboration</span>
                <SplitHeading as="h1" text={profile.name} style={delay(40)} />
                <p className="hero-role" style={delay(100)}>{profile.role}.</p>
                <p className="hero-description" style={delay(140)}>{profile.introduction}</p>
                <div className="button-row" style={delay(180)}>
                    <a className="primary-button" href="#projects">View projects <ArrowDown aria-hidden="true" /></a>
                    <a className="secondary-button" href="#contact">Contact</a>
                </div>
            </div>
            <WorkspaceStage />
        </section>
    );
}
