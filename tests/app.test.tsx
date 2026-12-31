import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App';
import { ThemeProvider } from '../src/lib/theme';
import { technicalSkills } from '../src/data/portfolio';
import { MaintenanceView } from '../src/features/landing/MaintenanceView';
import type { Moment } from '../src/features/love/moments';

function renderAt(path: string) {
    return render(
        <ThemeProvider>
            <MemoryRouter initialEntries={[path]}>
                <AppRoutes />
            </MemoryRouter>
        </ThemeProvider>,
    );
}

function jsonResponse(data: unknown, ok = true, status = 200) {
    return {
        ok,
        status,
        json: async () => data,
    } as Response;
}

const galleryMoments: Moment[] = [
    {
        id: '1',
        title: 'Graduation Day',
        location: 'SMA',
        year: '2024',
        date: 'Juni 2024',
        description: 'A special milestone celebrated together.',
        image: '/assets/moments/graduate.jpg',
        alt: 'Graduation day celebration photo',
        driveUrl: 'https://drive.google.com/file/d/graduate/view',
        drivePreview: 'https://lh3.googleusercontent.com/d/graduate',
    },
    {
        id: '2',
        title: 'Campus Afternoon',
        location: 'ITERA',
        year: '2026',
        description: 'An afternoon between classes.',
        image: '/assets/moments/campus.jpg',
    },
];

describe('landing route', () => {
    it('renders the portfolio sections, stack, and experience entries', () => {
        renderAt('/');
        expect(screen.getByRole('heading', { level: 1, name: 'Pangestu Anton Widodo' })).toBeInTheDocument();
        expect(document.querySelector('a[href^="/gpa"], a[href^="https://antonique.web.id/gpa"]')).toBeNull();
        for (const id of ['home', 'about', 'education', 'experience', 'skills', 'projects', 'contact']) {
            expect(document.getElementById(id), id).toBeInTheDocument();
        }
        expect(document.querySelectorAll('.experience-item')).toHaveLength(5);
        expect(screen.getByText('PPLK ITERA 2026')).toBeInTheDocument();
        expect(screen.getByText('Codex CLI')).toBeInTheDocument();
        expect(screen.getByText('DeepSeek V4.1 Flash')).toBeInTheDocument();
        expect(screen.getByText('View GitHub')).toHaveAttribute('href', 'https://github.com/pangestuanton');
        expect(document.getElementById('workspaceFallback')).toBeInTheDocument();
        expect(document.getElementById('pixelScene')).toBeInTheDocument();
        expect(document.getElementById('toast')).toHaveAttribute('role', 'status');

        expect(document.title).toBe('Pangestu Anton');
        expect(document.documentElement.lang).toBe('en');
        expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
        expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://antonique.web.id/');
    });

    it('pairs the hero actions and dismisses the workspace hint on first input', async () => {
        const user = userEvent.setup();
        renderAt('/');
        const view = screen.getByRole('link', { name: 'View projects' });
        expect(view).toHaveAttribute('href', '#projects');
        expect(view.nextElementSibling).toHaveAttribute('href', '#contact');
        const scene = screen.getByRole('img', { name: /3D voxel/ });
        const stage = scene.closest('.workspace-stage');
        expect(stage).not.toHaveClass('is-explored');
        await user.pointer({ target: scene, keys: '[TouchA]' });
        expect(stage).toHaveClass('is-explored');
    });

    it('features exactly two external destinations and groups every existing technology once', () => {
        renderAt('/');
        const cards = document.querySelectorAll<HTMLElement>('.project-panel');
        expect(cards).toHaveLength(2);
        for (const [index, name, url] of [
            [0, 'Visit TikTok', 'https://www.tiktok.com/@404_logic_not'],
            [1, 'View GitHub', 'https://github.com/pangestuanton'],
        ] as const) {
            const link = within(cards[index]).getByRole('link', { name });
            expect(link).toHaveAttribute('href', url);
            expect(link).toHaveAttribute('target', '_blank');
            expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        }
        const tools = Array.from(document.querySelectorAll('.stack-tech li'), item => item.textContent);
        expect(tools.sort()).toEqual(technicalSkills.flatMap(group => group.tools.map(tool => tool.name)).sort());
    });

    it('filters experience with stable timeline numbers and restores the full list', async () => {
        const user = userEvent.setup();
        renderAt('/');
        for (const [name, numbers] of [
            ['Tech', ['01']], ['Leadership', ['02']], ['Organization', ['03', '05']],
            ['Achievement', ['04']], ['All', ['01', '02', '03', '04', '05']],
        ] as const) {
            const button = screen.getByRole('button', { name });
            await user.click(button);
            expect(button).toHaveAttribute('aria-pressed', 'true');
            expect(Array.from(document.querySelectorAll('.experience-index'), node => node.textContent)).toEqual(numbers);
        }
    });

    it('copies the same address as mailto and reports denied access', async () => {
        const user = userEvent.setup();
        renderAt('/');
        const address = 'pangestuanton44@gmail.com';
        expect(screen.getByRole('link', { name: address })).toHaveAttribute('href', `mailto:${address}`);
        const button = screen.getByRole('button', { name: 'Copy email' });
        await user.click(button);
        expect(await navigator.clipboard.readText()).toBe(address);
        expect(button).toHaveTextContent('Copied');
        vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('Denied'));
        await user.click(button);
        expect(await screen.findByText(/Copy unavailable/)).toBeInTheDocument();
        expect(button).toHaveTextContent('Copy email');
    });

    it('toggles light/dark theme, persists the choice, and updates the accessible label', async () => {
        const user = userEvent.setup();
        renderAt('/');
        expect(document.documentElement.dataset.theme).toBe('light');
        const toggle = screen.getByRole('button', { name: 'Use dark theme' });
        await user.click(toggle);
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(localStorage.getItem('portfolio-theme')).toBe('dark');
        expect(screen.getByRole('button', { name: 'Use light theme' })).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Use light theme' }));
        expect(document.documentElement.dataset.theme).toBe('light');
        expect(localStorage.getItem('portfolio-theme')).toBe('light');
    });

    it('links every portfolio section from the bottom bar in reading order', () => {
        renderAt('/');
        const nav = screen.getByRole('navigation', { name: 'Main navigation' });
        const links = within(nav).getAllByRole('link');
        const sections = document.querySelectorAll('main section[id]');
        expect(links).toHaveLength(sections.length);
        links.forEach((link, index) => {
            expect(link).toHaveAttribute('href', `#${sections[index].id}`);
            expect(link).toHaveAccessibleName();
            expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
        });
        expect(within(nav).getByRole('link', { current: 'location' })).toHaveAccessibleName('Home');
    });

    it('mirrors every section in the desktop header navigation', () => {
        renderAt('/');
        const nav = screen.getByRole('navigation', { name: 'Section navigation' });
        const links = within(nav).getAllByRole('link');
        const sections = document.querySelectorAll('main section[id]');
        expect(links).toHaveLength(sections.length);
        links.forEach((link, index) => {
            expect(link).toHaveAttribute('href', `#${sections[index].id}`);
            expect(link).toHaveAccessibleName();
        });
        expect(within(nav).getByRole('link', { current: 'location' })).toHaveAccessibleName('Home');
    });

    it('scrolls to a section when opening a direct portfolio link', () => {
        const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
        renderAt('/#education');
        expect(scroll.mock.contexts).toContain(document.getElementById('education'));
    });

    it('tracks scrolling in both directions, including a short Contact section at the bottom', async () => {
        vi.stubGlobal('innerHeight', 1000);
        vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(6550);
        renderAt('/');
        const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }));
        document.querySelectorAll('main section[id]').forEach((section, index) => {
            vi.spyOn(section, 'getBoundingClientRect').mockImplementation(
                () => new DOMRect(0, index * 1000 - window.scrollY, 800, 1000),
            );
        });
        window.dispatchEvent(new Event('resize'));

        async function scrollTo(y: number, label: string) {
            vi.stubGlobal('scrollY', y);
            window.dispatchEvent(new Event('scroll'));
            await waitFor(() => expect(nav.getByRole('link', { current: 'location' })).toHaveAccessibleName(label));
        }

        await scrollTo(750, 'About');
        await scrollTo(1800, 'Education');
        await scrollTo(2800, 'Experience');
        await scrollTo(3800, 'Stack');
        await scrollTo(4800, 'Projects');
        await scrollTo(5550, 'Contact');
        await scrollTo(5000, 'Projects');
        await scrollTo(0, 'Home');
    });

    it('runs the pixel-art animation and exposes the replay control', async () => {
        const user = userEvent.setup();
        renderAt('/');
        const scene = document.getElementById('pixelScene');
        const replay = screen.getByRole('button', { name: 'Replay pixel art animation' });
        expect(scene).toBeInTheDocument();
        await user.click(replay);
        expect(scene).toHaveClass('is-playing');
    });
});

describe('love gallery route', () => {
    it('loads moments, renders stats/cards, updates metadata, and opens an accessible dialog', async () => {
        const fetchMock = vi.fn().mockResolvedValue(jsonResponse(galleryMoments));
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        renderAt('/love');

        const grid = document.getElementById('galleryGrid');
        expect(grid).toHaveAttribute('aria-busy', 'true');
        await waitFor(() => expect(grid?.querySelectorAll('.card')).toHaveLength(2));
        expect(fetchMock).toHaveBeenCalledWith('/love/moments.json', expect.objectContaining({ signal: expect.any(AbortSignal) }));
        expect(grid).toHaveAttribute('aria-busy', 'false');

        expect(document.body).toHaveClass('love-page');
        expect(document.title).toBe('Moments - Anton & Special One');
        expect(document.documentElement.lang).toBe('id');
        expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        expect(document.getElementById('statTimeline')).toHaveTextContent('2024 - 2026');
        expect(document.getElementById('statCount')).toHaveTextContent('2');
        expect(document.getElementById('statLocation')).toHaveTextContent('2 Spots');
        expect(document.getElementById('sectionCounter')).toHaveTextContent('01 / 02');
        expect(screen.getByRole('link', { name: 'Back to Portfolio' })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Open Drive Album' })).toHaveAttribute(
            'href',
            'https://drive.google.com/drive/folders/1ePLngeOGsV-Xbj445LhmuLf_L7J7qtck?usp=drive_link',
        );

        const card = screen.getByRole('button', { name: 'View details for Graduation Day' });
        await user.click(card);
        const dialog = document.getElementById('photoDialog') as HTMLDialogElement;
        expect(dialog).toHaveAttribute('open');
        expect(document.body).toHaveClass('dialog-open');
        expect(within(dialog).getByRole('heading', { name: 'Graduation Day' })).toBeInTheDocument();
        expect(within(dialog).getByText('A special milestone celebrated together.')).toBeInTheDocument();
        expect(document.getElementById('dialogMeta')).toHaveTextContent('SMA · Juni 2024');
        expect(document.getElementById('dialogImage')).toHaveAttribute('src', '/assets/moments/graduate.jpg');
        expect(document.getElementById('dialogImage')).toHaveAttribute('alt', 'Graduation day celebration photo');
        expect(document.getElementById('dialogDriveLink')).toHaveAttribute('href', 'https://drive.google.com/file/d/graduate/view');
        expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();

        await user.click(screen.getByRole('button', { name: 'Close dialog' }));
        await waitFor(() => expect(dialog).not.toHaveAttribute('open'));
        expect(document.body).not.toHaveClass('dialog-open');
        await waitFor(() => expect(card).toHaveFocus());
    });

    it('opens a card with the keyboard and falls back to the Drive preview when an image errors', async () => {
        const fetchMock = vi.fn().mockResolvedValue(jsonResponse([galleryMoments[0]]));
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        renderAt('/love');
        await waitFor(() => expect(document.querySelectorAll('.card')).toHaveLength(1));
        expect(document.getElementById('galleryGrid')).toHaveClass('single-item');

        const card = screen.getByRole('button', { name: 'View details for Graduation Day' });
        card.focus();
        await user.keyboard('{Enter}');
        expect(document.getElementById('photoDialog')).toHaveAttribute('open');
        expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();

        const image = document.querySelector<HTMLImageElement>('.card img');
        expect(image?.getAttribute('src')).toBe('/assets/moments/graduate.jpg');
        image?.dispatchEvent(new Event('error'));
        await waitFor(() => expect(image?.getAttribute('src')).toBe('https://lh3.googleusercontent.com/d/graduate'));
    });

    it('shows the Indonesian retry state when loading fails and recovers on retry', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const fetchMock = vi.fn()
            .mockRejectedValueOnce(new Error('network down'))
            .mockResolvedValueOnce(jsonResponse(galleryMoments));
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        renderAt('/love');

        await waitFor(() => expect(screen.getByText(/Foto belum dapat dimuat\./)).toBeInTheDocument());
        const retry = screen.getByRole('button', { name: 'Coba lagi' });
        expect(warn).toHaveBeenCalled();
        await user.click(retry);
        await waitFor(() => expect(document.querySelectorAll('.card')).toHaveLength(2));
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(document.getElementById('galleryGrid')).toHaveAttribute('aria-busy', 'false');
    });

    it('toggles theme with Indonesian labels and keeps the dark theme-color token', async () => {
        const fetchMock = vi.fn().mockResolvedValue(jsonResponse([galleryMoments[0]]));
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        renderAt('/love');
        const toggle = screen.getByRole('button', { name: 'Gunakan tema gelap' });
        await user.click(toggle);
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(document.body.dataset.themeDark).toBe('#000000');
        expect(screen.getByRole('button', { name: 'Gunakan tema terang' })).toBeInTheDocument();
        await waitFor(() => expect(document.head.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#000000'));
    });

    it('navigates back to the portfolio, cleans page classes and restores metadata', async () => {
        const fetchMock = vi.fn().mockResolvedValue(jsonResponse([galleryMoments[0]]));
        vi.stubGlobal('fetch', fetchMock);
        const user = userEvent.setup();
        renderAt('/love');
        await waitFor(() => expect(document.querySelectorAll('.card')).toHaveLength(1));
        expect(document.body).toHaveClass('love-page');

        await user.click(screen.getByRole('link', { name: 'Back to Portfolio' }));
        expect(screen.getByRole('heading', { level: 1, name: 'Pangestu Anton Widodo' })).toBeInTheDocument();
        expect(document.body).not.toHaveClass('love-page');
        expect(document.body.dataset.themeDark).toBeUndefined();
        expect(document.title).toBe('Pangestu Anton');
        expect(document.documentElement.lang).toBe('en');
        expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    });
});

describe('schedule route', () => {
    it('renders the Genap coming-soon page, orbit, lazy study canvas and Indonesian metadata', () => {
        renderAt('/schedule');
        expect(document.body).toHaveClass('schedule-page');
        expect(document.title).toBe('Jadwal Perkuliahan - Pangestu Anton');
        expect(document.documentElement.lang).toBe('id');
        expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://antonique.web.id/schedule');
        expect(document.head.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#f5f5f7');
        expect(document.head.querySelector('meta[property="og:title"]')).toHaveAttribute('content', 'Jadwal Perkuliahan - Pangestu Anton');

        expect(screen.getByRole('link', { name: 'Lewati ke jadwal' })).toHaveAttribute('href', '#scheduleMain');
        expect(screen.getByRole('heading', { name: /Dua kampus,\s*satu cerita\./ })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Semester Genap segera hadir' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Pangestu Anton' })).toBeInTheDocument();
        expect(screen.getByText('ITERA · Teknik Informatika')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Aura Leviona' })).toBeInTheDocument();
        expect(screen.getByText('UNILA · PPKn')).toBeInTheDocument();
        expect(document.getElementById('genapComingSoon')).toBeInTheDocument();

        const orbit = document.querySelector('.schedule-orbit');
        expect(orbit).toHaveAttribute('data-tilt');
        expect(orbit?.querySelectorAll('.orbit-person')).toHaveLength(2);
        expect(within(orbit as HTMLElement).getByText('Anton')).toBeInTheDocument();
        expect(within(orbit as HTMLElement).getByText('Viona')).toBeInTheDocument();

        const canvas = document.getElementById('studyCanvas');
        expect(canvas).toHaveAttribute('role', 'img');
        expect(canvas).toHaveAttribute('aria-label', expect.stringContaining('Ilustrasi voxel ruang belajar'));
        expect(document.getElementById('studyFallback')).toHaveAttribute('hidden');
        expect(screen.getByText(/Seret untuk memutar/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Kembali ke atas' })).toHaveAttribute('href', '#top');
        expect(screen.getByRole('link', { name: 'Portofolio' })).toHaveAttribute('href', '/');
    });

    it('toggles the schedule theme and updates the Indonesian label and theme-color', async () => {
        const user = userEvent.setup();
        renderAt('/schedule');
        const toggle = screen.getByRole('button', { name: 'Gunakan tema gelap' });
        await user.click(toggle);
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(screen.getByRole('button', { name: 'Gunakan tema terang' })).toBeInTheDocument();
        expect(document.head.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#101012');
    });

    it('returns to the portfolio from the brand link and removes the page class', async () => {
        const user = userEvent.setup();
        renderAt('/schedule');
        await user.click(screen.getByRole('link', { name: 'Pangestu Anton' }));
        expect(screen.getByRole('heading', { level: 1, name: 'Pangestu Anton Widodo' })).toBeInTheDocument();
        expect(document.body).not.toHaveClass('schedule-page');
        expect(document.documentElement.lang).toBe('en');
        expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    });
});

describe('fallback and maintenance states', () => {
    it('renders a noindex not-found page for unknown routes', () => {
        renderAt('/does-not-exist');
        expect(screen.getByRole('heading', { name: 'Page not found.' })).toBeInTheDocument();
        expect(document.title).toBe('Page not found - Pangestu Anton');
        expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
        expect(screen.getByRole('link', { name: 'Back to portfolio' })).toHaveAttribute('href', '/');
    });

    it('renders the maintenance view, locks scrolling and restores overflow on unmount', () => {
        const { unmount } = render(<MaintenanceView />);
        expect(screen.getByRole('heading', { name: 'This portfolio is being updated.' })).toBeInTheDocument();
        expect(screen.getByText('60%')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Send an email/ })).toHaveAttribute('href', 'mailto:pangestuanton44@gmail.com');
        expect(document.body.style.overflow).toBe('hidden');
        unmount();
        expect(document.body.style.overflow).toBe('');
    });
});
