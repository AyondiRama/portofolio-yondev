import React from 'react';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { useMotionFactor } from '@/components/motion';

interface FloatingCubesProps {
    className?: string;
}

/**
 * Hardware-accelerated CSS 3D floating geometric prisms with accent edge glow.
 */
export function FloatingCubes({ className = '' }: FloatingCubesProps) {
    const device = useDeviceCapability();
    const { isMobile, quality } = device;
    const globalTheme = useGlobalTheme();
    const motionFactor = useMotionFactor();

    const allowVisual = isMobile
        ? globalTheme.enable_3d && globalTheme.enable_3d_mobile
        : globalTheme.enable_3d;

    if (!allowVisual) {
        return null;
    }

    const animateClass = motionFactor > 0 && quality !== 'low' ? 'animate-float-3d' : '';

    return (
        <div
            aria-hidden="true"
            className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
            style={{ perspective: '900px' }}
        >
            <div
                className={`absolute -top-6 right-8 w-24 h-24 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-surface)]/40 backdrop-blur-[2px] ${animateClass}`}
            />
            <div
                className={`hidden sm:block absolute bottom-6 right-28 w-14 h-14 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 ${animateClass}`}
                style={{ animationDelay: '-2.5s' }}
            />
        </div>
    );
}
