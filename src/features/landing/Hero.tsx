import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDown } from 'lucide-react';
import { education, profile } from '../../data/portfolio';
import { DownloadCV } from '../resume/DownloadCV';
import { SplitHeading } from '../../components/SplitHeading';
import { attachTilt } from '../../lib/motion';
import { WorkspaceStage } from './WorkspaceStage';
import { PixelScene } from './PixelScene';

const delay = (ms: number): CSSProperties => ({ '--reveal-delay': `${ms}ms` } as CSSProperties);

/** Landing hero: workspace diorama, introduction copy and portrait caption. */
export function Hero() {
    const photoRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const photo = photoRef.current;
        if (!photo) return;
        const detachTilt = attachTilt(photo);
        const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
        const onClick = () => {
            if (finePointer.matches) return;
            photo.classList.toggle('is-touched');
        };
        photo.addEventListener('click', onClick);
        return () => {
            photo.removeEventListener('click', onClick);
            detachTilt();
        };
    }, []);

    return (
        <section className="hero container" id="home">
            <WorkspaceStage />
            <div className="hero-copy reveal">
                <span className="status-chip" style={delay(0)}><span /> Open to collaboration</span>
                <SplitHeading as="h1" text={profile.name} style={delay(40)} />
                <p className="hero-role" style={delay(100)}>{profile.role}.</p>
                <p className="hero-description" style={delay(140)}>{profile.summary}</p>
                <div className="button-row" style={delay(180)}>
                    <a className="primary-button" href="#projects">View projects <ArrowDown aria-hidden="true" /></a>
                    <DownloadCV />
                </div>
                <dl className="quick-facts" style={delay(220)}>
                    <div><dt>Location</dt><dd>{profile.location}</dd></div>
                    <div><dt>Education</dt><dd>{education[0].shortProgram ?? education[0].school}</dd></div>
                </dl>
            </div>
            <figure className="hero-photo reveal">
                <img
                    ref={photoRef}
                    src="/assets/profile.jpg"
                    width={720}
                    height={1277}
                    alt={profile.name}
                    fetchPriority="high"
                    data-tilt=""
                />
                <PixelScene />
            </figure>
        </section>
    );
}
