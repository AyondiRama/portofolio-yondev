import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
    showLabel?: boolean;
    className?: string;
}

export function ThemeToggle({ showLabel = false, className }: ThemeToggleProps) {
    const { isDark, toggleTheme } = useTheme();
    const { t } = useI18n();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t('theme.toggleToLight') : t('theme.toggleToDark')}
            aria-pressed={isDark}
            className={cn(
                'inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] rounded-lg border px-3 text-xs font-medium transition-colors',
                'bg-[var(--button-secondary-background)] text-[var(--button-secondary-foreground)] border-[var(--button-secondary-border)] hover:bg-[var(--button-secondary-background-hover)]',
                className,
            )}
        >
            {isDark ? (
                <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            ) : (
                <Moon className="h-4 w-4 text-[#7a5d29]" aria-hidden="true" />
            )}
            {showLabel && <span>{isDark ? t('theme.light') : t('theme.dark')}</span>}
        </button>
    );
}
