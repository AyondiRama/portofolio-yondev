import React, { Suspense, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { CameraController } from './CameraController';
import { LightingRig } from './LightingRig';
import { PortraitObject } from './PortraitObject';
import { FloatingObjects } from './FloatingObjects';
import { AdaptiveBloom } from './AdaptiveBloom';
import { PointerPosition, QualityTier } from '@/types/identity';
import { QUALITY_ANTIALIAS, QUALITY_DPR } from '@/lib/quality';
import { useTheme } from '@/hooks/useTheme';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { ACCENT_THREE_PALETTE } from '@/lib/customizations';
import { useMotionFactor } from '@/components/motion';

interface IdentitySceneProps {
    imageSrc: string;
    pointer: PointerPosition;
    devicePixelRatio?: number;
    quality?: QualityTier;
    onClick?: () => void;
}

function EmissiveAccentHalo({
    color,
    bloomIntensity,
    pointer,
}: {
    color: string;
    bloomIntensity: number;
    pointer: PointerPosition;
}) {
    const groupRef = useRef<THREE.Group>(null);
    const outerRingRef = useRef<THREE.Mesh>(null);
    const motionFactor = useMotionFactor();

    useFrame((state, delta) => {
        if (!groupRef.current || motionFactor === 0) return;
        const time = state.clock.getElapsedTime();
        groupRef.current.rotation.z += delta * 0.14 * motionFactor;
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
            groupRef.current.rotation.x,
            pointer.y * 0.18 + Math.sin(time * 0.6) * 0.05,
            0.06,
        );
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
            groupRef.current.rotation.y,
            pointer.x * 0.22,
            0.06,
        );
        if (outerRingRef.current) {
            outerRingRef.current.rotation.z -= delta * 0.24 * motionFactor;
        }
    });

    return (
        <group ref={groupRef} position={[0, 0, -0.55]}>
            <mesh>
                <torusGeometry args={[1.65, 0.014, 12, 72]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.6 + bloomIntensity * 1.1}
                    roughness={0.25}
                    metalness={0.8}
                    transparent
                    opacity={0.75}
                />
            </mesh>
            <mesh ref={outerRingRef} rotation={[Math.PI / 5, Math.PI / 7, 0]}>
                <torusGeometry args={[1.95, 0.008, 8, 72]} />
                <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.45 + bloomIntensity * 0.9}
                    transparent
                    opacity={0.5}
                />
            </mesh>
        </group>
    );
}

/**
 * IdentityScene orchestrates the focal Hero 3D WebGL stage with adaptive Bloom,
 * accent-tinted emissive rings, touch/pointer parallax, and clean GPU disposal.
 */
export function IdentityScene({
    imageSrc,
    pointer,
    devicePixelRatio = 1.5,
    quality = 'medium',
    onClick,
}: IdentitySceneProps) {
    const { isDark } = useTheme();
    const globalTheme = useGlobalTheme();
    const motionFactor = useMotionFactor();
    const palette = ACCENT_THREE_PALETTE[globalTheme.accent_preset] ?? ACCENT_THREE_PALETTE.cobalt;
    const accentGlow = isDark ? palette.darkGlow : palette.lightGlow;

    const maxDpr = Math.min(devicePixelRatio, QUALITY_DPR[quality][1]);
    const sparkleCount = quality === 'high' ? 36 : quality === 'medium' ? 20 : 6;

    return (
        <Canvas
            camera={{ position: [0, 0, 4.6], fov: 45 }}
            dpr={[QUALITY_DPR[quality][0], maxDpr]}
            gl={{
                antialias: QUALITY_ANTIALIAS[quality],
                alpha: true,
                powerPreference: quality === 'high' ? 'high-performance' : 'default',
            }}
            onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
            }}
            className="w-full h-full"
            style={{ pointerEvents: 'auto', touchAction: 'pan-y' }}
        >
            <CameraController pointer={pointer} enabled={motionFactor > 0} />
            <LightingRig pointer={pointer} />
            <pointLight
                position={[pointer.x * 2.2, pointer.y * 2.2, 3]}
                intensity={isDark ? 1.15 : 0.7}
                color={accentGlow}
                distance={8}
            />

            <Suspense fallback={null}>
                <PortraitObject
                    imageSrc={imageSrc}
                    pointer={pointer}
                    onClick={onClick}
                />

                <EmissiveAccentHalo
                    color={accentGlow}
                    bloomIntensity={globalTheme.bloom_intensity}
                    pointer={pointer}
                />

                <FloatingObjects pointer={pointer} />

                {motionFactor > 0 && (
                    <Sparkles
                        count={sparkleCount}
                        scale={[4.5, 4.5, 2.5]}
                        size={quality === 'high' ? 2.4 : 1.8}
                        speed={0.35 * motionFactor}
                        opacity={isDark ? 0.75 : 0.45}
                        color={accentGlow}
                    />
                )}

                {quality !== 'low' && (
                    <ContactShadows
                        position={[0, -2.1, 0]}
                        opacity={0.65}
                        scale={6.5}
                        blur={2.4}
                        far={4.0}
                        color="#020617"
                    />
                )}
            </Suspense>

            <AdaptiveBloom luminanceThreshold={0.5} />
        </Canvas>
    );
}
