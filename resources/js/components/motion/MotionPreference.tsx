import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { MotionIntensity, MotionLevel } from '@/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';

interface MotionPreferenceValue {
    intensity: MotionIntensity;
    isPaused: boolean;
    togglePaused: () => void;
}

const MotionPreferenceContext = createContext<MotionPreferenceValue>({
    intensity: 'full',
    isPaused: false,
    togglePaused: () => {},
});

interface MotionPreferenceProviderProps {
    intensity: MotionIntensity;
    children: React.ReactNode;
}

const MOTION_LEVEL_MULTIPLIER: Record<MotionLevel, number> = {
    subtle: 0.55,
    standard: 0.85,
    cinematic: 1.15,
};

/**
 * Publishes the visitor-facing motion intensity across every motion primitive.
 * Combines explicit site settings ("off", "subtle", "full") with customizer
 * motion level ("subtle", "standard", "cinematic") and OS reduced motion.
 */
export function MotionPreferenceProvider({ intensity, children }: MotionPreferenceProviderProps) {
    const [isPaused, setIsPaused] = useState(false);
    const togglePaused = useCallback(() => setIsPaused((paused) => !paused), []);
    const preference = useMemo(
        () => ({ intensity, isPaused, togglePaused }),
        [intensity, isPaused, togglePaused],
    );

    useEffect(() => {
        if (isPaused) {
            document.documentElement.dataset.motionPaused = 'true';
        } else {
            delete document.documentElement.dataset.motionPaused;
        }

        return () => {
            delete document.documentElement.dataset.motionPaused;
        };
    }, [isPaused]);

    return (
        <MotionPreferenceContext.Provider value={preference}>
            {children}
        </MotionPreferenceContext.Provider>
    );
}

export function useMotionIntensity(): MotionIntensity {
    return useContext(MotionPreferenceContext).intensity;
}

export function useMotionPauseControl(): Pick<MotionPreferenceValue, 'isPaused' | 'togglePaused'> {
    const { isPaused, togglePaused } = useContext(MotionPreferenceContext);

    return { isPaused, togglePaused };
}

export function useMotionFactor(): number {
    const { intensity, isPaused } = useContext(MotionPreferenceContext);
    const prefersReducedMotion = useReducedMotion();
    const { motion_level } = useGlobalTheme();

    if (intensity === 'off' || isPaused) {
        return 0;
    }

    if (prefersReducedMotion) {
        return 0;
    }

    const levelFactor = MOTION_LEVEL_MULTIPLIER[motion_level] ?? 1;
    const base = intensity === 'subtle' ? Math.min(0.6, levelFactor) : levelFactor;

    return base;
}
