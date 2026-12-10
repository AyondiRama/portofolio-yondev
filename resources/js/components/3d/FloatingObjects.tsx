import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { PointerPosition } from '@/types/identity';

interface FloatingObjectsProps {
    pointer: PointerPosition;
}

/**
 * FloatingObjects renders calibrated independent 3D elements in the spatial field
 * around the portrait to establish tangible depth and multi-layer parallax.
 */
export function FloatingObjects({ pointer }: FloatingObjectsProps) {
    const torusRef = useRef<THREE.Mesh>(null);
    const icosahedronRef = useRef<THREE.Group>(null);
    const glassChipRef = useRef<THREE.Mesh>(null);
    const particlesRef = useRef<THREE.InstancedMesh>(null);

    // Particle nodes positions
    const particleCount = 18;
    const particleData = useMemo(() => {
        const data = [];
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const radius = 2.2 + (i % 3) * 0.4;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * (radius * 0.75);
            const z = ((i % 5) - 2) * 0.35;
            const scale = 0.03 + (i % 4) * 0.015;
            data.push({ x, y, z, scale, baseAngle: angle, speed: 0.2 + (i % 3) * 0.1 });
        }
        return data;
    }, []);

    // Set initial instance matrices
    useMemo(() => {
        const dummy = new THREE.Object3D();
        return { dummy };
    }, []);

    useFrame((state, delta) => {
        const time = state.clock.getElapsedTime();

        // 1. Orbital Torus Ring dual-axis rotation
        if (torusRef.current) {
            torusRef.current.rotation.x += delta * 0.4;
            torusRef.current.rotation.y += delta * 0.55;
            // Subtle pointer parallax offset
            torusRef.current.position.x = 1.9 + pointer.x * 0.2;
            torusRef.current.position.y = 1.3 - pointer.y * 0.2;
        }

        // 2. Wireframe Tech Icosahedron rotation
        if (icosahedronRef.current) {
            icosahedronRef.current.rotation.x += delta * 0.3;
            icosahedronRef.current.rotation.z += delta * 0.4;
            icosahedronRef.current.position.x = -1.9 + pointer.x * 0.25;
            icosahedronRef.current.position.y = -1.2 - pointer.y * 0.25;
        }

        // 3. Floating Glass Data Chip
        if (glassChipRef.current) {
            glassChipRef.current.rotation.y = Math.sin(time * 0.8) * 0.3;
            glassChipRef.current.position.y = 1.4 + Math.sin(time * 1.2) * 0.08;
        }

        // 4. Orbiting Constellation Particles
        if (particlesRef.current) {
            const dummy = new THREE.Object3D();
            particleData.forEach((p, i) => {
                const currentAngle = p.baseAngle + time * p.speed * 0.3;
                const r = 2.4 + Math.sin(time * 0.5 + i) * 0.2;
                const x = Math.cos(currentAngle) * r + pointer.x * 0.15;
                const y = Math.sin(currentAngle) * (r * 0.75) - pointer.y * 0.15;
                const z = p.z + Math.sin(time + i) * 0.1;

                dummy.position.set(x, y, z);
                dummy.scale.setScalar(p.scale);
                dummy.updateMatrix();
                particlesRef.current?.setMatrixAt(i, dummy.matrix);
            });
            particlesRef.current.instanceMatrix.needsUpdate = true;
        }
    });

    return (
        <group>
            {/* 1. Upper-Right Metallic Orbital Torus Ring */}
            <Float speed={2.5} rotationIntensity={0.3} floatIntensity={0.3}>
                <mesh ref={torusRef} position={[1.9, 1.3, 0.4]}>
                    <torusGeometry args={[0.38, 0.035, 16, 48]} />
                    <meshStandardMaterial
                        color="#a8853f"
                        roughness={0.15}
                        metalness={0.9}
                    />
                </mesh>
            </Float>

            {/* 2. Lower-Left Tech Icosahedron Cage */}
            <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.35}>
                <group ref={icosahedronRef} position={[-1.9, -1.2, 0.5]}>
                    {/* Inner glowing core */}
                    <mesh>
                        <icosahedronGeometry args={[0.22, 0]} />
                        <meshStandardMaterial
                            color="#3e3320"
                            roughness={0.3}
                            metalness={0.7}
                            wireframe={false}
                        />
                    </mesh>
                    {/* Outer wireframe lattice */}
                    <mesh>
                        <icosahedronGeometry args={[0.32, 1]} />
                        <meshBasicMaterial color="#c0a05e" wireframe={true} />
                    </mesh>
                </group>
            </Float>

            {/* 3. Upper-Left Translucent Glass Data Chip */}
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.25}>
                <mesh ref={glassChipRef} position={[-1.8, 1.4, -0.15]}>
                    <boxGeometry args={[0.45, 0.25, 0.02]} />
                    <meshPhysicalMaterial
                        color="#d6bc80"
                        transparent
                        opacity={0.35}
                        roughness={0.1}
                        transmission={0.85}
                        thickness={0.05}
                    />
                </mesh>
            </Float>

            {/* 4. Instanced Orbital Metallic Particles */}
            <instancedMesh
                ref={particlesRef}
                args={[undefined, undefined, particleCount]}
            >
                <sphereGeometry args={[1, 12, 12]} />
                <meshStandardMaterial
                    color="#ddcdae"
                    metalness={0.95}
                    roughness={0.1}
                />
            </instancedMesh>
        </group>
    );
}
