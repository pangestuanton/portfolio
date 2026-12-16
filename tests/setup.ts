import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

class MockIntersectionObserver implements IntersectionObserver {
    readonly root: Element | Document | null = null;
    readonly rootMargin = '0px';
    readonly thresholds: readonly number[] = [0];
    readonly scrollMargin = '0px';

    constructor(private readonly callback: IntersectionObserverCallback) {}

    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): IntersectionObserverEntry[] {
        return [];
    }

    trigger(entries: Partial<IntersectionObserverEntry>[]): void {
        this.callback(entries as IntersectionObserverEntry[], this);
    }
}

class MockResizeObserver implements ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
}

function createMediaQueryList(query: string): MediaQueryList {
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    const mql: MediaQueryList = {
        matches: false,
        media: query,
        onchange: null,
        addEventListener: (type: string, listener: EventListenerOrEventListenerObject | null) => {
            if (type === 'change' && typeof listener === 'function') listeners.add(listener as (event: MediaQueryListEvent) => void);
        },
        removeEventListener: (type: string, listener: EventListenerOrEventListenerObject | null) => {
            if (type === 'change' && typeof listener === 'function') listeners.delete(listener as (event: MediaQueryListEvent) => void);
        },
        addListener: listener => {
            if (listener) listeners.add(listener as (event: MediaQueryListEvent) => void);
        },
        removeListener: listener => {
            if (listener) listeners.delete(listener as (event: MediaQueryListEvent) => void);
        },
        dispatchEvent: () => true,
    };
    return mql;
}

Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: MockIntersectionObserver,
});
Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: MockResizeObserver,
});
Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn((query: string) => createMediaQueryList(query)),
});
Object.defineProperty(window, 'scrollTo', {
    configurable: true,
    writable: true,
    value: vi.fn(),
});
Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    writable: true,
    value: vi.fn(),
});

if (typeof window.HTMLDialogElement === 'function') {
    Object.defineProperty(window.HTMLDialogElement.prototype, 'showModal', {
        configurable: true,
        writable: true,
        value(this: HTMLDialogElement) {
            this.setAttribute('open', '');
        },
    });
    Object.defineProperty(window.HTMLDialogElement.prototype, 'close', {
        configurable: true,
        writable: true,
        value(this: HTMLDialogElement) {
            const wasOpen = this.hasAttribute('open');
            this.removeAttribute('open');
            if (wasOpen) this.dispatchEvent(new Event('close', { bubbles: true }));
        },
    });
}

if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = callback => window.setTimeout(() => callback(performance.now()), 16);
    window.cancelAnimationFrame = handle => window.clearTimeout(handle);
}

function resetDocument(): void {
    document.documentElement.lang = 'en';
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-reveal-ready');
    document.body.className = '';
    document.body.removeAttribute('style');
    delete document.body.dataset.themeDark;
    document.title = '';
    document.head
        .querySelectorAll('meta[name="description"], meta[name="robots"], meta[property^="og:"], link[rel="canonical"], meta[name="theme-color"]')
        .forEach(element => element.remove());
    const themeColor = document.createElement('meta');
    themeColor.name = 'theme-color';
    themeColor.content = '#f5f5f7';
    document.head.append(themeColor);
}

beforeEach(() => {
    resetDocument();
    localStorage.clear();
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
});
