import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme, themeToggleLabel } from '../../lib/theme';
import { navItems } from './content';
import { useAutoHideHeader } from '../../components/RevealManager';

interface SectionOffset {
    id: string;
    top: number;
}

function isFocusVisibleIn(container: HTMLElement | null): boolean {
    const active = document.activeElement;
    if (!container || !active || !(active instanceof HTMLElement) || !container.contains(active)) return false;
    try {
        return active.matches(':focus-visible');
    } catch {
        return false;
    }
}

/**
 * Landing header: desktop navigation with scroll-spy, keyboard-aware mobile
 * menu (Escape/outside click/focus-out close, focus restore) and auto-hiding
 * header that reveals on upward scroll or header focus.
 */
export function SiteHeader() {
    const { isDark, toggleTheme } = useTheme();
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('');
    const headerRef = useRef<HTMLElement>(null);
    const menuRef = useRef<HTMLElement>(null);
    const menuToggleRef = useRef<HTMLButtonElement>(null);

    const isProtected = useCallback(
        () => menuOpen || isFocusVisibleIn(headerRef.current),
        [menuOpen],
    );
    useAutoHideHeader('/', headerRef, isProtected);

    const closeMenu = useCallback((restoreFocus = false) => {
        setMenuOpen(false);
        if (restoreFocus) menuToggleRef.current?.focus();
    }, []);

    // Scroll-spy: track which section the reading marker has entered.
    useEffect(() => {
        const sectionElements = navItems
            .map(item => document.getElementById(item.id))
            .filter((section): section is HTMLElement => section !== null);
        let sectionOffsets: SectionOffset[] = [];
        let measure = true;
        let frame = 0;
        let lastActive = '';

        const update = () => {
            frame = 0;
            const y = Math.max(0, window.scrollY);
            const viewport = window.innerHeight;
            const distance = Math.max(0, document.documentElement.scrollHeight - viewport);
            if (measure) {
                sectionOffsets = sectionElements.map(section => ({
                    id: section.id,
                    top: section.getBoundingClientRect().top + y,
                }));
                measure = false;
            }
            const marker = y + viewport * 0.35;
            let active = '';
            for (const section of sectionOffsets) {
                if (section.top <= marker) active = section.id;
            }
            if (distance > 0 && y >= distance - 4) active = sectionOffsets.at(-1)?.id || active;
            if (active !== lastActive) {
                lastActive = active;
                setActiveSection(active);
            }
        };
        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        const refreshLayout = () => {
            measure = true;
            requestUpdate();
        };

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', refreshLayout, { passive: true });
        window.addEventListener('pageshow', refreshLayout);
        const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(refreshLayout) : null;
        resizeObserver?.observe(document.body);
        document.addEventListener('load', refreshLayout, true);
        document.fonts?.ready.then(refreshLayout).catch(() => {});
        update();

        return () => {
            cancelAnimationFrame(frame);
            resizeObserver?.disconnect();
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('resize', refreshLayout);
            window.removeEventListener('pageshow', refreshLayout);
            document.removeEventListener('load', refreshLayout, true);
        };
    }, []);

    // Mobile menu open state: body lock, Escape/outside click/focus-out close.
    useEffect(() => {
        if (!menuOpen) return;
        const header = headerRef.current;
        const menu = menuRef.current;
        document.body.classList.add('menu-open');
        header?.classList.remove('nav-hidden');

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            closeMenu(true);
        };
        const onDocumentClick = (event: MouseEvent) => {
            const target = event.target;
            if (!(target instanceof Node) || !target.isConnected) return;
            if (menu?.contains(target) || header?.contains(target)) return;
            closeMenu();
        };
        const onFocusIn = (event: FocusEvent) => {
            const target = event.target;
            if (!(target instanceof Node) || !target.isConnected) return;
            if (menu?.contains(target) || header?.contains(target)) return;
            closeMenu();
        };
        const onResize = () => {
            if (window.innerWidth >= 720) closeMenu();
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('click', onDocumentClick);
        document.addEventListener('focusin', onFocusIn);
        window.addEventListener('resize', onResize, { passive: true });

        return () => {
            document.body.classList.remove('menu-open');
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('click', onDocumentClick);
            document.removeEventListener('focusin', onFocusIn);
            window.removeEventListener('resize', onResize);
        };
    }, [menuOpen, closeMenu]);

    const onMenuToggle = (event: ReactMouseEvent<HTMLButtonElement>) => {
        if (menuOpen) {
            closeMenu(true);
            return;
        }
        setMenuOpen(true);
        // Keyboard activation (detail === 0): move focus into the menu.
        if (event.detail === 0) {
            requestAnimationFrame(() => {
                menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
            });
        }
    };

    return (
        <>
            <header className="site-header" id="siteHeader" ref={headerRef}>
                <div className="nav-shell">
                    <a className="brand" href="#home">Pangestu Anton</a>
                    <nav className="desktop-nav" aria-label="Main navigation">
                        {navItems.map(item => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                aria-current={activeSection === item.id ? 'location' : undefined}
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="nav-actions">
                        <button
                            className="icon-button"
                            id="themeToggle"
                            type="button"
                            aria-label={themeToggleLabel(isDark, 'en')}
                            onClick={toggleTheme}
                        >
                            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                        </button>
                        <button
                            ref={menuToggleRef}
                            className="icon-button menu-toggle"
                            id="menuToggle"
                            type="button"
                            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                            aria-controls="mobileMenu"
                            aria-expanded={menuOpen}
                            onClick={onMenuToggle}
                        >
                            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </header>

            <nav
                ref={menuRef}
                className={`mobile-menu${menuOpen ? ' open' : ''}`}
                id="mobileMenu"
                aria-label="Mobile navigation"
                aria-hidden={!menuOpen}
                inert={!menuOpen}
            >
                {navItems.map(item => (
                    <a
                        key={item.id}
                        href={`#${item.id}`}
                        aria-current={activeSection === item.id ? 'location' : undefined}
                        onClick={() => closeMenu()}
                    >
                        {item.label} <ArrowRight aria-hidden="true" />
                    </a>
                ))}
            </nav>
        </>
    );
}
