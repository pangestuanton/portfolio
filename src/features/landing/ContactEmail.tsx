import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { profile } from '../../data/portfolio';

export function ContactEmail() {
    const [feedback, setFeedback] = useState<'idle' | 'copied' | 'failed'>('idle');

    useEffect(() => {
        if (feedback === 'idle') return;
        const timer = window.setTimeout(() => setFeedback('idle'), feedback === 'copied' ? 2200 : 6000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    async function copyEmail() {
        try {
            await navigator.clipboard.writeText(profile.email);
            setFeedback('copied');
        } catch {
            setFeedback('failed');
        }
    }

    const copied = feedback === 'copied';
    const Icon = copied ? Check : Copy;
    return (
        <div className="contact-email">
            <a className="contact-link" href={`mailto:${profile.email}`}>
                {profile.email} <ArrowUpRight aria-hidden="true" />
            </a>
            <button className="secondary-button" type="button" onClick={copyEmail}>
                <Icon aria-hidden="true" />
                <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
            </button>
            {feedback === 'failed' && <p role="status">Copy unavailable. Select the address to copy it manually.</p>}
        </div>
    );
}
