import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'subtle';
    size?: 'sm' | 'md' | 'lg' | 'icon';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = 'primary',
            size = 'md',
            type = 'button',
            isLoading = false,
            leftIcon,
            rightIcon,
            children,
            disabled,
            ...props
        },
        ref,
    ) => {
        const baseStyles =
            'inline-flex items-center justify-center rounded-none text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-150 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed select-none';

        const variants = {
            primary:
                'bg-[var(--button-primary-background)] hover:bg-[var(--button-primary-background-hover)] text-[var(--button-primary-foreground)] border border-[var(--button-primary-border)]',
            secondary:
                'bg-[var(--button-secondary-background)] hover:bg-[var(--button-secondary-background-hover)] text-[var(--button-secondary-foreground)] border border-[var(--button-secondary-border)]',
            outline:
                'bg-transparent hover:bg-[var(--button-outline-background-hover)] text-[var(--button-outline-foreground)] border border-[var(--button-outline-border)]',
            ghost:
                'bg-transparent hover:bg-[var(--button-ghost-background-hover)] text-[var(--button-ghost-foreground)] hover:text-[var(--button-ghost-foreground-hover)]',
            destructive:
                'bg-[var(--button-danger-background)] hover:bg-[var(--button-danger-background-hover)] text-white border border-[var(--button-danger-border)]',
            subtle:
                'bg-[var(--accent-surface,#f4ecda)] text-[var(--accent,#8a6a2f)] border border-[var(--accent-surface-border,#ddcdae)] dark:text-[var(--accent-muted,#d6bc80)] hover:opacity-90',
        };

        const sizes = {
            sm: 'text-xs min-h-[44px] px-3.5 py-2 gap-1.5',
            md: 'text-sm min-h-[44px] px-4.5 py-2.5 gap-2',
            lg: 'text-[11px] min-h-[48px] px-7 py-3.5 gap-2.5',
            icon: 'h-11 w-11 p-0',
        };

        return (
            <button
                ref={ref}
                type={type}
                disabled={disabled || isLoading}
                className={cn(baseStyles, variants[variant], sizes[size], className)}
                {...props}
            >
                {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-current shrink-0" aria-hidden="true" />
                ) : (
                    leftIcon && <span aria-hidden="true" className="inline-flex shrink-0">{leftIcon}</span>
                )}
                {children}
                {!isLoading && rightIcon && (
                    <span aria-hidden="true" className="inline-flex shrink-0">{rightIcon}</span>
                )}
            </button>
        );
    },
);
Button.displayName = 'Button';
