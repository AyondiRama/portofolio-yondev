import type { QualityTier } from '@/types/identity';

/**
 * Per-tier budgets for WebGL surfaces. Focal scenes can use non-WebGL fallbacks
 * on low-tier devices instead of rendering a reduced scene at full frame rate.
 */
export const QUALITY_DENSITY: Record<QualityTier, number> = {
    high: 1,
    medium: 0.7,
    low: 0.45,
};

export const QUALITY_DPR: Record<QualityTier, [number, number]> = {
    high: [1, 2],
    medium: [1, 1.5],
    low: [0.75, 1],
};

export const QUALITY_ANTIALIAS: Record<QualityTier, boolean> = {
    high: true,
    medium: false,
    low: false,
};

/**
 * Scales an authored object/particle count down to the active tier while
 * keeping a floor so the scene never collapses into an empty canvas.
 */
export function scaleCount(count: number, tier: QualityTier, min = 12): number {
    return Math.max(min, Math.round(count * QUALITY_DENSITY[tier]));
}
