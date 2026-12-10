import React, { useRef, useState, useMemo } from 'react';
import { useMotionFactor } from './MotionPreference';

interface Card3DProps {
    children: React.ReactNode;
    className?: string;
    maxTilt?: number;
    spotlightColor?: string;
}

export function Card3D({
    children,
    className = '',
    maxTilt = 8,
    spotlightColor = 'rgba(37, 99, 235, 0.10)',
}: Card3DProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const interactionSuspended = useRef(false);
    const motionFactor = useMotionFactor();
    const tiltEnabled = motionFactor > 0;
    const [rotation, setRotation] = useState({ x: 0, y: 0 });
    const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!tiltEnabled || !cardRef.current) return;

        const interactiveElements = cardRef.current.querySelectorAll<HTMLElement>(
            'a, button, input, select, textarea, [role="button"]',
        );
        const pointerIsNearInteractiveElement = Array.from(interactiveElements).some((element) => {
            const bounds = element.getBoundingClientRect();
            const clickBuffer = 32;

            return (
                e.clientX >= bounds.left - clickBuffer &&
                e.clientX <= bounds.right + clickBuffer &&
                e.clientY >= bounds.top - clickBuffer &&
                e.clientY <= bounds.bottom + clickBuffer
            );
        });

        if (pointerIsNearInteractiveElement) {
            interactionSuspended.current = true;
            return;
        }

        if (interactionSuspended.current) return;

        const rect = cardRef.current.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const effectiveTilt = maxTilt * motionFactor;
        const rotX = -((y - centerY) / centerY) * effectiveTilt;
        const rotY = ((x - centerX) / centerX) * effectiveTilt;

        setRotation({ x: rotX, y: rotY });
        setSpotlightPos({
            x: (x / rect.width) * 100,
            y: (y / rect.height) * 100,
        });
    };

    const handleMouseEnter = () => {
        interactionSuspended.current = false;
        if (tiltEnabled) setIsHovered(true);
    };

    const handleMouseLeave = () => {
        interactionSuspended.current = false;
        setIsHovered(false);
        setRotation({ x: 0, y: 0 });
    };

    const spotlightStyle = useMemo(() => {
        if (!isHovered || !tiltEnabled) return 'none';
        return `radial-gradient(circle 260px at ${spotlightPos.x}% ${spotlightPos.y}%, ${spotlightColor}, transparent 80%)`;
    }, [isHovered, tiltEnabled, spotlightPos, spotlightColor]);

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={{
                perspective: tiltEnabled ? 1000 : undefined,
                transformStyle: tiltEnabled ? 'preserve-3d' : undefined,
            }}
            className="w-full h-full"
        >
            <div
                style={{
                    transform:
                        tiltEnabled && isHovered
                            ? `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(1.01, 1.01, 1.01)`
                            : 'none',
                    transition: isHovered ? 'none' : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                    transformStyle: tiltEnabled ? 'preserve-3d' : undefined,
                }}
                className={`relative h-full rounded-xl border border-[#d6c9b2] bg-white dark:border-[#27332b] dark:bg-[#111a15] overflow-hidden transition-colors hover:border-[#8a6a2f] dark:hover:border-[#d6bc80] ${className}`}
            >
                <div
                    style={{ background: spotlightStyle }}
                    className="absolute inset-0 pointer-events-none transition-opacity duration-200 z-10"
                    aria-hidden="true"
                />
                <div
                    style={tiltEnabled ? { transform: 'translateZ(18px)' } : undefined}
                    className="relative z-20 h-full"
                >
                    {children}
                </div>
            </div>
        </div>
    );
}
