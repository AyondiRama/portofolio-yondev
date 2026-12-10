import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { PointerPosition } from '@/types/identity';
import { CARD_TILT_LIMITS } from '@/lib/animation-config';

interface PortraitMeshProps {
    imageSrc: string;
    pointer: PointerPosition;
    onClick?: () => void;
}

export function PortraitMesh({ imageSrc, pointer, onClick }: PortraitMeshProps) {
    const groupRef = useRef<THREE.Group>(null);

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
        if (!groupRef.current) return;

        // Smooth damping interpolation (lerp)
        const maxRadX = (CARD_TILT_LIMITS.maxRotationX * Math.PI) / 180;
        const maxRadY = (CARD_TILT_LIMITS.maxRotationY * Math.PI) / 180;

        const targetRotY = pointer.x * maxRadY;
        const targetRotX = -pointer.y * maxRadX;
        const targetPosZ = pointer.isHovering ? 0.2 : 0;
        const targetScale = pointer.isHovering ? CARD_TILT_LIMITS.scaleOnHover : 1.0;

        groupRef.current.rotation.y = THREE.MathUtils.damp(
            groupRef.current.rotation.y,
            targetRotY,
            5,
            delta
        );
        groupRef.current.rotation.x = THREE.MathUtils.damp(
            groupRef.current.rotation.x,
            targetRotX,
            5,
            delta
        );
        groupRef.current.position.z = THREE.MathUtils.damp(
            groupRef.current.position.z,
            targetPosZ,
            4,
            delta
        );

        const currentScale = groupRef.current.scale.x;
        const newScale = THREE.MathUtils.damp(currentScale, targetScale, 4, delta);
        groupRef.current.scale.set(newScale, newScale, newScale);
    });

    return (
        <group ref={groupRef} onClick={onClick}>
            {/* Back Bezel / Metallic Frame Plate (Depth Layer 1) */}
            <mesh position={[0, 0, -0.04]}>
                <boxGeometry args={[cardWidth + 0.12, cardHeight + 0.12, 0.05]} />
                <meshStandardMaterial
                    color="#090d16"
                    roughness={0.4}
                    metalness={0.8}
                />
            </mesh>

            {/* Inner Dark Rim */}
            <mesh position={[0, 0, -0.015]}>
                <planeGeometry args={[cardWidth + 0.04, cardHeight + 0.04]} />
                <meshBasicMaterial color="#3e3320" />
            </mesh>

            {/* Main Portrait Plane: Authentic Photographic Reproduction */}
            <mesh position={[0, 0, 0.01]}>
                <planeGeometry args={[cardWidth, cardHeight]} />
                <meshStandardMaterial
                    map={texture}
                    roughness={0.3}
                    metalness={0.1}
                    toneMapped={true}
                />
            </mesh>

            {/* Glass Surface Reflection Coat */}
            <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[cardWidth, cardHeight]} />
                <meshPhysicalMaterial
                    transparent
                    opacity={0.12}
                    roughness={0.05}
                    transmission={0.9}
                    thickness={0.1}
                    color="#ffffff"
                />
            </mesh>

            {/* Corner Accents */}
            {[-cardWidth / 2, cardWidth / 2].map((x, i) =>
                [-cardHeight / 2, cardHeight / 2].map((y, j) => (
                    <mesh key={`${i}-${j}`} position={[x, y, 0.05]}>
                        <boxGeometry args={[0.08, 0.08, 0.02]} />
                        <meshBasicMaterial color="#a8853f" />
                    </mesh>
                ))
            )}
        </group>
    );
}
