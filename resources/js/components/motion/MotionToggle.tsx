import React from 'react';
import { Pause, Play } from 'lucide-react';
import { useMotionIntensity, useMotionPauseControl } from './MotionPreference';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useI18n } from '@/lib/i18n';

export function MotionToggle() {
    const intensity = useMotionIntensity();
    const prefersReducedMotion = useReducedMotion();
    const { isPaused, togglePaused } = useMotionPauseControl();
    const { t } = useI18n();

    if (intensity === 'off' || prefersReducedMotion) {
        return null;
    }

    const label = isPaused ? t('motion.resume') : t('motion.pause');

    return (
        <button
            type="button"
            onClick={togglePaused}
            aria-label={label}
            title={label}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] text-[var(--text-ink)] transition-colors hover:bg-[var(--button-secondary-background-hover)]"
        >
            {isPaused ? (
                <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
                <Pause className="h-4 w-4" aria-hidden="true" />
            )}
        </button>
    );
}
