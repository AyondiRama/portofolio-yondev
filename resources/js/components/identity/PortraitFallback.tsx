import React, { useMemo } from 'react';
import { PointerPosition } from '@/types/identity';
import { CARD_TILT_LIMITS } from '@/lib/animation-config';

interface PortraitFallbackProps {
    imageSrc: string;
    altText: string;
    pointer: PointerPosition;
    onClick?: () => void;
}

/**
 * 2.5D CSS Parallax Fallback Component.
 * Preserves the exact photographic characteristics of ayondev.jpeg
 * with smooth CSS 3D perspective transforms, dynamic specular lighting,
 * and zero WebGL overhead. It stays animated on every device.
 */
export function PortraitFallback({
    imageSrc,
    altText,
    pointer,
    onClick,
}: PortraitFallbackProps) {
    // Calculate CSS 3D transform matrices based on smoothed pointer
    const cardTransform = useMemo(() => {
        const rotX = -pointer.y * CARD_TILT_LIMITS.maxRotationX;
        const rotY = pointer.x * CARD_TILT_LIMITS.maxRotationY;
        const scale = pointer.isHovering ? CARD_TILT_LIMITS.scaleOnHover : 1.0;
        const transZ = pointer.isHovering ? CARD_TILT_LIMITS.translateZ : 0;

        return `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(${transZ}px) scale3d(${scale}, ${scale}, 1)`;
    }, [pointer]);

    // Dynamic light gradient following pointer
    const lightGradient = useMemo(() => {
        if (!pointer.isHovering) {
            return 'radial-gradient(circle at 50% 30%, rgba(168, 133, 63, 0.14) 0%, transparent 70%)';
        }

        const pctX = ((pointer.x + 1) / 2) * 100;
        const pctY = ((pointer.y + 1) / 2) * 100;

        return `radial-gradient(circle at ${pctX.toFixed(1)}% ${pctY.toFixed(1)}%, rgba(168, 133, 63, 0.28) 0%, rgba(168, 133, 63, 0.08) 45%, transparent 75%)`;
    }, [pointer]);

    return (
        <div
            onClick={onClick}
            style={{
                transform: cardTransform,
                transition: pointer.isHovering ? 'none' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                willChange: 'transform',
                transformStyle: 'preserve-3d',
            }}
            className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-[3/4] mx-auto rounded-2xl p-2.5 bg-[#111a15] border border-[#27332b] shadow-2xl cursor-pointer select-none group"
        >
            <div
                className={`absolute inset-0 rounded-2xl bg-[#a8853f]/10 blur-xl transition-opacity duration-500 pointer-events-none ${
                    pointer.isHovering ? 'opacity-100' : 'opacity-0'
                }`}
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
                    className="absolute inset-0 pointer-events-none transition-all duration-150 mix-blend-overlay"
                />

                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none" />

                <div className="absolute top-2.5 left-2.5 w-2 h-2 border-t-2 border-l-2 border-[#d6bc80]" />
                <div className="absolute top-2.5 right-2.5 w-2 h-2 border-t-2 border-r-2 border-[#d6bc80]" />
                <div className="absolute bottom-2.5 left-2.5 w-2 h-2 border-b-2 border-l-2 border-[#d6bc80]" />
                <div className="absolute bottom-2.5 right-2.5 w-2 h-2 border-b-2 border-r-2 border-[#d6bc80]" />
            </div>
        </div>
    );
}
