import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/portfolio';

/** Full-screen maintenance notice that locks page scrolling. */
export function MaintenanceView() {
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    return (
        <div className="maintenance" id="maintenance">
            <section className="maintenance-card" aria-labelledby="maintenanceTitle">
                <span className="status-chip"><span /> Under development</span>
                <p className="maintenance-progress">60%</p>
                <h1 id="maintenanceTitle">This portfolio is being updated.</h1>
                <p>I am currently updating the content and interface. In the meantime, feel free to reach me by email.</p>
                <div className="progress-track" aria-hidden="true"><span /></div>
                <a className="primary-button" href={`mailto:${profile.email}`}>
                    Send an email <ArrowUpRight aria-hidden="true" />
                </a>
            </section>
        </div>
    );
}
