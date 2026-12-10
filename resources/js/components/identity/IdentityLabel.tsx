import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface IdentityLabelProps {
    isHovering?: boolean;
    className?: string;
}

export function IdentityLabel({ isHovering = false, className = '' }: IdentityLabelProps) {
    const { t } = useI18n();

    return (
        <div className={`portrait-identity-label ${isHovering ? 'is-hovering' : ''} ${className}`}>
            <span className="portrait-identity-label__dot" aria-hidden="true" />
            <span className="portrait-identity-label__brand">
                AYONDEV // {t('identity.architectLabel')}
            </span>
            <span className="portrait-identity-label__divider" aria-hidden="true">
                /
            </span>
            <span className="portrait-identity-label__verified">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('identity.verifiedBadge')}</span>
            </span>
        </div>
    );
}
