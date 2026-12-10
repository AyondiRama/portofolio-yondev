/**
 * Central animation constants and spring presets for smooth,
 * performance-conscious micro-interactions.
 */

export const ANIMATION_EASING = {
    smooth: [0.16, 1, 0.3, 1] as const,
    subtle: [0.25, 0.1, 0.25, 1] as const,
    bounce: [0.34, 1.56, 0.64, 1] as const,
};

export const TRANSITION_CONFIG = {
    fast: { duration: 0.2, ease: ANIMATION_EASING.smooth },
    medium: { duration: 0.35, ease: ANIMATION_EASING.smooth },
    slow: { duration: 0.6, ease: ANIMATION_EASING.smooth },
    spring: { type: 'spring' as const, stiffness: 260, damping: 20 },
};

export const CARD_TILT_LIMITS = {
    maxRotationX: 12, // degrees
    maxRotationY: 16, // degrees
    translateZ: 14,   // pixels
    scaleOnHover: 1.025,
};
