import React, { useMemo } from 'react';
import { PointerPosition } from '@/types/identity';
import { CARD_TILT_LIMITS } from '@/lib/animation-config';
import { useMotionFactor } from '@/components/motion';

interface SceneFallbackProps {
    imageSrc: string;
    altText: string;
    pointer: PointerPosition;
}

/**
 * Keeps the portrait available without WebGL and respects the active motion preference.
 */
export function SceneFallback({
    imageSrc,
    altText,
    pointer,
}: SceneFallbackProps) {
    const motionFactor = useMotionFactor();
    const isMotionEnabled = motionFactor > 0;

    const cardTransform = useMemo(() => {
        if (!isMotionEnabled) {
            return 'none';
        }

        const rotX = -pointer.y * CARD_TILT_LIMITS.maxRotationX;
        const rotY = pointer.x * CARD_TILT_LIMITS.maxRotationY;
        const scale = pointer.isHovering ? CARD_TILT_LIMITS.scaleOnHover : 1.0;
        const transZ = pointer.isHovering ? CARD_TILT_LIMITS.translateZ : 0;

        return `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(${transZ}px) scale3d(${scale}, ${scale}, 1)`;
    }, [pointer, isMotionEnabled]);

    const lightGradient = useMemo(() => {
        if (!isMotionEnabled || !pointer.isHovering) {
            return 'radial-gradient(circle at 50% 30%, rgba(168, 133, 63, 0.14) 0%, transparent 70%)';
        }

        const pctX = ((pointer.x + 1) / 2) * 100;
        const pctY = ((pointer.y + 1) / 2) * 100;

        return `radial-gradient(circle at ${pctX.toFixed(1)}% ${pctY.toFixed(1)}%, rgba(168, 133, 63, 0.32) 0%, rgba(168, 133, 63, 0.1) 45%, transparent 75%)`;
    }, [pointer, isMotionEnabled]);

    return (
        <div
            style={{
                transform: cardTransform,
                transition: !isMotionEnabled || pointer.isHovering
                    ? 'none'
                    : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                willChange: isMotionEnabled ? 'transform' : 'auto',
                transformStyle: 'preserve-3d',
            }}
            className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-[3/4] mx-auto rounded-2xl p-2.5 bg-[#111a15] border border-[#27332b] shadow-2xl cursor-pointer group"
        >
            <div
                className={`absolute inset-0 rounded-2xl bg-[#a8853f]/10 blur-xl pointer-events-none ${
                    isMotionEnabled ? 'transition-opacity duration-500' : 'transition-none'
                } ${isMotionEnabled && pointer.isHovering ? 'opacity-100' : 'opacity-0'}`}
            />

            <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#0c1410] border border-[#27332b] shadow-inner">
                <img
                    src={imageSrc}
                    alt={altText}
                    width={960}
                    height={1280}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition duration-300"
                />

                <div
                    style={{ background: lightGradient }}
                    className={`absolute inset-0 pointer-events-none mix-blend-overlay ${
                        isMotionEnabled ? 'transition-all duration-150' : 'transition-none'
                    }`}
                />

                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none" />

                <div className="absolute top-3 left-3 w-2.5 h-2.5 border-t-2 border-l-2 border-[#d6bc80]" />
                <div className="absolute top-3 right-3 w-2.5 h-2.5 border-t-2 border-r-2 border-[#d6bc80]" />
                <div className="absolute bottom-3 left-3 w-2.5 h-2.5 border-b-2 border-l-2 border-[#d6bc80]" />
                <div className="absolute bottom-3 right-3 w-2.5 h-2.5 border-b-2 border-r-2 border-[#d6bc80]" />
            </div>
        </div>
    );
}
