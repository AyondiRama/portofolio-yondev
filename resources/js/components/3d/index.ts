export { IdentityScene } from './IdentityScene';
export { PortraitObject } from './PortraitObject';
export { PortraitFrame } from './PortraitFrame';
export { FloatingObjects } from './FloatingObjects';
export { LightingRig } from './LightingRig';
export { CameraController } from './CameraController';
export { SceneFallback } from './SceneFallback';

// Heavy 3D scene components: import directly from their files for code-splitting.
// Do NOT re-export here to preserve lazy() dynamic import chunking.
// Use: import('@/components/3d/BackgroundParticles')
// Use: import('@/components/3d/TechSphere')
// Use: import('@/components/3d/AnimatedGrid')
// Use: import('@/components/3d/FloatingCubes')
// Use: import('@/components/3d/CredentialLattice')
