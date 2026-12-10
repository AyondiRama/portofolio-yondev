export interface PointerPosition {
    /** Normalized X coordinate between -1 (left) and 1 (right) */
    x: number;
    /** Normalized Y coordinate between -1 (top) and 1 (bottom) */
    y: number;
    /** Raw client X in pixels */
    clientX: number;
    /** Raw client Y in pixels */
    clientY: number;
    /** Whether pointer is actively hovering over target container */
    isHovering: boolean;
}

export interface IdentityProfileData {
    name: string;
    brand: string;
    title: string;
    headline: string;
    bioShort: string;
    bioFull?: string;
    location?: string;
    contactEmail?: string;
    yearsOfExperience?: number;
    isAvailableForHire?: boolean;
    imageSrc: string;
    resumeUrl?: string | null;
    socialLinks?: Array<{
        platform: string;
        url: string;
        iconName?: string;
    }>;
}

export interface InteractivePortraitProps {
    imageSrc?: string;
    altText?: string;
    profileData?: IdentityProfileData;
    className?: string;
    onPortraitClick?: () => void;
}

/**
 * Rendering budget for animated surfaces. Low-tier 3D scenes can use a
 * non-WebGL fallback while other effects scale their workload.
 */
export type QualityTier = 'high' | 'medium' | 'low';

export interface DeviceCapability {
    hasWebGL: boolean;
    isMobile: boolean;
    isTouchDevice: boolean;
    prefersReducedMotion: boolean;
    devicePixelRatio: number;
    quality: QualityTier;
}
