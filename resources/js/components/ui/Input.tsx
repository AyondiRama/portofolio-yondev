import React, { useId } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
        const autoId = useId();
        const inputId = id || props.name || autoId;
        const messageId = `${inputId}-message`;

        return (
            <div className="w-full space-y-1.5">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-xs font-semibold text-[var(--text-ink)]"
                    >
                        {label}
                        {props.required && (
                            <span className="text-[var(--input-error)] ml-1" aria-hidden="true">
                                *
                            </span>
                        )}
                    </label>
                )}
                <div className="relative">
                    {leftIcon && (
                        <div
                            className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-secondary)]"
                            aria-hidden="true"
                        >
                            {leftIcon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        id={inputId}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error || helperText ? messageId : undefined}
                        className={cn(
                            'block w-full min-h-[44px] rounded-[var(--input-radius)] border text-sm py-2.5 transition-colors',
                            'bg-[var(--input-background)] text-[var(--input-foreground)] placeholder-[var(--input-placeholder)]',
                            leftIcon ? 'pl-10' : 'pl-3.5',
                            rightIcon || error ? 'pr-10' : 'pr-3.5',
                            error
                                ? 'border-[var(--input-error)]'
                                : 'border-[var(--input-border)] hover:border-[var(--input-border-hover)] focus:border-[var(--input-border-focus)]',
                            className,
                        )}
                        {...props}
                    />
                    {error ? (
                        <div
                            className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-[var(--input-error)]"
                            aria-hidden="true"
                        >
                            <AlertCircle className="h-4 w-4" />
                        </div>
                    ) : (
                        rightIcon && (
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-secondary)]">
                                {rightIcon}
                            </div>
                        )
                    )}
                </div>
                {error ? (
                    <p
                        id={messageId}
                        role="alert"
                        className="text-xs font-medium text-[var(--input-error)] mt-1"
                    >
                        {error}
                    </p>
                ) : helperText ? (
                    <p id={messageId} className="text-xs text-[var(--text-secondary)] mt-1">
                        {helperText}
                    </p>
                ) : null}
            </div>
        );
    },
);
Input.displayName = 'Input';
