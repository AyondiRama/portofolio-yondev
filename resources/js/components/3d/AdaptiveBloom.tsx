import React from 'react';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';

interface AdaptiveBloomProps {
    intensity?: number;
    luminanceThreshold?: number;
    luminanceSmoothing?: number;
    enabled?: boolean;
}

export function AdaptiveBloom({
    intensity,
    luminanceThreshold = 0.45,
    luminanceSmoothing = 0.4,
    enabled = true,
}: AdaptiveBloomProps) {
    const device = useDeviceCapability();
    const theme = useGlobalTheme();

    const resolvedIntensity = intensity ?? theme.bloom_intensity;

    if (!enabled || device.quality === 'low' || resolvedIntensity <= 0) {
        return null;
    }

    const scaledIntensity = device.quality === 'medium'
        ? resolvedIntensity * 0.6
        : resolvedIntensity;

    return (
        <EffectComposer multisampling={0}>
            <Bloom
                mipmapBlur
                intensity={scaledIntensity}
                luminanceThreshold={luminanceThreshold}
                luminanceSmoothing={luminanceSmoothing}
                radius={0.75}
            />
            <ToneMapping mode={ToneMappingMode.AGX} />
        </EffectComposer>
    );
}
