import React, { useState, useRef, lazy, Suspense } from 'react';
import { InteractivePortraitProps, IdentityProfileData } from '@/types/identity';
import { usePointerPosition } from '@/hooks/usePointerPosition';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { SceneFallback } from '@/components/3d/SceneFallback';
import { WebGLErrorBoundary } from '@/components/3d/WebGLErrorBoundary';
import { IdentityLabel } from './IdentityLabel';
import { IdentityDetailPanel } from './IdentityDetailPanel';
import { useI18n } from '@/lib/i18n';
import { useMotionFactor } from '@/components/motion';

const IdentityScene = lazy(() =>
    import('@/components/3d/IdentityScene').then((m) => ({ default: m.IdentityScene })),
);

export function InteractivePortrait({
    imageSrc = '/images/ayondev.jpeg',
    altText,
    profileData,
    className = '',
    onPortraitClick,
}: InteractivePortraitProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const { t } = useI18n();

    // Smooth fluid pointer tracking with damping
    const pointer = usePointerPosition(containerRef, {
        sensitivity: 1.0,
        damping: 0.12,
    });

    // Hardware and accessibility capability detection
    const device = useDeviceCapability();
    const globalTheme = useGlobalTheme();
    const motionFactor = useMotionFactor();

    // Default identity metadata
    const fallbackName = t('public.home.profileFallback.name');
    const resolvedAltText = altText ?? t('public.home.portraitAlt', { name: fallbackName });
    const activeProfile: IdentityProfileData = profileData || {
        name: fallbackName,
        brand: 'AYONDEV',
        title: t('public.home.profileFallback.title'),
        headline: t('public.home.profileFallback.headline'),
        bioShort: t('public.home.profileFallback.bioShort'),
        imageSrc,
        location: 'Indonesia',
        contactEmail: 'contact@ayondev.com',
        yearsOfExperience: 6,
        isAvailableForHire: true,
    };

    const handleOpenDetail = () => {
        if (onPortraitClick) {
            onPortraitClick();
        } else {
            setIsDetailOpen(true);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenDetail();
        }
    };

    // Render real WebGL 3D across desktop, tablet, and mobile when enabled in Customizer
    const allow3dOnDevice = device.isMobile
        ? globalTheme.enable_3d && globalTheme.enable_3d_mobile
        : globalTheme.enable_3d;
    const shouldUseWebGL =
        device.hasWebGL && allow3dOnDevice && motionFactor > 0 && device.quality !== 'low';

    return (
        <section
            ref={containerRef}
            className={`relative flex flex-col items-center justify-center w-full ${className}`}
            aria-label={t('identity.portraitSectionAria')}
        >
            {/* Interactive 3D Canvas Stage */}
            <div
                role="button"
                tabIndex={0}
                onClick={handleOpenDetail}
                onKeyDown={handleKeyDown}
                aria-haspopup="dialog"
                aria-expanded={isDetailOpen}
                aria-label={t('identity.portraitOpenAria', { portrait: resolvedAltText })}
                className="relative w-full h-[380px] sm:h-[480px] lg:h-[580px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-2xl cursor-pointer touch-pan-y"
            >
                {shouldUseWebGL ? (
                    <WebGLErrorBoundary
                        fallback={
                            <SceneFallback
                                imageSrc={imageSrc}
                                altText={resolvedAltText}
                                pointer={pointer}
                            />
                        }
                    >
                        <div className="relative w-full h-full">
                            <Suspense
                                fallback={
                                    <SceneFallback
                                        imageSrc={imageSrc}
                                        altText={resolvedAltText}
                                        pointer={pointer}
                                    />
                                }
                            >
                                <IdentityScene
                                    imageSrc={imageSrc}
                                    pointer={pointer}
                                    devicePixelRatio={device.devicePixelRatio}
                                    quality={device.quality}
                                    onClick={handleOpenDetail}
                                />
                            </Suspense>
                        </div>
                    </WebGLErrorBoundary>
                ) : (
                    <SceneFallback
                        imageSrc={imageSrc}
                        altText={resolvedAltText}
                        pointer={pointer}
                    />
                )}

                <div className="portrait-identity-slot">
                    <IdentityLabel isHovering={pointer.isHovering} />
                </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono text-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8a6a2f] dark:bg-[#d6bc80] shrink-0" aria-hidden="true" />
                <span>{t('identity.portraitInteractionHint')}</span>
            </div>

            {/* Modal Detail Panel on Click */}
            <IdentityDetailPanel
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                profileData={activeProfile}
            />
        </section>
    );
}
