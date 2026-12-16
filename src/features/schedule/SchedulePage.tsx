import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowLeft, ArrowUp, GraduationCap, Heart, Moon, Sparkles, Sun } from 'lucide-react';
import { useDocumentMeta } from '../../lib/meta';
import { themeToggleLabel, useTheme } from '../../lib/theme';
import { attachTilt } from '../../lib/motion';
import { ScrollProgress } from '../../components/ScrollProgress';
import { RevealManager } from '../../components/RevealManager';
import { useAutoHideHeader } from '../../components/RevealManager';
import { mountStudy } from '../../scenes/study/mount';

const scheduleMeta = {
    title: 'Jadwal Perkuliahan - Pangestu Anton',
    description: 'Jadwal perkuliahan mingguan Teknik Informatika ITERA dan PPKn UNILA. Lihat waktu, ruangan, dan detail sesi dalam WIB.',
    lang: 'id' as const,
    robots: 'noindex, nofollow',
    canonical: 'https://antonique.web.id/schedule',
    og: {
        type: 'website',
        locale: 'id_ID',
        title: 'Jadwal Perkuliahan - Pangestu Anton',
        description: 'Jadwal Teknik Informatika ITERA dan PPKn UNILA dalam satu halaman.',
        url: 'https://antonique.web.id/schedule',
    },
};

function isFocusVisibleIn(header: HTMLElement | null): boolean {
    const active = document.activeElement;
    if (!header || !(active instanceof HTMLElement) || !header.contains(active)) return false;
    try {
        return active.matches(':focus-visible');
    } catch {
        return false;
    }
}

/** Lazy-mounted voxel study room shared by the two students. */
function StudyStage() {
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fallbackRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        if (!stage || !canvas) return;
        return mountStudy({
            stage,
            canvas,
            fallback: fallbackRef.current,
        });
    }, []);

    return (
        <div className="study-stage reveal" id="studyStage" ref={stageRef}>
            <div className="study-frame">
                <canvas
                    ref={canvasRef}
                    className="study-canvas"
                    id="studyCanvas"
                    role="img"
                    aria-label="Ilustrasi voxel ruang belajar: Pangestu Anton dan Aura Leviona duduk berdampingan di meja kayu bersama, masing-masing dengan laptop, buku, dan secangkir minuman."
                />
                <noscript><div className="study-fallback">Ilustrasi belajar bersama membutuhkan JavaScript.</div></noscript>
                <div className="study-fallback" id="studyFallback" ref={fallbackRef} hidden />
            </div>
            <p className="study-hint">
                Seret untuk memutar · <span>Pangestu Anton</span> di kiri, <span>Aura Leviona</span> di kanan · Alt + gulir untuk zoom
            </p>
        </div>
    );
}

/** Semester Genap coming-soon page with the shared study date scene. */
export function SchedulePage() {
    const meta = useMemo(() => scheduleMeta, []);
    useDocumentMeta(meta);

    const { isDark, toggleTheme } = useTheme();
    const headerRef = useRef<HTMLElement>(null);
    const orbitRef = useRef<HTMLDivElement>(null);

    // Body class scopes the page layout and warm study palette tokens.
    useEffect(() => {
        document.body.classList.add('schedule-page');
        return () => {
            document.body.classList.remove('schedule-page');
        };
    }, []);

    useEffect(() => attachTilt(orbitRef.current), []);

    const isProtected = useCallback(() => isFocusVisibleIn(headerRef.current), []);
    useAutoHideHeader('/schedule', headerRef, isProtected);

    return (
        <>
            <ScrollProgress />
            <RevealManager pathname="/schedule" />
            <div id="top">
                <a className="schedule-skip" href="#scheduleMain">Lewati ke jadwal</a>
                <header className="site-header" id="siteHeader" ref={headerRef}>
                    <div className="nav-shell">
                        <Link className="brand" to="/">Pangestu Anton</Link>
                        <div className="nav-actions">
                            <Link className="schedule-home" to="/">
                                <ArrowLeft aria-hidden="true" /> <span>Portofolio</span>
                            </Link>
                            <button
                                className="icon-button"
                                id="themeToggle"
                                type="button"
                                aria-label={themeToggleLabel(isDark, 'id')}
                                onClick={toggleTheme}
                            >
                                {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                            </button>
                        </div>
                    </div>
                </header>

                <main className="container" id="scheduleMain">
                    <header className="archive-header schedule-heading schedule-personal-heading">
                        <div>
                            <p className="section-label">Pangestu Anton &amp; Aura Leviona</p>
                            <h1>Dua kampus,<br /><span>satu cerita.</span></h1>
                            <p>Di antara kuliah dan cita-cita, selalu ada jeda untuk saling bercerita.</p>
                            <a className="inline-link" href="#genapComingSoon">
                                Semester Genap segera hadir <ArrowDownRight aria-hidden="true" />
                            </a>
                        </div>
                        <div className="schedule-orbit" aria-hidden="true" data-tilt ref={orbitRef}>
                            <div className="orbit-ring" />
                            <div className="orbit-person orbit-anton">
                                <div className="orbit-photo">
                                    <img
                                        src="/assets/schedule/anton-aura.webp"
                                        alt=""
                                        width={1026}
                                        height={1368}
                                        decoding="async"
                                    />
                                </div>
                                <small>Anton</small>
                            </div>
                            <div className="orbit-connection"><Sparkles aria-hidden="true" /></div>
                            <div className="orbit-person orbit-aura">
                                <div className="orbit-photo">
                                    <img
                                        src="/assets/schedule/anton-aura.webp"
                                        alt=""
                                        width={1026}
                                        height={1368}
                                        decoding="async"
                                    />
                                </div>
                                <small>Viona</small>
                            </div>
                            <p>Langkah yang berbeda untuk tujuan yang sama.</p>
                        </div>
                        <StudyStage />
                    </header>

                    <section className="genap-soon" id="genapComingSoon" aria-labelledby="genapTitle">
                        <p className="section-label">Ruang untuk berdua</p>
                        <h2 id="genapTitle">Semester Genap <span>segera hadir</span></h2>
                        <p className="genap-copy">
                            Semester Gasal sudah selesai, terima kasih sudah menemani setiap jeda di antaranya. Jadwal Semester Genap untuk Pangestu Anton (ITERA) dan Aura Leviona (UNILA) sedang disiapkan. Kami akan kembali dengan waktu bersama yang baru.
                        </p>
                        <div className="genap-cards">
                            <article className="genap-card">
                                <GraduationCap aria-hidden="true" />
                                <h3>Pangestu Anton</h3>
                                <p>ITERA · Teknik Informatika</p>
                            </article>
                            <article className="genap-card">
                                <Heart aria-hidden="true" />
                                <h3>Aura Leviona</h3>
                                <p>UNILA · PPKn</p>
                            </article>
                        </div>
                        <p className="genap-note">Sampai bertemu di semester berikutnya, tetap di ruang belajar kecil ini.</p>
                    </section>
                </main>

                <footer className="container">
                    <span>© 2026 Pangestu Anton Widodo</span>
                    <a href="#top">Kembali ke atas <ArrowUp aria-hidden="true" /></a>
                </footer>
            </div>
        </>
    );
}
