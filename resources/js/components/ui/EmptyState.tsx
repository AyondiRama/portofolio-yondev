import React from 'react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
    title: string;
    description: string;
    icon?: React.ReactNode;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    title,
    description,
    icon,
    actionLabel,
    onAction,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-xl border border-dashed',
                'border-[#d6c9b2] bg-[#eae1cf]/50 dark:border-[#27332b] dark:bg-[#111a15]/60',
                className,
            )}
        >
            <div
                className="h-12 w-12 rounded-xl bg-white dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-center text-[#5c574b] dark:text-[#a79e8b] mb-4"
                aria-hidden="true"
            >
                {icon || <Inbox className="h-6 w-6" />}
            </div>
            <h3 className="text-base font-bold text-[#171712] dark:text-[#f3ecdd] mb-1">{title}</h3>
            <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] max-w-md mb-6">{description}</p>
            {actionLabel && onAction && (
                <Button variant="secondary" size="sm" onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
