import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';

interface AnimatedGridProps {
    className?: string;
}

/**
 * GPU-composited CSS 3D perspective architectural grid with zero WebGL context cost.
 */
export function AnimatedGrid({ className = '' }: AnimatedGridProps) {
    const { isDark } = useTheme();
    const { isMobile } = useDeviceCapability();
    const globalTheme = useGlobalTheme();

    const allowVisual = isMobile
        ? globalTheme.enable_3d && globalTheme.enable_3d_mobile
        : globalTheme.enable_3d;

    if (!allowVisual) {
        return null;
    }

    const lineColor = isDark ? 'rgba(214, 188, 128, 0.16)' : 'rgba(168, 133, 63, 0.10)';

    return (
        <div
            aria-hidden="true"
            className={`relative w-full h-36 overflow-hidden pointer-events-none select-none ${className}`}
            style={{ perspective: '680px' }}
        >
            <div
                className="w-[140%] -ml-[20%] h-64 origin-top"
                style={{
                    transform: 'rotateX(62deg) translateY(-12%)',
                    backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
                    backgroundSize: '36px 36px',
                    maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)',
                    WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)',
                }}
            />
        </div>
    );
}
