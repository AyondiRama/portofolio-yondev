import React, { useEffect, useState } from 'react';
import { useMotionFactor } from './MotionPreference';

/**
 * Top viewport GPU-composited scroll progress indicator driven smoothly via
 * requestAnimationFrame and themed with the active CSS `--accent` color.
 */
export function ScrollProgressBar() {
    const [progress, setProgress] = useState(0);
    const motionFactor = useMotionFactor();

    useEffect(() => {
        let rafId = 0;

        const update = () => {
            const doc = document.documentElement;
            const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
            const next = Math.min(1, Math.max(0, window.scrollY / maxScroll));
            setProgress(next);
            rafId = 0;
        };

        const onScroll = () => {
            if (!rafId) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (rafId) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    if (motionFactor === 0) {
        return null;
    }

    return (
        <div
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-transparent"
        >
            <div
                className="h-full bg-[var(--accent)] origin-left will-change-transform transition-transform duration-75"
                style={{ transform: `scaleX(${progress})` }}
            />
        </div>
    );
}
