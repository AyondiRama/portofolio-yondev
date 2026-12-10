import type { AccentPreset, SectionConfig } from '@/types';

/**
 * High-contrast Three.js / WebGL accent palette matching CSS theme tokens in app.css.
 */
export const ACCENT_THREE_PALETTE: Record<
    AccentPreset,
    {
        lightCore: string;
        darkCore: string;
        lightGlow: string;
        darkGlow: string;
        lightLabel: string;
        darkLabel: string;
    }
> = {
    cobalt: {
        lightCore: '#8a6a2f',
        darkCore: '#a8853f',
        lightGlow: '#c0a05e',
        darkGlow: '#d6bc80',
        lightLabel: '#3e3320',
        darkLabel: '#ddcdae',
    },
    emerald: {
        lightCore: '#047857',
        darkCore: '#059669',
        lightGlow: '#10B981',
        darkGlow: '#34D399',
        lightLabel: '#064E3B',
        darkLabel: '#A7F3D0',
    },
    amber: {
        lightCore: '#B45309',
        darkCore: '#D97706',
        lightGlow: '#F59E0B',
        darkGlow: '#FBBF24',
        lightLabel: '#78350F',
        darkLabel: '#FDE68A',
    },
    teal: {
        lightCore: '#0F766E',
        darkCore: '#14B8A6',
        lightGlow: '#2DD4BF',
        darkGlow: '#5EEAD4',
        lightLabel: '#134E4A',
        darkLabel: '#99F6E4',
    },
};

/**
 * Resolves customized page text with graceful bilingual ID/EN support.
 * If the active locale is English:
 * 1) Uses explicit `content.en[key]` override if provided and non-empty.
 * 2) If the Indonesian `content[key]` equals the built-in default (uncustomized), uses `defaultEn[key]`.
 * 3) Otherwise preserves custom admin-entered value.
 */
export function resolveCustomText(
    content: Record<string, unknown> | undefined,
    defaultContent: Record<string, unknown> | undefined,
    key: string,
    locale: 'id' | 'en',
    fallback = '',
): string {
    const enMap = (content?.en && typeof content.en === 'object' ? content.en : undefined) as
        | Record<string, unknown>
        | undefined;
    const defaultEnMap = (defaultContent?.en && typeof defaultContent.en === 'object' ? defaultContent.en : undefined) as
        | Record<string, unknown>
        | undefined;

    const rawId = typeof content?.[key] === 'string' ? (content[key] as string) : '';
    const defaultId = typeof defaultContent?.[key] === 'string' ? (defaultContent[key] as string) : '';

    if (locale === 'en') {
        const rawEn = typeof enMap?.[key] === 'string' ? (enMap[key] as string) : '';
        const defaultEn = typeof defaultEnMap?.[key] === 'string' ? (defaultEnMap[key] as string) : '';

        if (rawEn.trim() !== '' && rawEn !== defaultEn) {
            return rawEn;
        }
        if (rawId.trim() !== '' && rawId !== defaultId) {
            return rawId;
        }
        return rawEn || defaultEn || rawId || fallback;
    }

    return rawId || defaultId || fallback;
}

/**
 * Returns responsive Tailwind grid column utility classes matching section columns (1, 2, or 3).
 */
export function gridColumnsClass(columns?: number): string {
    if (columns === 1) {
        return 'grid-cols-1';
    }
    if (columns === 2) {
        return 'grid-cols-1 md:grid-cols-2';
    }
    return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
}

export function sortAndFilterSections(sections: SectionConfig[]): SectionConfig[] {
    return sections.filter((section) => section.visible);
}
