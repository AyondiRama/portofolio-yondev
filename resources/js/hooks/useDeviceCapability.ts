import { useState, useEffect } from 'react';
import { DeviceCapability, QualityTier } from '@/types/identity';
import { useReducedMotion } from './useReducedMotion';

let cachedHasWebGL: boolean | null = null;

function detectWebGLSupport(): boolean {
    if (cachedHasWebGL !== null) return cachedHasWebGL;
    if (typeof window === 'undefined') return false;

    try {
        const canvas = document.createElement('canvas');
        const gl = (canvas.getContext('webgl') ||
            canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
        cachedHasWebGL = Boolean(gl && gl instanceof WebGLRenderingContext);
        if (gl) {
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
    } catch {
        cachedHasWebGL = false;
    }

    return cachedHasWebGL;
}

/**
 * Picks a rendering budget instead of an on/off switch. WebGL is only ever
 * unavailable when the browser genuinely has no context; every other signal
 * (small viewport, low core count, reduced-motion request) lowers the budget
 * so the scene keeps animating with fewer particles and a smaller pixel ratio.
 */
function resolveQualityTier(input: {
    isMobile: boolean;
    devicePixelRatio: number;
    hardwareConcurrency: number;
}): QualityTier {
    const cores = input.hardwareConcurrency || 4;

    if (input.devicePixelRatio < 1.25 && cores <= 4) {
        return 'low';
    }

    if (input.isMobile) {
        return cores >= 8 ? 'medium' : 'low';
    }

    if (input.devicePixelRatio >= 2 && cores >= 8) {
        return 'high';
    }

    if (cores <= 4 || input.devicePixelRatio < 1.5) {
        return 'medium';
    }

    return 'high';
}

function getInitialCapability(prefersReducedMotion: boolean): DeviceCapability {
    if (typeof window === 'undefined') {
        return {
            hasWebGL: false,
            isMobile: false,
            isTouchDevice: false,
            prefersReducedMotion,
            devicePixelRatio: 1,
            quality: 'medium',
        };
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    let quality = resolveQualityTier({
        isMobile,
        devicePixelRatio,
        hardwareConcurrency: navigator.hardwareConcurrency,
    });

    if (prefersReducedMotion) {
        quality = 'low';
    }

    return {
        hasWebGL: false,
        isMobile,
        isTouchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
        prefersReducedMotion,
        devicePixelRatio,
        quality,
    };
}

/**
 * Inspects browser and device capabilities so scenes can avoid expensive
 * rendering on slower devices or when reduced motion is requested.
 */
export function useDeviceCapability(): DeviceCapability {
    const prefersReducedMotion = useReducedMotion();

    const [capability, setCapability] = useState<DeviceCapability>(() =>
        getInitialCapability(prefersReducedMotion),
    );

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const hasWebGL = detectWebGLSupport();
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const updateCapability = () => {
            const isMobile = window.matchMedia('(max-width: 767px)').matches;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            let quality = resolveQualityTier({
                isMobile,
                devicePixelRatio: dpr,
                hardwareConcurrency: navigator.hardwareConcurrency,
            });

            if (prefersReducedMotion) {
                quality = 'low';
            }

            setCapability({
                hasWebGL,
                isMobile,
                isTouchDevice,
                prefersReducedMotion,
                devicePixelRatio: dpr,
                quality,
            });
        };

        updateCapability();
        window.addEventListener('resize', updateCapability, { passive: true });

        return () => window.removeEventListener('resize', updateCapability);
    }, [prefersReducedMotion]);

    return capability;
}
