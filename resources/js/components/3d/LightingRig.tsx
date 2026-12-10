import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PointerPosition } from '@/types/identity';

interface LightingRigProps {
    pointer: PointerPosition;
}

/**
 * Multi-source lighting rig designed for photographic specular highlights,
 * rim depth separation, and ambient atmospheric fill.
 */
export function LightingRig({ pointer }: LightingRigProps) {
    const interactiveLightRef = useRef<THREE.PointLight>(null);

    useFrame((_, delta) => {
        if (interactiveLightRef.current) {
            // Interactive light sweeps across the surface with cursor movement
            const targetX = pointer.x * 2.8;
            const targetY = -pointer.y * 2.5;
            interactiveLightRef.current.position.x = THREE.MathUtils.damp(
                interactiveLightRef.current.position.x,
                targetX,
                5,
                delta
            );
            interactiveLightRef.current.position.y = THREE.MathUtils.damp(
                interactiveLightRef.current.position.y,
                targetY,
                5,
                delta
            );
        }
    });

    return (
        <group>
            {/* Soft global ambient fill */}
            <ambientLight intensity={1.2} color="#f8fafc" />

            {/* Key directional light from upper right with warm-neutral tone */}
            <directionalLight
                position={[4, 5, 4]}
                intensity={1.4}
                color="#ffffff"
            />

            {/* Fill directional light from left with cool graphite tone */}
            <directionalLight
                position={[-4, 2, 3]}
                intensity={0.6}
                color="#94a3b8"
            />

            {/* Interactive cursor-tracking point light creating dynamic specular sweeps */}
            <pointLight
                ref={interactiveLightRef}
                position={[0, 0, 2.5]}
                intensity={pointer.isHovering ? 4.2 : 2.0}
                distance={6.5}
                color="#a8853f"
            />

            {/* Cool electric indigo rim light from rear-bottom for silhouette depth */}
            <directionalLight
                position={[-2.5, -3, -2]}
                intensity={0.9}
                color="#8a6a2f"
            />
        </group>
    );
}
