import { useState, useEffect, useRef, RefObject } from 'react';
import { PointerPosition } from '@/types/identity';

interface UsePointerPositionOptions {
    sensitivity?: number;
    damping?: number;
    resetOnLeave?: boolean;
}

const DEFAULT_POINTER: PointerPosition = {
    x: 0,
    y: 0,
    clientX: 0,
    clientY: 0,
    isHovering: false,
};

/**
 * Tracks smoothed pointer AND touch coordinates inside a target container.
 * Uses passive touch listeners so mobile vertical scrolling stays uninterrupted
 * while still giving 3D scenes responsive touch tilt and hover parallax.
 */
export function usePointerPosition(
    containerRef: RefObject<HTMLElement | null>,
    options: UsePointerPositionOptions = {},
): PointerPosition {
    const { sensitivity = 1.0, damping = 0.1, resetOnLeave = true } = options;

    const [pointer, setPointer] = useState<PointerPosition>(DEFAULT_POINTER);
    const targetRef = useRef({ x: 0, y: 0, clientX: 0, clientY: 0, isHovering: false });
    const currentRef = useRef({ x: 0, y: 0 });
    const currentIsHoveringRef = useRef(false);
    const rafRef = useRef<number | null>(null);

    useEffect(() => {
        const element = containerRef.current;
        if (!element) return;

        const tick = () => {
            const dx = targetRef.current.x - currentRef.current.x;
            const dy = targetRef.current.y - currentRef.current.y;
            const dampingFactor = Math.max(0, Math.min(1, damping));

            const nextX = dampingFactor === 0 ? targetRef.current.x : currentRef.current.x + dx * dampingFactor;
            const nextY = dampingFactor === 0 ? targetRef.current.y : currentRef.current.y + dy * dampingFactor;
            const hasPositionChanged = Math.abs(nextX - currentRef.current.x) > 0.001
                || Math.abs(nextY - currentRef.current.y) > 0.001;

            currentRef.current.x = nextX;
            currentRef.current.y = nextY;

            if (hasPositionChanged || currentIsHoveringRef.current !== targetRef.current.isHovering) {
                setPointer({
                    x: nextX,
                    y: nextY,
                    clientX: targetRef.current.clientX,
                    clientY: targetRef.current.clientY,
                    isHovering: targetRef.current.isHovering,
                });
            }

            currentIsHoveringRef.current = targetRef.current.isHovering;

            if (Math.abs(targetRef.current.x - nextX) > 0.001 || Math.abs(targetRef.current.y - nextY) > 0.001) {
                rafRef.current = window.requestAnimationFrame(tick);
            } else {
                rafRef.current = null;
            }
        };

        const scheduleTick = () => {
            if (rafRef.current === null) {
                rafRef.current = window.requestAnimationFrame(tick);
            }
        };

        const updateFromCoords = (clientX: number, clientY: number) => {
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const normalizedX = ((clientX - rect.left) / rect.width) * 2 - 1;
            const normalizedY = -(((clientY - rect.top) / rect.height) * 2 - 1);

            targetRef.current = {
                x: Math.max(-1, Math.min(1, normalizedX * sensitivity)),
                y: Math.max(-1, Math.min(1, normalizedY * sensitivity)),
                clientX,
                clientY,
                isHovering: true,
            };
            scheduleTick();
        };

        const handlePointerMove = (e: PointerEvent) => {
            updateFromCoords(e.clientX, e.clientY);
        };

        const handleTouchStart = (e: TouchEvent) => {
            if (e.touches.length > 0) {
                updateFromCoords(e.touches[0].clientX, e.touches[0].clientY);
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (e.touches.length > 0) {
                updateFromCoords(e.touches[0].clientX, e.touches[0].clientY);
            }
        };

        const handleLeave = () => {
            targetRef.current.isHovering = false;
            if (resetOnLeave) {
                targetRef.current.x = 0;
                targetRef.current.y = 0;
            }
            scheduleTick();
        };

        element.addEventListener('pointermove', handlePointerMove, { passive: true });
        element.addEventListener('pointerleave', handleLeave, { passive: true });
        element.addEventListener('touchstart', handleTouchStart, { passive: true });
        element.addEventListener('touchmove', handleTouchMove, { passive: true });
        element.addEventListener('touchend', handleLeave, { passive: true });

        return () => {
            element.removeEventListener('pointermove', handlePointerMove);
            element.removeEventListener('pointerleave', handleLeave);
            element.removeEventListener('touchstart', handleTouchStart);
            element.removeEventListener('touchmove', handleTouchMove);
            element.removeEventListener('touchend', handleLeave);
            if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current);
                rafRef.current = null;
            }
        };
    }, [containerRef, sensitivity, damping, resetOnLeave]);

    return pointer;
}
