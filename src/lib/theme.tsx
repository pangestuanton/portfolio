import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './motion';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'portfolio-theme';

function readSavedTheme(): Theme | null {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
        return null;
    }
}

function systemTheme(): Theme {
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function initialTheme(): Theme {
    return readSavedTheme() ?? systemTheme();
}

export function themeToggleLabel(isDark: boolean, lang: 'en' | 'id'): string {
    if (lang === 'id') return isDark ? 'Gunakan tema terang' : 'Gunakan tema gelap';
    return isDark ? 'Use light theme' : 'Use dark theme';
}

export function applyThemeColor(theme: Theme): void {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    meta.content = theme === 'dark' ? document.body.dataset.themeDark || '#101012' : '#f5f5f7';
}

interface ThemeContextValue {
    theme: Theme;
    isDark: boolean;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(initialTheme);

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
        applyThemeColor(theme);
    }, [theme]);

    useEffect(() => {
        const system = matchMedia('(prefers-color-scheme: dark)');
        const onSystemChange = () => {
            if (!readSavedTheme()) setTheme(system.matches ? 'dark' : 'light');
        };
        system.addEventListener?.('change', onSystemChange);

        const onStorage = (event: StorageEvent) => {
            if (event.key !== null && event.key !== STORAGE_KEY) return;
            setTheme(readSavedTheme() ?? systemTheme());
        };
        window.addEventListener('storage', onStorage);

        return () => {
            system.removeEventListener?.('change', onSystemChange);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const toggleTheme = useCallback(() => {
        const apply = () => {
            const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            setTheme(next);
            try {
                localStorage.setItem(STORAGE_KEY, next);
            } catch {
                /* Theme remains usable without storage. */
            }
        };

        if (prefersReducedMotion() || !document.startViewTransition) {
            apply();
            return;
        }
        // Commit the icon, palette and browser theme color in the same snapshot.
        document.startViewTransition(() => flushSync(apply));
    }, []);

    const value = useMemo<ThemeContextValue>(
        () => ({ theme, isDark: theme === 'dark', toggleTheme }),
        [theme, toggleTheme],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used inside ThemeProvider');
    return context;
}
