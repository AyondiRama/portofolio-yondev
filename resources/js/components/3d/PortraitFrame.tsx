import React, { useMemo } from 'react';
import * as THREE from 'three';

interface PortraitFrameProps {
    width: number;
    height: number;
    depth?: number;
    thickness?: number;
}

/**
 * PortraitFrame renders real 3D beveled frame geometry around the portrait,
 * creating tangible physical presence with dark graphite metallic material.
 */
export function PortraitFrame({
    width,
    height,
    depth = 0.08,
    thickness = 0.08,
}: PortraitFrameProps) {
    // Generate extruded beveled frame shape
    const frameGeometry = useMemo(() => {
        const outerW = width + thickness * 2;
        const outerH = height + thickness * 2;

        const shape = new THREE.Shape();
        // Outer rectangle
        shape.moveTo(-outerW / 2, -outerH / 2);
        shape.lineTo(outerW / 2, -outerH / 2);
        shape.lineTo(outerW / 2, outerH / 2);
        shape.lineTo(-outerW / 2, outerH / 2);
        shape.closePath();

        // Inner cut-out hole
        const hole = new THREE.Path();
        hole.moveTo(-width / 2, -height / 2);
        hole.lineTo(width / 2, -height / 2);
        hole.lineTo(width / 2, height / 2);
        hole.lineTo(-width / 2, height / 2);
        hole.closePath();

        shape.holes.push(hole);

        return new THREE.ExtrudeGeometry(shape, {
            depth: depth,
            bevelEnabled: true,
            bevelSegments: 3,
            steps: 1,
            bevelSize: 0.02,
            bevelThickness: 0.02,
        });
    }, [width, height, depth, thickness]);

    return (
        <group position={[0, 0, -depth / 2]}>
            {/* Extruded Metallic Frame */}
            <mesh geometry={frameGeometry}>
                <meshStandardMaterial
                    color="#0f172a"
                    roughness={0.25}
                    metalness={0.85}
                />
            </mesh>

            {/* Inner Border Rim Glow Line */}
            <mesh position={[0, 0, depth + 0.005]}>
                <ringGeometry args={[width / 2, width / 2 + 0.015, 4]} />
                <meshBasicMaterial color="#a8853f" transparent opacity={0.6} />
            </mesh>

            {/* Micro Tech Corner Pins */}
            {[-width / 2, width / 2].map((x, i) =>
                [-height / 2, height / 2].map((y, j) => (
                    <mesh key={`${i}-${j}`} position={[x, y, depth + 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.025, 0.025, 0.02, 12]} />
                        <meshStandardMaterial color="#c0a05e" metalness={0.9} roughness={0.1} />
                    </mesh>
                ))
            )}
        </group>
    );
}
