import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionFactor } from './MotionPreference';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
    children: React.ReactNode;
    className?: string;
    direction?: 'up' | 'down' | 'left' | 'right';
    delay?: number;
    duration?: number;
}

export function ScrollReveal({
    children,
    className = '',
    direction = 'up',
    delay = 0,
    duration = 0.6,
}: ScrollRevealProps) {
    const elementRef = useRef<HTMLDivElement>(null);
    const motionFactor = useMotionFactor();

    useEffect(() => {
        const el = elementRef.current;
        if (!el) return;

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const settle = () => gsap.set(el, { opacity: 1, x: 0, y: 0 });

        if (motionFactor === 0) {
            settle();
            return;
        }

        const offsetMap = {
            up: { y: 24, x: 0 },
            down: { y: -24, x: 0 },
            left: { x: 24, y: 0 },
            right: { x: -24, y: 0 },
        };

        const { x, y } = offsetMap[direction];
        const multiplier = prefersReducedMotion ? Math.min(motionFactor, 0.5) : motionFactor;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                el,
                { opacity: 0, x: x * multiplier, y: y * multiplier },
                {
                    opacity: 1,
                    x: 0,
                    y: 0,
                    duration: duration * Math.max(multiplier, 0.4),
                    delay,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 90%',
                        toggleActions: 'play none none none',
                    },
                },
            );
        });

        return () => ctx.revert();
    }, [direction, delay, duration, motionFactor]);

    return (
        <div ref={elementRef} className={className}>
            {children}
        </div>
    );
}
