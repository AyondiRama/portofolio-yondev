import React from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export interface AlertProps {
    variant?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    children: React.ReactNode;
    className?: string;
}

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
    const config = {
        info: {
            icon: <Info className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80] shrink-0" aria-hidden="true" />,
            container:
                'bg-[#f4ecda] border-[#ddcdae] text-[#3e3320] dark:bg-[#2b3327]/50 dark:border-[#a8853f]/50 dark:text-[#ece1cb]',
            titleClass: 'text-[#3e3320] dark:text-white',
        },
        success: {
            icon: <CheckCircle2 className="h-5 w-5 text-[#065F46] dark:text-[#34D399] shrink-0" aria-hidden="true" />,
            container:
                'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46] dark:bg-[#064E3B]/40 dark:border-[#059669]/50 dark:text-[#D1FAE5]',
            titleClass: 'text-[#065F46] dark:text-white',
        },
        warning: {
            icon: <AlertTriangle className="h-5 w-5 text-[#92400E] dark:text-[#FBBF24] shrink-0" aria-hidden="true" />,
            container:
                'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] dark:bg-[#451A03]/50 dark:border-[#D97706]/50 dark:text-[#FEF3C7]',
            titleClass: 'text-[#92400E] dark:text-white',
        },
        error: {
            icon: <XCircle className="h-5 w-5 text-[#991B1B] dark:text-[#FDA4AF] shrink-0" aria-hidden="true" />,
            container:
                'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B] dark:bg-[#4C0519]/50 dark:border-[#E11D48]/50 dark:text-[#FFE4E6]',
            titleClass: 'text-[#991B1B] dark:text-white',
        },
    };

    const current = config[variant];

    return (
        <div
            role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'}
            className={cn('flex gap-3 p-4 rounded-xl border text-sm', current.container, className)}
        >
            {current.icon}
            <div className="space-y-1 text-sm">
                {title && <h5 className={cn('font-semibold', current.titleClass)}>{title}</h5>}
                <div>{children}</div>
            </div>
        </div>
    );
}
