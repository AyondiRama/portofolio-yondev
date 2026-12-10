import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PortraitMesh } from './PortraitMesh';
import { PortraitLighting } from './PortraitLighting';
import { PointerPosition } from '@/types/identity';

interface PortraitSceneProps {
    imageSrc: string;
    pointer: PointerPosition;
    devicePixelRatio?: number;
    onClick?: () => void;
}

export function PortraitScene({
    imageSrc,
    pointer,
    devicePixelRatio = 1.5,
    onClick,
}: PortraitSceneProps) {
    return (
        <Canvas
            camera={{ position: [0, 0, 4.2], fov: 45 }}
            dpr={[1, Math.min(devicePixelRatio, 2)]}
            gl={{
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            }}
            className="w-full h-full cursor-pointer"
            style={{ pointerEvents: 'auto' }}
        >
            <PortraitLighting pointer={pointer} />
            <Suspense fallback={null}>
                <PortraitMesh
                    imageSrc={imageSrc}
                    pointer={pointer}
                    onClick={onClick}
                />
            </Suspense>
        </Canvas>
    );
}
