import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, Moon, Sun, X } from 'lucide-react';
import { useDocumentMeta } from '../../lib/meta';
import { applyThemeColor, themeToggleLabel, useTheme } from '../../lib/theme';
import { animateIn } from '../../lib/motion';
import { ScrollProgress } from '../../components/ScrollProgress';
import { computeStats, parseMoments, type Moment } from './moments';

const DRIVE_FOLDER_URL = 'https://drive.google.com/drive/folders/1ePLngeOGsV-Xbj445LhmuLf_L7J7qtck?usp=drive_link';

const INITIAL_STATS = {
    timeline: '2026',
    count: '1',
    location: 'SMA',
    counter: '01 / 01',
};

type LoadStatus = 'loading' | 'ready' | 'error';

const loveMeta = {
    title: 'Moments - Anton & Special One',
    description: 'A curated collection of shared memories and photographs.',
    lang: 'id' as const,
    robots: 'noindex, nofollow',
    themeDark: '#000000',
};

/**
 * Public moments gallery. Loads /love/moments.json with an 8-second timeout,
 * validates every record, shows Indonesian retry UI on failure and opens a
 * native modal dialog with backdrop/Escape closing and focus restoration.
 */
export function LovePage() {
    const meta = useMemo(() => loveMeta, []);
    useDocumentMeta(meta);

    const { isDark, toggleTheme } = useTheme();
    const [moments, setMoments] = useState<Moment[] | null>(null);
    const [status, setStatus] = useState<LoadStatus>('loading');
    const [loadToken, setLoadToken] = useState(0);
    const [activeMoment, setActiveMoment] = useState<Moment | null>(null);

    const dialogRef = useRef<HTMLDialogElement>(null);
    const dialogCloseRef = useRef<HTMLButtonElement>(null);
    const lastTriggerRef = useRef<HTMLElement | null>(null);
    const gridRef = useRef<HTMLElement>(null);

    // Add the page-specific body class used by the scoped iOS gallery styles.
    useEffect(() => {
        const dialog = dialogRef.current;
        document.body.classList.add('love-page');
        return () => {
            document.body.classList.remove('love-page', 'dialog-open');
            if (dialog?.open) {
                lastTriggerRef.current = null;
                dialog.close();
            }
        };
    }, []);

    // Keep dark theme-color meta in sync for light/dark toggles on this page.
    useEffect(() => {
        applyThemeColor(isDark ? 'dark' : 'light');
    }, [isDark]);

    // Load and validate the gallery data; retries bump loadToken.
    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        const load = async () => {
            try {
                const response = await fetch('/love/moments.json', { signal: controller.signal });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data: unknown = await response.json();
                const parsed = parseMoments(data);
                if (cancelled) return;
                setMoments(parsed);
                setStatus('ready');
            } catch (error) {
                if (cancelled) return;
                setMoments(null);
                setStatus('error');
                console.warn('Unable to load moments from moments.json.', error);
            } finally {
                clearTimeout(timeout);
            }
        };
        void load();

        return () => {
            cancelled = true;
            clearTimeout(timeout);
            controller.abort();
        };
    }, [loadToken]);

    // Cards enter with a short stagger once the gallery has rendered.
    useEffect(() => {
        if (status !== 'ready') return;
        const cards = gridRef.current?.querySelectorAll<HTMLElement>('.card') ?? [];
        cards.forEach((card, index) => animateIn(card, Math.min(index, 4) * 24));
    }, [status, moments]);

    const openModal = useCallback((item: Moment, trigger: HTMLElement) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        lastTriggerRef.current = trigger;
        setActiveMoment(item);
        if (!dialog.open) dialog.showModal();
        document.body.classList.add('dialog-open');
        animateIn(dialog);
        dialogCloseRef.current?.focus();
    }, []);

    const closeModal = useCallback(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        dialog.close();
        document.body.classList.remove('dialog-open');
    }, []);

    const onDialogClose = useCallback(() => {
        document.body.classList.remove('dialog-open');
        lastTriggerRef.current?.focus({ preventScroll: true });
    }, []);

    const onDialogClick = useCallback((event: ReactMouseEvent<HTMLDialogElement>) => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInDialog = (
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width
        );
        if (event.target === dialog && !isInDialog) closeModal();
    }, [closeModal]);

    const onRetry = () => {
        setMoments(null);
        setStatus('loading');
        setLoadToken(token => token + 1);
    };

    const stats = status === 'ready' && moments ? computeStats(moments) : INITIAL_STATS;
    const dialogMetaText = activeMoment
        ? `${activeMoment.location} · ${activeMoment.date || activeMoment.year}`
        : 'Preview';
    const dialogImageSrc = activeMoment ? activeMoment.image : '/assets/moments/graduate.jpg';
    const dialogImageAlt = activeMoment ? activeMoment.alt || activeMoment.title : '';
    const dialogTitleText = activeMoment ? activeMoment.title : 'Detail momen';
    const dialogDescription = activeMoment ? activeMoment.description : '';
    const dialogDriveHref = activeMoment?.driveUrl || DRIVE_FOLDER_URL;

    return (
        <>
            <ScrollProgress />
            <header className="nav-bar">
                <div className="container nav-content">
                    <Link to="/" className="back-button" aria-label="Back to Portfolio">
                        <ChevronLeft aria-hidden="true" />
                        <span>Portfolio</span>
                    </Link>
                    <span className="nav-title">Moments</span>
                    <div className="nav-actions">
                        <button
                            type="button"
                            className="theme-toggle-btn"
                            id="themeToggle"
                            aria-label={themeToggleLabel(isDark, 'id')}
                            onClick={toggleTheme}
                        >
                            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </header>

            <main className="container">
                <section className="hero">
                    <span className="eyebrow">Personal Archive</span>
                    <h1>Captured Moments.</h1>
                    <p className="description">A quiet collection of shared days, meaningful conversations, and places visited together.</p>
                    <div className="hero-actions">
                        <a
                            href={DRIVE_FOLDER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="drive-button"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                width="18"
                                height="18"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            </svg>
                            <span>Open Drive Album</span>
                            <ArrowUpRight className="drive-arrow" aria-hidden="true" />
                        </a>
                    </div>
                </section>

                <div className="stats-strip" role="group" aria-label="Archive summary">
                    <div className="stat-item">
                        <div className="stat-value" id="statTimeline">{stats.timeline}</div>
                        <div className="stat-label">Timeline</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value" id="statCount">{stats.count}</div>
                        <div className="stat-label">Photographs</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value" id="statLocation">{stats.location}</div>
                        <div className="stat-label">Locations</div>
                    </div>
                </div>

                <div className="section-meta">
                    <h2 className="section-title">Memories</h2>
                    <span className="section-counter" id="sectionCounter">{stats.counter}</span>
                </div>

                <section
                    ref={gridRef}
                    className={`gallery-grid${moments && moments.length === 1 ? ' single-item' : ''}`}
                    id="galleryGrid"
                    aria-label="Photo gallery"
                    aria-busy={status === 'loading'}
                >
                    {status === 'error' ? (
                        <>
                            Foto belum dapat dimuat.{' '}
                            <button type="button" className="drive-button" onClick={onRetry}>
                                Coba lagi
                            </button>
                        </>
                    ) : null}
                    {status === 'ready' && moments && moments.length === 0 ? 'Belum ada momen yang ditampilkan.' : null}
                    {status === 'ready' && moments
                        ? moments.map((item, index) => (
                            <MomentCard
                                key={item.id ?? `${item.title}-${index}`}
                                item={item}
                                onOpen={openModal}
                            />
                        ))
                        : null}
                </section>

                <section className="note-section" aria-label="Personal message">
                    <div className="note-card">
                        <span className="note-tag">A Personal Note</span>
                        <blockquote>
                            "To have someone who listens, understands, and walks alongside you makes every day feel steady and worthwhile."
                        </blockquote>
                        <p className="note-author">Pangestu Anton</p>
                    </div>
                </section>
            </main>

            <footer>
                <div className="container">
                    <p>© 2026 Pangestu Anton Widodo · Private Archive</p>
                </div>
            </footer>

            <dialog
                ref={dialogRef}
                id="photoDialog"
                className="photo-dialog"
                aria-labelledby="dialogTitle"
                onClick={onDialogClick}
                onClose={onDialogClose}
            >
                <div className="dialog-container">
                    <div className="dialog-header">
                        <span id="dialogMeta">{dialogMetaText}</span>
                        <button
                            ref={dialogCloseRef}
                            type="button"
                            className="dialog-close"
                            id="dialogClose"
                            aria-label="Close dialog"
                            onClick={closeModal}
                        >
                            <X aria-hidden="true" />
                        </button>
                    </div>
                    <div className="dialog-img-wrapper">
                        <img
                            id="dialogImage"
                            src={dialogImageSrc}
                            alt={dialogImageAlt}
                            width={DEFAULT_MOMENT_WIDTH}
                            height={DEFAULT_MOMENT_HEIGHT}
                            decoding="async"
                        />
                    </div>
                    <div className="dialog-footer">
                        <div className="dialog-info">
                            <h3 className="dialog-title" id="dialogTitle">{dialogTitleText}</h3>
                            <p className="dialog-desc" id="dialogDesc">{dialogDescription}</p>
                        </div>
                        <a
                            id="dialogDriveLink"
                            href={dialogDriveHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dialog-drive-btn"
                        >
                            <span>View in Drive</span>
                            <ArrowUpRight aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </dialog>
        </>
    );
}

interface MomentCardProps {
    item: Moment;
    onOpen: (item: Moment, trigger: HTMLElement) => void;
}

const DEFAULT_MOMENT_WIDTH = 894;
const DEFAULT_MOMENT_HEIGHT = 1600;

function MomentCard({ item, onOpen }: MomentCardProps) {
    const onImageError = (event: SyntheticEvent<HTMLImageElement>) => {
        const image = event.currentTarget;
        if (item.drivePreview && image.getAttribute('src') !== item.drivePreview) {
            image.src = item.drivePreview;
        }
    };

    return (
        <article className="card">
            <div className="card-media">
                <span className="card-badge">{item.year}</span>
                <img
                    src={item.image}
                    alt={item.alt || item.title}
                    width={DEFAULT_MOMENT_WIDTH}
                    height={DEFAULT_MOMENT_HEIGHT}
                    loading="lazy"
                    decoding="async"
                    onError={onImageError}
                />
            </div>
            <div className="card-body">
                <div className="card-meta">
                    <span className="card-location">{item.location}</span>
                    <span className="card-date">{item.date || item.year}</span>
                </div>
                <h3 className="card-title">{item.title}</h3>
                <p className="card-note">{item.description}</p>
            </div>
            <button
                type="button"
                className="card-trigger"
                aria-haspopup="dialog"
                aria-label={`View details for ${item.title}`}
                onClick={event => onOpen(item, event.currentTarget)}
            />
        </article>
    );
}
