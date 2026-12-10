document.addEventListener('DOMContentLoaded', () => {
    const host = /** @type {Window & {PORTFOLIO_CONFIG?: {maintenanceMode?: boolean}, lucide?: {createIcons: () => void}}} */ (window);
    const root = document.documentElement;
    const indonesian = root.lang === 'id';
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const systemTheme = matchMedia('(prefers-color-scheme: dark)');
    const themeToggle = document.getElementById('themeToggle');
    const themeColor = document.querySelector('meta[name="theme-color"]');

    const refreshIcons = () => {
        if (!host.lucide || !document.querySelector('i[data-lucide]')) return;
        host.lucide.createIcons();
        // Rendered SVGs need no further replacement when new icons are added.
        document.querySelectorAll('svg[data-lucide]').forEach(icon => icon.removeAttribute('data-lucide'));
    };
    const savedTheme = () => {
        try {
            const saved = localStorage.getItem('portfolio-theme');
            return saved === 'light' || saved === 'dark' ? saved : null;
        } catch { return null; }
    };
    let preferredTheme = savedTheme();
    const applyTheme = () => {
        const dark = preferredTheme ? preferredTheme === 'dark' : systemTheme.matches;
        root.dataset.theme = dark ? 'dark' : 'light';
        if (themeToggle) {
            themeToggle.innerHTML = `<i data-lucide="${dark ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
            themeToggle.setAttribute('aria-label', indonesian
                ? (dark ? 'Gunakan tema terang' : 'Gunakan tema gelap')
                : (dark ? 'Use light theme' : 'Use dark theme'));
        }
        if (themeColor instanceof HTMLMetaElement) themeColor.content = dark ? (document.body.dataset.themeDark || '#101012') : '#f5f5f7';
        refreshIcons();
    };
    applyTheme();
    themeToggle?.addEventListener('click', () => {
        preferredTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('portfolio-theme', preferredTheme); } catch { /* Theme remains usable without storage. */ }
        applyTheme();
    });
    systemTheme.addEventListener?.('change', () => {
        if (!preferredTheme) applyTheme();
    });
    window.addEventListener('storage', event => {
        if (event.key !== 'portfolio-theme' && event.key !== null) return;
        preferredTheme = savedTheme();
        applyTheme();
    });

    const maintenance = document.getElementById('maintenance');
    if (host.PORTFOLIO_CONFIG?.maintenanceMode && maintenance) {
        maintenance.hidden = false;
        const siteContent = document.getElementById('siteContent');
        if (siteContent) siteContent.hidden = true;
        document.body.style.overflow = 'hidden';
        return;
    }

    const siteHeader = document.getElementById('siteHeader');
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const menuOpen = () => Boolean(mobileMenu?.classList.contains('open'));
    const closeMenu = (restoreFocus = false) => {
        if (!menuToggle || !mobileMenu || !menuOpen()) return;
        mobileMenu.classList.remove('open');
        mobileMenu.inert = true;
        mobileMenu.setAttribute('aria-hidden', 'true');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', indonesian ? 'Buka menu' : 'Open menu');
        menuToggle.innerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
        document.body.classList.remove('menu-open');
        if (restoreFocus) menuToggle.focus();
        refreshIcons();
    };
    menuToggle?.addEventListener('click', event => {
        if (!mobileMenu) return;
        if (menuOpen()) return closeMenu(true);
        mobileMenu.classList.add('open');
        mobileMenu.inert = false;
        mobileMenu.setAttribute('aria-hidden', 'false');
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', indonesian ? 'Tutup menu' : 'Close menu');
        menuToggle.innerHTML = '<i data-lucide="x" aria-hidden="true"></i>';
        document.body.classList.add('menu-open');
        siteHeader?.classList.remove('nav-hidden');
        if (event.detail === 0) mobileMenu.querySelector('a')?.focus();
        refreshIcons();
    });
    mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menuOpen()) {
            event.preventDefault();
            closeMenu(true);
        }
    });
    document.addEventListener('click', event => {
        if (!(event.target instanceof Node) || !event.target.isConnected) return;
        if (menuOpen() && !mobileMenu?.contains(event.target) && !siteHeader?.contains(event.target)) closeMenu();
    });
    document.addEventListener('focusin', event => {
        if (!(event.target instanceof Node) || !event.target.isConnected) return;
        if (siteHeader?.contains(event.target)) siteHeader.classList.remove('nav-hidden');
        if (menuOpen() && !mobileMenu?.contains(event.target) && !siteHeader?.contains(event.target)) closeMenu();
    });

    const progress = document.createElement('div');
    progress.className = 'reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.append(progress);
    const backToTop = document.querySelector('.back-to-top');
    const navLinks = [...document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-menu a[href^="#"]')];
    const sections = [...new Set(navLinks.map(link => document.getElementById(link.getAttribute('href')?.slice(1) || '')).filter(section => section !== null))];
    /** @type {{id: string, top: number}[]} */
    let sectionOffsets = [];
    let activeSection = '';
    let previousY = window.scrollY;
    let frame = 0;
    let measure = true;

    // One passive scroll listener and one scheduled frame for all scroll effects.
    const updateScroll = () => {
        frame = 0;
        const y = Math.max(0, window.scrollY);
        const viewport = window.innerHeight;
        const distance = Math.max(0, root.scrollHeight - viewport);
        if (measure) {
            sectionOffsets = sections.map(section => ({ id: section.id, top: section.getBoundingClientRect().top + y }));
            measure = false;
        }
        const marker = y + viewport * .35;
        let active = '';
        for (const section of sectionOffsets) if (section.top <= marker) active = section.id;
        if (distance > 0 && y >= distance - 4) active = sectionOffsets.at(-1)?.id || active;
        const protectedHeader = menuOpen() || document.body.classList.contains('dialog-open') || Boolean(siteHeader?.querySelector(':focus-visible'));
        if (Math.abs(y - previousY) >= 8 || y <= 100 || protectedHeader) {
            siteHeader?.classList.toggle('nav-hidden', !protectedHeader && y > previousY && y > 100);
            previousY = y;
        }
        progress.style.transform = `scaleX(${distance ? Math.min(1, y / distance) : 0})`;
        backToTop?.classList.toggle('visible', y > 320);
        if (active !== activeSection) {
            activeSection = active;
            navLinks.forEach(link => {
                if (link.getAttribute('href') === `#${active}`) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }
    };
    const requestScrollUpdate = () => {
        if (!frame) frame = requestAnimationFrame(updateScroll);
    };
    const refreshLayout = () => {
        measure = true;
        requestScrollUpdate();
    };
    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 720) closeMenu();
        refreshLayout();
    }, { passive: true });
    window.addEventListener('pageshow', refreshLayout);
    if ('ResizeObserver' in window) new ResizeObserver(refreshLayout).observe(document.body);
    document.addEventListener('load', refreshLayout, true);
    document.fonts?.ready.then(refreshLayout);
    backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: motion.matches ? 'auto' : 'smooth' }));
    updateScroll();

    // Split selected headings into word spans so they can rise with a gentle
    // stagger when revealed. The accessible name stays intact (aria-label on
    // the heading, aria-hidden spans), and the split never runs under
    // reduced motion or without a reveal observer.
    const splitWords = (element) => {
        if (!(element instanceof HTMLElement) || element.dataset.textSplit) return;
        const text = element.textContent?.trim();
        if (!text || element.querySelector('a, button, img, svg')) return;
        element.dataset.textSplit = '';
        element.setAttribute('aria-label', text);
        element.textContent = '';
        text.split(/\s+/).forEach((word, index, words) => {
            const span = document.createElement('span');
            span.className = 'text-word';
            span.setAttribute('aria-hidden', 'true');
            span.style.setProperty('--word-delay', `${index * 45}ms`);
            span.textContent = word;
            element.append(span);
            if (index < words.length - 1) element.append(document.createTextNode(' '));
        });
    };
    const textRevealTargets = '.hero h1, .section h2, .contact-section h2, .archive-header h1';
    if (!motion.matches && 'IntersectionObserver' in window) {
        document.querySelectorAll(textRevealTargets).forEach(splitWords);
        // Hero copy enters as a quick sequence once the reveal fires.
        document.querySelectorAll('.hero-copy > *').forEach((child, index) => {
            if (child instanceof HTMLElement) child.style.setProperty('--reveal-delay', `${index * 70}ms`);
        });
    }

    /** @type {Set<Animation>} */
    const animations = new Set();
    /** @param {HTMLElement} element @param {number} [delay] */
    const animateIn = (element, delay = 0) => {
        if (motion.matches || typeof element.animate !== 'function') return;
        const animation = element.animate([
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 240, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' });
        animations.add(animation);
        const cleanup = () => animations.delete(animation);
        animation.addEventListener('finish', cleanup, { once: true });
        animation.addEventListener('cancel', cleanup, { once: true });
    };
    /** @type {IntersectionObserver | null} */
    let revealObserver = null;
    if (!motion.matches && 'IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver?.unobserve(entry.target);
            });
        }, { threshold: .12, rootMargin: '0px 0px -4% 0px' });
        root.dataset.revealReady = '';
    }
    /** @param {ParentNode} scope @param {boolean} [enter] */
    const enhance = (scope, enter = false) => {
        if (!motion.matches) scope.querySelectorAll(textRevealTargets).forEach(splitWords);
        scope.querySelectorAll('.reveal:not(.is-visible)').forEach(item => {
            if (revealObserver && !motion.matches) revealObserver.observe(item);
            else item.classList.add('is-visible');
        });
        // Stagger sibling reveals (experience entries, skill cards) and the
        // cards inside a reveal container so groups arrive as a soft cascade.
        scope.querySelectorAll('.skill-grid article').forEach((card, index) => {
            if (card instanceof HTMLElement) {
                card.classList.add('reveal');
                card.style.setProperty('--reveal-delay', `${index * 70}ms`);
                if (revealObserver && !motion.matches) revealObserver.observe(card);
                else card.classList.add('is-visible');
            }
        });
        scope.querySelectorAll('.experience-list .reveal, .skill-grid.reveal').forEach(group => {
            const items = [...group.parentElement?.children || []].filter(child =>
                child instanceof HTMLElement && child.classList.contains('reveal'));
            items.forEach((sibling, index) => sibling.style.setProperty('--reveal-delay', `${index * 70}ms`));
        });
        if (enter) scope.querySelectorAll('.session-card, .card').forEach((card, index) => {
            if (card instanceof HTMLElement) animateIn(card, Math.min(index, 4) * 24);
        });
        refreshIcons();
        refreshLayout();
    };
    document.addEventListener('portfolio:render', event => {
        if (event instanceof CustomEvent && event.detail?.root instanceof HTMLElement) enhance(event.detail.root, true);
    });
    motion.addEventListener?.('change', () => {
        if (!motion.matches) return;
        animations.forEach(animation => animation.cancel());
        revealObserver?.disconnect();
        revealObserver = null;
        delete root.dataset.revealReady;
        document.querySelectorAll('.reveal').forEach(item => item.classList.add('is-visible'));
    });

    // Pointer-only tilt complements the existing reveal and orbit animations.
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    document.querySelectorAll('[data-tilt]').forEach(element => {
        if (!(element instanceof HTMLElement)) return;
        let tiltFrame = 0;
        let x = 0;
        let y = 0;
        const resetTilt = () => {
            cancelAnimationFrame(tiltFrame);
            tiltFrame = 0;
            delete element.dataset.tiltActive;
            element.style.removeProperty('--tilt-x');
            element.style.removeProperty('--tilt-y');
        };
        element.addEventListener('pointermove', event => {
            if (motion.matches || !finePointer.matches || event.pointerType === 'touch') return;
            x = event.clientX;
            y = event.clientY;
            if (tiltFrame) return;
            tiltFrame = requestAnimationFrame(() => {
                tiltFrame = 0;
                const bounds = element.getBoundingClientRect();
                if (!bounds.width || !bounds.height) return;
                const px = Math.max(-.5, Math.min(.5, (x - bounds.left) / bounds.width - .5));
                const py = Math.max(-.5, Math.min(.5, (y - bounds.top) / bounds.height - .5));
                element.dataset.tiltActive = '';
                element.style.setProperty('--tilt-x', `${-py * 5}deg`);
                element.style.setProperty('--tilt-y', `${px * 5}deg`);
            });
        }, { passive: true });
        element.addEventListener('pointerleave', resetTilt);
        element.addEventListener('pointercancel', resetTilt);
        motion.addEventListener?.('change', resetTilt);
        finePointer.addEventListener?.('change', resetTilt);
    });

    const dialogs = [...document.querySelectorAll('dialog')];
    if ('MutationObserver' in window && dialogs.length) {
        const observer = new MutationObserver(records => records.forEach(record => {
            if (record.target instanceof HTMLDialogElement && record.target.open) animateIn(record.target);
        }));
        dialogs.forEach(dialog => observer.observe(dialog, { attributes: true, attributeFilter: ['open'] }));
    }
    const dialog = document.getElementById('projectDialog');
    const dialogButton = document.getElementById('projectDetailButton');
    const dialogClose = document.getElementById('dialogClose');
    if (dialog instanceof HTMLDialogElement) {
        dialogButton?.addEventListener('click', () => {
            dialog.showModal();
            document.body.classList.add('dialog-open');
            dialogClose?.focus();
        });
        dialogClose?.addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            const bounds = dialog.getBoundingClientRect();
            if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
        });
        dialog.addEventListener('close', () => {
            document.body.classList.remove('dialog-open');
            dialogButton?.focus({ preventScroll: true });
        });
    }
    const pixelScene = document.getElementById('pixelScene');
    const pixelReplay = document.getElementById('pixelReplay');
    if (pixelScene && pixelReplay) {
        const playPixelScene = () => {
            if (motion.matches) return;
            pixelScene.classList.remove('is-playing');
            void pixelScene.offsetWidth;
            pixelScene.classList.add('is-playing');
        };
        pixelReplay.addEventListener('click', playPixelScene);
        pixelScene.addEventListener('animationend', event => {
            if (event.target instanceof Element && event.target.classList.contains('pixel-character')) pixelScene.classList.remove('is-playing');
        });
        if ('IntersectionObserver' in window) {
            const pixelObserver = new IntersectionObserver(entries => {
                if (!entries[0]?.isIntersecting) return;
                playPixelScene();
                pixelObserver.disconnect();
            }, { threshold: .5 });
            pixelObserver.observe(pixelScene);
        } else playPixelScene();
        motion.addEventListener?.('change', () => {
            if (motion.matches) pixelScene.classList.remove('is-playing');
        });
    }
    enhance(document);
});
