import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { ACCENT_THREE_PALETTE } from '@/lib/customizations';
import { useMotionFactor } from '@/components/motion';

interface CredentialLatticeProps {
    className?: string;
}

/**
 * Interactive 2D Canvas 3D-projected verification node lattice replacing
 * heavy extra WebGL contexts while remaining crisp on every screen size.
 */
export function CredentialLattice({ className = '' }: CredentialLatticeProps) {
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
    const accentColor = isDark ? palette.darkGlow : palette.lightCore;

    useEffect(() => {
        if (!allowVisual) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let rafId = 0;
        let isVisible = true;
        let angle = 0;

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

        const nodes = [
            { x: -1, y: -0.7, z: -0.5 },
            { x: 1, y: -0.7, z: -0.5 },
            { x: 1, y: 0.7, z: -0.5 },
            { x: -1, y: 0.7, z: -0.5 },
            { x: -0.9, y: -0.5, z: 0.7 },
            { x: 0.9, y: -0.5, z: 0.7 },
            { x: 0.9, y: 0.5, z: 0.7 },
            { x: -0.9, y: 0.5, z: 0.7 },
            { x: 0, y: 0, z: 0 },
        ];

        const edges = [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7],
            [0, 8], [2, 8], [5, 8], [7, 8],
        ];

        const observer = new IntersectionObserver(
            (entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 },
        );
        observer.observe(canvas);

        const render = () => {
            if (isVisible) {
                const w = canvas.clientWidth;
                const h = canvas.clientHeight;
                ctx.clearRect(0, 0, w, h);

                if (effectiveMotionFactor > 0) {
                    angle += 0.008 * effectiveMotionFactor;
                }

                const cos = Math.cos(angle);
                const sin = Math.sin(angle);
                const scale = Math.min(w, h) * 0.28;

                const projected = nodes.map((n) => {
                    const rx = n.x * cos - n.z * sin;
                    const rz = n.x * sin + n.z * cos;
                    const perspective = 3 / (3 - rz);
                    return {
                        x: w / 2 + rx * scale * perspective,
                        y: h / 2 + n.y * scale * perspective,
                        z: rz,
                    };
                });

                ctx.strokeStyle = accentColor;
                ctx.lineWidth = 1.25;
                ctx.globalAlpha = isDark ? 0.5 : 0.35;

                edges.forEach(([a, b]) => {
                    ctx.beginPath();
                    ctx.moveTo(projected[a].x, projected[a].y);
                    ctx.lineTo(projected[b].x, projected[b].y);
                    ctx.stroke();
                });

                projected.forEach((p, idx) => {
                    ctx.globalAlpha = idx === 8 ? 0.95 : 0.75;
                    ctx.fillStyle = idx === 8 ? '#C0A05E' : accentColor;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, idx === 8 ? 5 : 3.5, 0, Math.PI * 2);
                    ctx.fill();
                });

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
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, [allowVisual, isDark, accentColor, quality, effectiveMotionFactor]);

    if (!allowVisual) {
        return null;
    }

    return (
        <div
            aria-hidden="true"
            className={`relative w-full h-48 sm:h-56 overflow-hidden pointer-events-none select-none ${className}`}
        >
            <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
    );
}
