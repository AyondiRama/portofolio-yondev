import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture, Float } from '@react-three/drei';
import * as THREE from 'three';
import { PointerPosition } from '@/types/identity';
import { PortraitFrame } from './PortraitFrame';
import { CARD_TILT_LIMITS } from '@/lib/animation-config';

interface PortraitObjectProps {
    imageSrc: string;
    pointer: PointerPosition;
    onClick?: () => void;
}

/**
 * PortraitObject creates a physical 3D identity anchor with real extruded frame geometry,
 * authentic photo mapping, multi-layer optical depth, and organic weightless floating.
 */
export function PortraitObject({ imageSrc, pointer, onClick }: PortraitObjectProps) {
    const tiltGroupRef = useRef<THREE.Group>(null);

    // Load authentic source image texture
    const texture = useTexture(imageSrc);
    useMemo(() => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
    }, [texture]);

    // Dimensions matching original 960x1280 (3:4 ratio)
    const cardWidth = 2.4;
    const cardHeight = 3.2;

    useFrame((_, delta) => {
        if (!tiltGroupRef.current) return;

        // Controlled rotation limits: X max 14°, Y max 18°
        const maxRadX = (CARD_TILT_LIMITS.maxRotationX * Math.PI) / 180;
        const maxRadY = (CARD_TILT_LIMITS.maxRotationY * Math.PI) / 180;

        const targetRotY = pointer.x * maxRadY;
        const targetRotX = -pointer.y * maxRadX;
        const targetPosZ = pointer.isHovering ? 0.25 : 0;
        const targetScale = pointer.isHovering ? 1.03 : 1.0;

        // Fluid damping on orientation and scale
        tiltGroupRef.current.rotation.y = THREE.MathUtils.damp(
            tiltGroupRef.current.rotation.y,
            targetRotY,
            5.5,
            delta
        );
        tiltGroupRef.current.rotation.x = THREE.MathUtils.damp(
            tiltGroupRef.current.rotation.x,
            targetRotX,
            5.5,
            delta
        );
        tiltGroupRef.current.position.z = THREE.MathUtils.damp(
            tiltGroupRef.current.position.z,
            targetPosZ,
            4.0,
            delta
        );

        const currentScale = tiltGroupRef.current.scale.x;
        const newScale = THREE.MathUtils.damp(currentScale, targetScale, 4.0, delta);
        tiltGroupRef.current.scale.set(newScale, newScale, newScale);
    });

    return (
        <Float speed={2.0} rotationIntensity={0.12} floatIntensity={0.2}>
            <group ref={tiltGroupRef} onClick={onClick}>
                {/* 1. Real Extruded Beveled 3D Frame */}
                <PortraitFrame
                    width={cardWidth}
                    height={cardHeight}
                    depth={0.08}
                    thickness={0.07}
                />

                {/* 2. Structural Backplate Chassis */}
                <mesh position={[0, 0, -0.045]}>
                    <boxGeometry args={[cardWidth + 0.1, cardHeight + 0.1, 0.03]} />
                    <meshStandardMaterial
                        color="#030712"
                        roughness={0.5}
                        metalness={0.7}
                    />
                </mesh>

                {/* 3. Main Photographic Texture Plane (Exact Authentic Face) */}
                <mesh position={[0, 0, 0.005]}>
                    <planeGeometry args={[cardWidth, cardHeight]} />
                    <meshStandardMaterial
                        map={texture}
                        roughness={0.28}
                        metalness={0.08}
                        toneMapped={true}
                    />
                </mesh>

                {/* 4. Front Clear Protective Anti-Reflective Optical Glass Plane */}
                <mesh position={[0, 0, 0.025]}>
                    <planeGeometry args={[cardWidth, cardHeight]} />
                    <meshPhysicalMaterial
                        transparent
                        opacity={0.16}
                        roughness={0.04}
                        transmission={0.92}
                        thickness={0.08}
                        color="#ffffff"
                    />
                </mesh>

                {/* Subtle Cobalt sheen plane */}
                <mesh position={[0, 0, 0.035]}>
                    <planeGeometry args={[cardWidth, cardHeight]} />
                    <meshBasicMaterial
                        color="#a8853f"
                        transparent
                        opacity={pointer.isHovering ? 0.04 : 0.015}
                    />
                </mesh>
            </group>
        </Float>
    );
}
