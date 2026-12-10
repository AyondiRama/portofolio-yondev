import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

/**
 * Initialize silky smooth scrolling synchronized with GSAP ScrollTrigger.
 * Cleans up prior ticker listeners before attaching a new loop to prevent leaks.
 */
export function initSmoothScroll(enabled = true): Lenis | null {
    if (typeof window === 'undefined') return null;

    if (!enabled) {
        destroySmoothScroll();
        return null;
    }

    if (lenisInstance) return lenisInstance;

    lenisInstance = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.35,
    });

    lenisInstance.on('scroll', ScrollTrigger.update);

    tickerCallback = (time: number) => {
        lenisInstance?.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return lenisInstance;
}

export function destroySmoothScroll(): void {
    if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
        tickerCallback = null;
    }
    if (lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
    }
}

export function getLenisInstance(): Lenis | null {
    return lenisInstance;
}
