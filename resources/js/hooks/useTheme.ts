import { useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'light' | 'dark';

function readInitialTheme(): ThemeMode {
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/**
 * Manages the Light (Warm Alabaster) and Dark (Carbon Obsidian) studio themes
 * across DOM classes, CSS color-scheme, localStorage, and WebGL listeners.
 */
export function useTheme() {
    const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

    const applyTheme = useCallback((nextTheme: ThemeMode) => {
        const root = document.documentElement;
        const isDark = nextTheme === 'dark';

        root.classList.toggle('dark', isDark);
        root.style.colorScheme = nextTheme;

        try {
            localStorage.setItem('ayondev_theme', nextTheme);
        } catch {
            // Storage may be restricted in private contexts
        }

        window.dispatchEvent(new CustomEvent<ThemeMode>('ayondev:theme-change', { detail: nextTheme }));
        setTheme(nextTheme);
    }, []);

    useEffect(() => {
        const handleExternalChange = (event: Event) => {
            const detail = (event as CustomEvent<ThemeMode>).detail;
            if (detail === 'light' || detail === 'dark') {
                setTheme(detail);
            }
        };

        window.addEventListener('ayondev:theme-change', handleExternalChange);
        return () => window.removeEventListener('ayondev:theme-change', handleExternalChange);
    }, []);

    const toggleTheme = useCallback(() => {
        applyTheme(theme === 'dark' ? 'light' : 'dark');
    }, [applyTheme, theme]);

    return {
        theme,
        isDark: theme === 'dark',
        setTheme: applyTheme,
        toggleTheme,
    };
}
