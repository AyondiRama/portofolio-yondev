import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { ACCENT_THREE_PALETTE } from '@/lib/customizations';
import { useMotionFactor } from '@/components/motion';

interface BackgroundParticlesProps {
    className?: string;
    particleCount?: number;
    showGrid?: boolean;
}

/**
 * Lightweight 2D Canvas ambient particle constellation & grid overlay.
 * Avoids opening extra WebGL contexts so mobile browsers allocate all GPU
 * budget strictly to the focal 3D Identity & TechSphere stages.
 */
export function BackgroundParticles({
    className = '',
    particleCount = 32,
    showGrid = false,
}: BackgroundParticlesProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { isDark } = useTheme();
    const device = useDeviceCapability();
    const { isMobile, quality } = device;
    const globalTheme = useGlobalTheme();
    const motionFactor = useMotionFactor();
    const effectiveMotionFactor = quality === 'low' ? 0 : motionFactor;

    const allowVisual = isMobile
        ? globalTheme.enable_3d && globalTheme.enable_3d_mobile
        : globalTheme.enable_3d;
    const palette = ACCENT_THREE_PALETTE[globalTheme.accent_preset] ?? ACCENT_THREE_PALETTE.cobalt;
    const color = isDark ? palette.darkGlow : palette.lightCore;

    useEffect(() => {
        if (!allowVisual) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let rafId = 0;
        let isVisible = true;
        const pointer = { x: -9999, y: -9999 };
        const count = Math.min(quality === 'low' ? 10 : isMobile ? 22 : 44, Math.max(8, particleCount));

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const maxDpr = quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1;
            const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
            canvas.width = Math.max(1, Math.floor(rect.width * dpr));
            canvas.height = Math.max(1, Math.floor(rect.height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener('resize', resize);

        const particles = Array.from({ length: count }, (_, i) => ({
            x: (Math.sin(i * 12.9898) * 0.5 + 0.5) * canvas.clientWidth,
            y: (Math.cos(i * 78.233) * 0.5 + 0.5) * canvas.clientHeight,
            vx: ((i % 5) - 2) * 0.14,
            vy: (((i + 2) % 5) - 2) * 0.12,
            r: 1.4 + (i % 3) * 0.7,
        }));

        const onPointer = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            pointer.x = e.clientX - rect.left;
            pointer.y = e.clientY - rect.top;
        };
        if (effectiveMotionFactor > 0) {
            window.addEventListener('pointermove', onPointer, { passive: true });
        }

        const observer = new IntersectionObserver(
            (entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 },
        );
        observer.observe(canvas);

        const render = () => {
            if (isVisible) {
                const w = canvas.clientWidth;
                const h = canvas.clientHeight;
                ctx.clearRect(0, 0, w, h);

                if (showGrid) {
                    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.06)' : 'rgba(15,23,42,0.05)';
                    ctx.lineWidth = 1;
                    const step = 48;
                    for (let x = 0; x < w; x += step) {
                        ctx.beginPath();
                        ctx.moveTo(x, 0);
                        ctx.lineTo(x, h);
                        ctx.stroke();
                    }
                    for (let y = 0; y < h; y += step) {
                        ctx.beginPath();
                        ctx.moveTo(0, y);
                        ctx.lineTo(w, y);
                        ctx.stroke();
                    }
                }

                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    if (effectiveMotionFactor > 0) {
                        p.x = (p.x + p.vx * effectiveMotionFactor + w) % Math.max(1, w);
                        p.y = (p.y + p.vy * effectiveMotionFactor + h) % Math.max(1, h);
                    }

                    ctx.fillStyle = color;
                    ctx.globalAlpha = isDark ? 0.45 : 0.25;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();

                    const dxp = p.x - pointer.x;
                    const dyp = p.y - pointer.y;
                    const distPtr = Math.hypot(dxp, dyp);
                    if (distPtr < 140) {
                        ctx.strokeStyle = color;
                        ctx.globalAlpha = (1 - distPtr / 140) * 0.35;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(pointer.x, pointer.y);
                        ctx.stroke();
                    }
                }
                ctx.globalAlpha = 1;
            }

            if (effectiveMotionFactor > 0) {
                rafId = window.requestAnimationFrame(render);
            }
        };

        render();

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', resize);
            if (effectiveMotionFactor > 0) {
                window.removeEventListener('pointermove', onPointer);
            }
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, [allowVisual, isDark, isMobile, quality, particleCount, showGrid, color, effectiveMotionFactor]);

    if (!allowVisual) {
        return null;
    }

    return (
        <div
            className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
            aria-hidden="true"
        >
            <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
    );
}
