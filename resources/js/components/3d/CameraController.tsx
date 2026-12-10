import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PointerPosition } from '@/types/identity';

interface CameraControllerProps {
    pointer: PointerPosition;
    enabled?: boolean;
}

/**
 * CameraController dynamically shifts camera position and lookAt point
 * based on pointer coordinates to create authentic multi-plane parallax depth.
 */
export function CameraController({ pointer, enabled = true }: CameraControllerProps) {
    const { camera } = useThree();
    const targetPos = useRef(new THREE.Vector3(0, 0, 4.6));
    const lookAtPos = useRef(new THREE.Vector3(0, 0, 0));

    useFrame((_, delta) => {
        if (!enabled) return;

        // Subtle camera orbit shift: max 0.4 units X, max 0.3 units Y
        const targetX = pointer.x * 0.45;
        const targetY = -pointer.y * 0.35;
        const targetZ = pointer.isHovering ? 4.3 : 4.6;

        targetPos.current.set(targetX, targetY, targetZ);
        lookAtPos.current.set(pointer.x * 0.1, -pointer.y * 0.1, 0);

        // Smooth damping interpolation (lambda = 4.5)
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.current.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.current.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.current.z, 3.5, delta);

        camera.lookAt(lookAtPos.current);
    });

    return null;
}
