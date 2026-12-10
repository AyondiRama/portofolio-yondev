import { useGlobalTheme } from '@/components/customizer/CustomizationProvider';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { useMotionFactor } from './MotionPreference';

/**
 * Adds lightweight, always-on CSS 3D motion behind public pages.
 * CSS transforms keep the ambient details available without WebGL.
 */
export function AmbientMotionLayer() {
    const theme = useGlobalTheme();
    const { isMobile } = useDeviceCapability();
    const motionFactor = useMotionFactor();
    const isEnabled = theme.enable_3d && (!isMobile || theme.enable_3d_mobile) && motionFactor > 0;

    if (!isEnabled) {
        return null;
    }

    return (
        <div className="site-motion-layer" aria-hidden="true">
            <div className="site-motion-glow site-motion-glow--upper" />
            <div className="site-motion-glow site-motion-glow--lower" />
            <div className="site-motion-orbit">
                <span />
            </div>
            <div className="site-motion-cube site-motion-cube--upper">
                <span className="site-motion-cube__face site-motion-cube__face--front" />
                <span className="site-motion-cube__face site-motion-cube__face--side" />
                <span className="site-motion-cube__face site-motion-cube__face--top" />
            </div>
            <div className="site-motion-cube site-motion-cube--lower">
                <span className="site-motion-cube__face site-motion-cube__face--front" />
                <span className="site-motion-cube__face site-motion-cube__face--side" />
                <span className="site-motion-cube__face site-motion-cube__face--top" />
            </div>
        </div>
    );
}
