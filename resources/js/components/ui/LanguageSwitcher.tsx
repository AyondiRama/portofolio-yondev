import React from 'react';
import { Languages } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCALES, LOCALE_SHORT_LABELS, localeTag, useI18n, type Locale } from '@/lib/i18n';

interface LanguageSwitcherProps {
    className?: string;
    showIcon?: boolean;
}

/**
 * Two-state language control. Exposes the active option through `aria-pressed`
 * so screen readers announce the current interface language while both options
 * stay reachable with a single activation.
 */
export function LanguageSwitcher({ className, showIcon = false }: LanguageSwitcherProps) {
    const { locale, setLocale, t } = useI18n();

    return (
        <div
            role="group"
            aria-label={t('language.switchAria')}
            className={cn(
                'inline-flex items-center gap-0.5 rounded-lg border p-0.5',
                'bg-[#eae1cf] border-[#d6c9b2]',
                'dark:bg-[#18211b] dark:border-[#27332b]',
                className,
            )}
        >
            {showIcon && (
                <Languages
                    className="h-4 w-4 ml-1 mr-0.5 text-[#5c574b] dark:text-[#a79e8b]"
                    aria-hidden="true"
                />
            )}
            {LOCALES.map((code: Locale) => {
                const isActive = code === locale;

                return (
                    <button
                        key={code}
                        type="button"
                        onClick={() => setLocale(code)}
                        aria-pressed={isActive}
                        lang={localeTag(code)}
                        title={t(`language.${code}`)}
                        className={cn(
                            'inline-flex items-center justify-center min-h-[44px] min-w-[34px] px-2 rounded-md text-[11px] font-semibold transition-colors',
                            isActive
                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#E2DFD5] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd] dark:hover:bg-[#222733]',
                        )}
                    >
                        {LOCALE_SHORT_LABELS[code]}
                    </button>
                );
            })}
        </div>
    );
}
