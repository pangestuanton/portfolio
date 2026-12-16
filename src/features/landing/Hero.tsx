import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { ArrowDown } from 'lucide-react';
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
                <SplitHeading as="h1" text="Pangestu Anton Widodo" style={delay(70)} />
                <p className="hero-role" style={delay(140)}>Informatics student &amp; software developer.</p>
                <p className="hero-description" style={delay(210)}>I build practical web applications and automation systems. I currently study Informatics Engineering at ITERA while working on projects and campus initiatives.</p>
                <div className="button-row" style={delay(280)}>
                    <a className="primary-button" href="#projects">View projects <ArrowDown aria-hidden="true" /></a>
                </div>
                <dl className="quick-facts" style={delay(350)}>
                    <div><dt>Location</dt><dd>Lampung, Indonesia</dd></div>
                    <div><dt>Education</dt><dd>Informatics Engineering, ITERA</dd></div>
                </dl>
            </div>
            <figure className="hero-photo reveal">
                <img
                    ref={photoRef}
                    src="/assets/profile.jpg"
                    width={720}
                    height={1277}
                    alt="Pangestu Anton Widodo"
                    fetchPriority="high"
                    data-tilt=""
                />
                <PixelScene />
            </figure>
        </section>
    );
}
