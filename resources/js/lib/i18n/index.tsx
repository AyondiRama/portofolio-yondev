import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Dictionary, Locale, TranslationValue } from './types';
import { dictionaries } from './dictionaries';

export type { Dictionary, Locale, TranslationValue } from './types';

export const LOCALES: Locale[] = ['id', 'en'];
export const DEFAULT_LOCALE: Locale = 'id';
export const LOCALE_STORAGE_KEY = 'ayondev_locale';
export const LOCALE_COOKIE_KEY = 'ayondev_locale';

export const LOCALE_LABELS: Record<Locale, string> = {
    id: 'Bahasa Indonesia',
    en: 'English',
};

export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
    id: 'ID',
    en: 'EN',
};

/**
 * BCP-47 tags used for the `lang` attribute and `Intl` formatting.
 */
export const LOCALE_INTL_TAGS: Record<Locale, string> = {
    id: 'id-ID',
    en: 'en-US',
};

export function isLocale(value: unknown): value is Locale {
    return value === 'id' || value === 'en';
}

function readCookieLocale(): Locale | null {
    if (typeof document === 'undefined') {
        return null;
    }
    const match = document.cookie.match(/(?:^|;\s*)ayondev_locale=([^;]+)/);
    if (!match) {
        return null;
    }
    const value = decodeURIComponent(match[1]);
    return isLocale(value) ? value : null;
}

/**
 * Resolves the visitor's preferred locale: explicit choice first, then the
 * browser language, then the built-in default.
 */
export function resolveInitialLocale(): Locale {
    if (typeof window === 'undefined') {
        return DEFAULT_LOCALE;
    }

    try {
        const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
        if (isLocale(stored)) {
            return stored;
        }
    } catch {
        // Storage may be unavailable (private mode); fall through to cookie.
    }

    const fromCookie = readCookieLocale();
    if (fromCookie) {
        return fromCookie;
    }

    const browser = typeof navigator !== 'undefined' ? navigator.language : '';
    if (browser && browser.toLowerCase().startsWith('en')) {
        return 'en';
    }

    return DEFAULT_LOCALE;
}

let activeLocale: Locale = typeof window === 'undefined' ? DEFAULT_LOCALE : resolveInitialLocale();

/**
 * Locale currently rendered in the tree. Exposed for non-React helpers such as
 * date formatting that are called from plain utility functions.
 */
export function getActiveLocale(): Locale {
    return activeLocale;
}

/**
 * BCP-47 tag for the given (or active) locale, ready for `Intl` formatters.
 */
export function localeTag(locale: Locale = activeLocale): string {
    return LOCALE_INTL_TAGS[locale];
}

function lookup(dictionary: Dictionary | undefined, key: string): string | undefined {
    if (!dictionary) {
        return undefined;
    }

    let current: TranslationValue | undefined = dictionary;
    for (const part of key.split('.')) {
        if (typeof current !== 'object' || current === null) {
            return undefined;
        }
        current = (current as Dictionary)[part];
    }

    return typeof current === 'string' ? current : undefined;
}

function interpolate(template: string, params?: Record<string, string | number>): string {
    if (!params) {
        return template;
    }

    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
    );
}

/**
 * Tailored after i18next's semantics: the active locale wins, the default
 * locale backs it up, and an unresolved key is returned verbatim so missing
 * copy is obvious in the UI instead of rendering as `undefined`.
 */
export function translate(
    locale: Locale,
    key: string,
    params?: Record<string, string | number>,
): string {
    const value =
        lookup(dictionaries[locale], key) ?? lookup(dictionaries[DEFAULT_LOCALE], key);

    if (value === undefined) {
        if (import.meta.env.DEV) {
            console.warn(`[i18n] Missing translation for "${key}" (${locale})`);
        }
        return key;
    }

    return interpolate(value, params);
}

export function persistLocale(locale: Locale): void {
    activeLocale = locale;

    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
        // Ignore storage failures; the cookie still carries the preference.
    }

    if (typeof document !== 'undefined') {
        document.cookie = `${LOCALE_COOKIE_KEY}=${locale}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = LOCALE_INTL_TAGS[locale];
        document.documentElement.dataset.locale = locale;
    }
}

export interface TranslationApi {
    locale: Locale;
    t: (key: string, params?: Record<string, string | number>) => string;
    setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<TranslationApi>({
    locale: DEFAULT_LOCALE,
    t: (key, params) => translate(DEFAULT_LOCALE, key, params),
    setLocale: () => undefined,
});

interface I18nProviderProps {
    children: React.ReactNode;
    initialLocale?: Locale;
}

export function I18nProvider({ children, initialLocale }: I18nProviderProps) {
    const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? resolveInitialLocale());
    const [switchingTo, setSwitchingTo] = useState<Locale | null>(null);

    useEffect(() => {
        persistLocale(locale);
    }, [locale]);

    const setLocale = useCallback((next: Locale) => {
        if (next === locale) {
            return;
        }

        persistLocale(next);
        setLocaleState(next);
        setSwitchingTo(next);

        // Content lives in the database and is translated by the server, so a
        // full reload is required: an Inertia reload can reuse the cached page
        // payload from the previous language and leave the copy untranslated.
        if (typeof window !== 'undefined') {
            window.location.reload();
        }
    }, [locale]);

    const value = useMemo<TranslationApi>(
        () => ({
            locale,
            setLocale,
            t: (key, params) => translate(locale, key, params),
        }),
        [locale, setLocale],
    );

    return (
        <I18nContext.Provider value={value}>
            {children}
            {switchingTo !== null && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-3 bg-[#f3ecdd]/92 backdrop-blur-sm dark:bg-[#0c1410]/92"
                >
                    <span
                        aria-hidden="true"
                        className="h-8 w-8 animate-spin rounded-full border-2 border-[#8a6a2f] border-t-transparent dark:border-[#d6bc80] dark:border-t-transparent"
                    />
                    <span className="text-sm font-medium text-[#171712] dark:text-[#f3ecdd]">
                        {translate(switchingTo, 'language.translating')}
                    </span>
                </div>
            )}
        </I18nContext.Provider>
    );
}

export function useI18n(): TranslationApi {
    return useContext(I18nContext);
}

export function useTranslation(): TranslationApi {
    return useContext(I18nContext);
}
