import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'info';
    size?: 'sm' | 'md';
}

export function Badge({
    className,
    variant = 'default',
    size = 'md',
    children,
    ...props
}: BadgeProps) {
    const variants = {
        default:
            'bg-[var(--bg-muted)] text-[var(--text-ink)] border-[var(--border-hairline)]',
        success:
            'bg-[var(--state-success-background)] text-[var(--state-success-foreground)] border-[var(--state-success-border)]',
        warning:
            'bg-[var(--state-warning-background)] text-[var(--state-warning-foreground)] border-[var(--state-warning-border)]',
        destructive:
            'bg-[var(--state-danger-background)] text-[var(--state-danger-foreground)] border-[var(--state-danger-border)]',
        outline: 'bg-transparent text-[var(--text-secondary)] border-[var(--border-control)]',
        info:
            'bg-[var(--state-info-background)] text-[var(--state-info-foreground)] border-[var(--state-info-border)]',
    };

    const sizes = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-xs px-2.5 py-1',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 font-medium rounded-md border',
                variants[variant],
                sizes[size],
                className,
            )}
            {...props}
        >
            {children}
        </span>
    );
}
