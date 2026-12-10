import { useMemo } from 'react';
import { usePage } from '@inertiajs/react';
import type { PageProps, SiteAppearance } from '@/types';
import { normalizeAppearance } from '@/lib/appearance';
import { localizeAppearanceDefaults } from '@/lib/appearance-i18n';
import { useI18n } from '@/lib/i18n';

/**
 * Resolves the site appearance customization shared through Inertia props,
 * always returning a fully populated shape with defaults applied.
 */
export function useAppearance(): SiteAppearance {
    const raw = usePage<PageProps>().props.settings?.appearance;
    const { locale } = useI18n();

    return useMemo(
        () => localizeAppearanceDefaults(normalizeAppearance(raw), locale),
        [raw, locale],
    );
}
