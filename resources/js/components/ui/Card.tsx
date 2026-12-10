import React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'rounded-[var(--card-radius)] border border-[var(--card-border)] bg-[var(--card-background)] p-6 text-[var(--card-foreground)]',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}
