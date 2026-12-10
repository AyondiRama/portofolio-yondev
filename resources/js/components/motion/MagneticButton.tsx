import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useMotionFactor } from './MotionPreference';

interface MagneticButtonProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    strength?: number;
}

export function MagneticButton({
    children,
    className = '',
    onClick,
    strength = 0.25,
}: MagneticButtonProps) {
    const buttonRef = useRef<HTMLDivElement>(null);
    const motionFactor = useMotionFactor();
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const magneticEnabled = motionFactor > 0;

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!magneticEnabled || !buttonRef.current) return;
        const rect = buttonRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const pull = strength * motionFactor;

        setPosition({
            x: (e.clientX - centerX) * pull,
            y: (e.clientY - centerY) * pull,
        });
    };

    const handleMouseLeave = () => {
        setPosition({ x: 0, y: 0 });
    };

    if (!magneticEnabled) {
        return (
            <div className={`inline-block ${className}`} onClick={onClick}>
                {children}
            </div>
        );
    }

    return (
        <motion.div
            ref={buttonRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: 'spring', stiffness: 280, damping: 22, mass: 0.5 }}
            onClick={onClick}
            className={`inline-block ${className}`}
        >
            {children}
        </motion.div>
    );
}
