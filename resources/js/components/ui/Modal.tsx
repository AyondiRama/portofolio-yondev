import React, { useEffect, useId, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import { X } from 'lucide-react';

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export function Modal({
    isOpen,
    onClose,
    title,
    description,
    children,
    footer,
    maxWidth = 'md',
}: ModalProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const descId = useId();
    const { t } = useI18n();

    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement as HTMLElement | null;
        const container = dialogRef.current;

        const getFocusable = () => {
            if (!container) return [];
            return Array.from(
                container.querySelectorAll<HTMLElement>(
                    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ),
            );
        };

        const focusable = getFocusable();
        if (focusable.length > 0) {
            focusable[0].focus();
        } else {
            container?.focus();
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
                return;
            }

            if (event.key !== 'Tab') return;
            const elements = getFocusable();
            if (elements.length === 0) return;

            const first = elements[0];
            const last = elements[elements.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            previousFocus?.focus();
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const maxWidths = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        full: 'max-w-7xl',
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171712]/70 dark:bg-[#0c1410]/85"
        >
            <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
            <div
                ref={dialogRef}
                tabIndex={-1}
                className={cn(
                    'relative z-10 flex max-h-[90dvh] w-full flex-col space-y-4 overflow-hidden rounded-xl border p-6 shadow-2xl',
                    'bg-white border-[#d6c9b2] text-[#171712]',
                    'dark:bg-[#111a15] dark:border-[#27332b] dark:text-[#f3ecdd]',
                    maxWidths[maxWidth],
                )}
            >
                <div className="flex shrink-0 items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h3 id={titleId} className="break-words text-lg font-bold text-[#171712] dark:text-[#f3ecdd]">
                            {title}
                        </h3>
                        {description && (
                            <p id={descId} className="text-sm text-[#5c574b] dark:text-[#a79e8b] mt-1">
                                {description}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('ui.closeDialog')}
                        className="h-11 w-11 -mr-2 -mt-2 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd] dark:hover:bg-[#18211b] transition-colors shrink-0"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto py-1 text-sm text-[#171712] dark:text-[#e8dfce]">
                    {children}
                </div>

                {footer && (
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-[#d6c9b2] pt-4 dark:border-[#27332b]">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
