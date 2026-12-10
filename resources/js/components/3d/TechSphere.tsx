import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '@/hooks/useTheme';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { QUALITY_ANTIALIAS, QUALITY_DPR } from '@/lib/quality';
import { useI18n } from '@/lib/i18n';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { AdaptiveBloom } from './AdaptiveBloom';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { ACCENT_THREE_PALETTE } from '@/lib/customizations';
import { useMotionFactor } from '@/components/motion';

interface DragRotation {
    y: number;
    x: number;
}

interface OrbitingLabelProps {
    text: string;
    index: number;
    total: number;
    radius: number;
    color: string;
    activeColor: string;
    isSelected: boolean;
    motionFactor: number;
    onSelect: () => void;
}

function OrbitingLabel({
    text,
    index,
    total,
    radius,
    color,
    activeColor,
    isSelected,
    motionFactor,
    onSelect,
}: OrbitingLabelProps) {
    const groupRef = useRef<THREE.Group>(null);
    const baseAngle = (index / Math.max(1, total)) * Math.PI * 2;

    useFrame((state) => {
        if (!groupRef.current) return;
        const time = state.clock.getElapsedTime();
        const angle = baseAngle + time * 0.18 * motionFactor;

        groupRef.current.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle) * (radius * 0.42) + Math.sin(time + index) * 0.12 * motionFactor,
            Math.sin(angle) * radius * 0.62,
        );

        groupRef.current.lookAt(state.camera.position);
    });

    return (
        <group ref={groupRef}>
            <Text
                fontSize={isSelected ? 0.18 : 0.14}
                color={isSelected ? activeColor : color}
                anchorX="center"
                anchorY="middle"
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect();
                }}
            >
                {text}
                <meshBasicMaterial
                    color={isSelected ? activeColor : color}
                    transparent
                    opacity={isSelected ? 1 : 0.88}
                />
            </Text>
        </group>
    );
}

interface CoreSphereProps {
    color: string;
    glowColor: string;
    detail?: number;
    bloomIntensity: number;
    motionFactor: number;
    dragRef: React.MutableRefObject<DragRotation>;
}

function CoreSphere({
    color,
    glowColor,
    detail = 6,
    bloomIntensity,
    motionFactor,
    dragRef,
}: CoreSphereProps) {
    const groupRef = useRef<THREE.Group>(null);

    useFrame((state, delta) => {
        if (!groupRef.current) return;
        const time = state.clock.getElapsedTime();
        const targetRotationX = THREE.MathUtils.clamp(
            dragRef.current.x + Math.sin(time * 0.35 * motionFactor) * 0.08,
            -0.75,
            0.75,
        );
        groupRef.current.rotation.y = THREE.MathUtils.damp(
            groupRef.current.rotation.y,
            dragRef.current.y + time * 0.08 * motionFactor,
            5,
            delta,
        );
        groupRef.current.rotation.x = THREE.MathUtils.damp(
            groupRef.current.rotation.x,
            targetRotationX,
            5,
            delta,
        );
    });

    return (
        <Float
            speed={1.4 * Math.max(0.2, motionFactor)}
            rotationIntensity={0.2 * motionFactor}
            floatIntensity={0.3 * motionFactor}
        >
            <group ref={groupRef}>
                <mesh>
                    <icosahedronGeometry args={[0.74, detail]} />
                    <MeshDistortMaterial
                        color={color}
                        emissive={glowColor}
                        emissiveIntensity={0.2 + bloomIntensity * 0.35}
                        roughness={0.2}
                        metalness={0.85}
                        distort={0.22 * Math.max(0.3, motionFactor)}
                        speed={2.0 * Math.max(0.3, motionFactor)}
                    />
                </mesh>
                <mesh scale={1.12}>
                    <icosahedronGeometry args={[0.74, 1]} />
                    <meshBasicMaterial
                        color={glowColor}
                        wireframe
                        transparent
                        opacity={0.22 + bloomIntensity * 0.18}
                    />
                </mesh>
            </group>
        </Float>
    );
}

interface OrbitalRingsProps {
    count?: number;
    color: string;
    segments?: number;
    bloomIntensity: number;
    motionFactor: number;
}

function OrbitalRings({
    count = 3,
    color,
    segments = 64,
    bloomIntensity,
    motionFactor,
}: OrbitalRingsProps) {
    const groupRef = useRef<THREE.Group>(null);

    const rings = useMemo(() => {
        return Array.from({ length: count }, (_, i) => ({
            radius: 1.18 + i * 0.38,
            tube: 0.01 + i * 0.003,
            speedX: 0.16 + i * 0.08,
            speedY: 0.11 + i * 0.12,
            tiltX: (i * Math.PI) / 6,
            tiltZ: (i * Math.PI) / 4,
            opacity: 0.45 - i * 0.08,
        }));
    }, [count]);

    useFrame((state) => {
        if (!groupRef.current) return;
        const time = state.clock.getElapsedTime();
        groupRef.current.children.forEach((child, i) => {
            child.rotation.x = rings[i].tiltX + time * rings[i].speedX * motionFactor;
            child.rotation.y = time * rings[i].speedY * motionFactor;
        });
    });

    return (
        <group ref={groupRef}>
            {rings.map((ring, i) => (
                <mesh key={i} rotation={[ring.tiltX, 0, ring.tiltZ]}>
                    <torusGeometry args={[ring.radius, ring.tube, 12, segments]} />
                    <meshStandardMaterial
                        color={color}
                        emissive={color}
                        emissiveIntensity={0.45 + bloomIntensity * 0.95}
                        transparent
                        opacity={ring.opacity}
                    />
                </mesh>
            ))}
        </group>
    );
}

interface TechSphereProps {
    labels?: string[];
    className?: string;
    height?: string;
}

function TechSphereFallback({
    labels,
    selectedLabel,
    onSelect,
    motionFactor,
}: {
    labels: string[];
    selectedLabel: string | null;
    onSelect: (label: string) => void;
    motionFactor: number;
}) {
    return (
        <ul
            className="h-full w-full flex flex-wrap items-center justify-center content-center gap-2.5 p-4"
            style={{
                transform:
                    motionFactor > 0
                        ? 'rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))'
                        : 'none',
                transformStyle: 'preserve-3d',
                transition: 'transform 180ms ease-out',
                willChange: 'transform',
            }}
        >
            {labels.map((label, index) => {
                const active = selectedLabel === label;
                return (
                    <li
                        key={label}
                        style={{ transform: `translateZ(${12 + (index % 4) * 5}px)` }}
                    >
                        <button
                            type="button"
                            aria-pressed={active}
                            onClick={() => onSelect(label)}
                            className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                                active
                                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                                    : 'bg-[#eae1cf] text-[#171712] border-[#d6c9b2] dark:bg-[#18211b] dark:text-[#e8dfce] dark:border-[#27332b]'
                            }`}
                        >
                            {label}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}

export function TechSphere({
    labels = [
        'Laravel 13',
        'React 19',
        'TypeScript',
        'PostgreSQL',
        'Three.js',
        'PHP 8.5',
        'Inertia.js',
        'Tailwind v4',
        'Docker',
        'GSAP',
    ],
    className = '',
    height = 'h-[320px] sm:h-[400px] lg:h-[440px]',
}: TechSphereProps) {
    const { isDark } = useTheme();
    const device = useDeviceCapability();
    const { hasWebGL, isMobile, quality } = device;
    const globalTheme = useGlobalTheme();
    const motionFactor = useMotionFactor();
    const { t } = useI18n();
    const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

    const dragRef = useRef<DragRotation>({ y: 0, x: 0 });
    const activePointerId = useRef<number | null>(null);
    const lastPointerX = useRef<number | null>(null);
    const lastPointerY = useRef<number | null>(null);

    const palette = ACCENT_THREE_PALETTE[globalTheme.accent_preset] ?? ACCENT_THREE_PALETTE.cobalt;
    const coreColor = isDark ? palette.darkCore : palette.lightCore;
    const ringColor = isDark ? palette.darkGlow : palette.lightGlow;
    const labelColor = isDark ? palette.darkLabel : palette.lightLabel;

    const allow3d = isMobile
        ? globalTheme.enable_3d && globalTheme.enable_3d_mobile
        : globalTheme.enable_3d;
    const shouldRenderWebGL = hasWebGL && allow3d && motionFactor > 0 && quality !== 'low';

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (motionFactor <= 0) {
            return;
        }

        if (
            activePointerId.current === e.pointerId &&
            lastPointerX.current !== null &&
            lastPointerY.current !== null
        ) {
            const dx = e.clientX - lastPointerX.current;
            const dy = e.clientY - lastPointerY.current;
            dragRef.current.y += dx * 0.008;
            dragRef.current.x = THREE.MathUtils.clamp(
                dragRef.current.x + dy * 0.006,
                -0.65,
                0.65,
            );
        }

        const bounds = e.currentTarget.getBoundingClientRect();

        if (bounds.width > 0 && bounds.height > 0) {
            const normalizedX = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
            const normalizedY = ((e.clientY - bounds.top) / bounds.height) * 2 - 1;

            e.currentTarget.style.setProperty('--tilt-x', `${-normalizedY * 9}deg`);
            e.currentTarget.style.setProperty('--tilt-y', `${normalizedX * 12}deg`);
        }

        if (activePointerId.current === e.pointerId) {
            lastPointerX.current = e.clientX;
            lastPointerY.current = e.clientY;
        }
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (
            motionFactor <= 0 ||
            !e.isPrimary ||
            (e.pointerType === 'mouse' && e.button !== 0)
        ) {
            return;
        }

        activePointerId.current = e.pointerId;
        lastPointerX.current = e.clientX;
        lastPointerY.current = e.clientY;
    };

    const finishPointerInteraction = (e: React.PointerEvent<HTMLDivElement>) => {
        if (activePointerId.current !== e.pointerId) {
            return;
        }

        activePointerId.current = null;
        lastPointerX.current = null;
        lastPointerY.current = null;
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
        finishPointerInteraction(e);
        e.currentTarget.style.removeProperty('--tilt-x');
        e.currentTarget.style.removeProperty('--tilt-y');
    };

    const fallback = (
        <TechSphereFallback
            labels={labels}
            selectedLabel={selectedLabel}
            onSelect={(l) => setSelectedLabel((cur) => (cur === l ? null : l))}
            motionFactor={motionFactor}
        />
    );

    return (
        <div className={`space-y-3 ${className}`}>
            <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishPointerInteraction}
                onPointerCancel={finishPointerInteraction}
                onPointerLeave={handlePointerLeave}
                style={{ perspective: '900px' }}
                className={`relative w-full ${height} rounded-2xl border border-[#d6c9b2]/80 dark:border-[#27332b] bg-[#eae1cf]/35 dark:bg-[#111a15]/60 overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing`}
                role="group"
                aria-label={t('identity.techSphereAria')}
            >
                {!shouldRenderWebGL ? (
                    fallback
                ) : (
                    <WebGLErrorBoundary fallback={fallback}>
                        <Canvas
                            camera={{ position: [0, 0, 4.1], fov: 45 }}
                            dpr={QUALITY_DPR[quality]}
                            gl={{
                                antialias: QUALITY_ANTIALIAS[quality],
                                alpha: true,
                                powerPreference: quality === 'high' ? 'high-performance' : 'low-power',
                            }}
                            style={{ background: 'transparent', touchAction: 'pan-y' }}
                        >
                            <ambientLight intensity={isDark ? 0.65 : 0.9} />
                            <pointLight position={[5, 5, 5]} intensity={1.0} color={ringColor} />
                            <pointLight position={[-5, -3, 3]} intensity={0.65} color={coreColor} />

                            <Suspense fallback={null}>
                                <CoreSphere
                                    color={coreColor}
                                    glowColor={ringColor}
                                    detail={quality === 'high' ? 6 : 4}
                                    bloomIntensity={globalTheme.bloom_intensity}
                                    motionFactor={motionFactor}
                                    dragRef={dragRef}
                                />
                                <OrbitalRings
                                    color={ringColor}
                                    segments={quality === 'high' ? 64 : quality === 'medium' ? 40 : 28}
                                    bloomIntensity={globalTheme.bloom_intensity}
                                    motionFactor={motionFactor}
                                />
                                {motionFactor > 0 && (
                                    <Sparkles
                                        count={quality === 'high' ? 28 : 14}
                                        scale={4.2}
                                        size={1.6}
                                        speed={0.3 * motionFactor}
                                        opacity={0.6}
                                        color={ringColor}
                                    />
                                )}
                            </Suspense>

                            <Suspense fallback={null}>
                                {labels.map((label, i) => (
                                    <OrbitingLabel
                                        key={`${label}-${i}`}
                                        text={label}
                                        index={i}
                                        total={labels.length}
                                        radius={1.72}
                                        color={labelColor}
                                        activeColor={ringColor}
                                        isSelected={selectedLabel === label}
                                        motionFactor={motionFactor}
                                        onSelect={() => setSelectedLabel((cur) => (cur === label ? null : label))}
                                    />
                                ))}
                            </Suspense>

                            <AdaptiveBloom luminanceThreshold={0.45} />
                        </Canvas>
                    </WebGLErrorBoundary>
                )}

                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg bg-white/90 dark:bg-[#0c1410]/90 border border-[#d6c9b2] dark:border-[#27332b] text-[11px] font-mono text-[#5c574b] dark:text-[#a79e8b] whitespace-nowrap max-w-[calc(100%-1rem)] overflow-hidden text-ellipsis">
                        {selectedLabel
                            ? `${selectedLabel}`
                            : t('identity.techSphereInteractionHint')}
                </div>
            </div>

            {/* Tactile keyboard & touch pill index synchronized with the 3D scene */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
                {labels.map((label) => {
                    const active = selectedLabel === label;
                    return (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSelectedLabel((cur) => (cur === label ? null : label))}
                            className={`min-h-[44px] px-2.5 py-1 rounded-md text-xs font-mono transition-colors border ${
                                active
                                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] font-semibold'
                                    : 'bg-white dark:bg-[#111a15] text-[#5c574b] dark:text-[#a79e8b] border-[#d6c9b2] dark:border-[#27332b] hover:border-[var(--accent)]'
                            }`}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
