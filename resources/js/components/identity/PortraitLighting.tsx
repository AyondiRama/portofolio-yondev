import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PointerPosition } from '@/types/identity';

interface PortraitLightingProps {
    pointer: PointerPosition;
}

/**
 * Responsive 3D lighting system.
 * Reacts to pointer position to cast dynamic highlights across the portrait card.
 */
export function PortraitLighting({ pointer }: PortraitLightingProps) {
    const dynamicLightRef = useRef<THREE.PointLight>(null);

    useFrame((_, delta) => {
        if (dynamicLightRef.current) {
            // Smoothly move light position corresponding to pointer
            const targetX = pointer.x * 2.2;
            const targetY = -pointer.y * 2.2;
            dynamicLightRef.current.position.x = THREE.MathUtils.damp(
                dynamicLightRef.current.position.x,
                targetX,
                5,
                delta
            );
            dynamicLightRef.current.position.y = THREE.MathUtils.damp(
                dynamicLightRef.current.position.y,
                targetY,
                5,
                delta
            );
        }
    });

    return (
        <>
            {/* Ambient fill light */}
            <ambientLight intensity={1.1} color="#f8fafc" />

            {/* Key directional light */}
            <directionalLight
                position={[3, 4, 3.5]}
                intensity={1.2}
                color="#ffffff"
            />

            {/* Interactive cursor-tracking specular highlight */}
            <pointLight
                ref={dynamicLightRef}
                position={[0, 0, 2.2]}
                intensity={pointer.isHovering ? 3.5 : 1.8}
                distance={5}
                color="#a8853f"
            />

            {/* Subtle cool rim light from bottom-left for edge depth */}
            <directionalLight
                position={[-3, -2, -1]}
                intensity={0.6}
                color="#8a6a2f"
            />
        </>
    );
}
