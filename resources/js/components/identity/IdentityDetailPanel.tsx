import React, { useEffect, useRef } from 'react';
import { Link } from '@inertiajs/react';
import { IdentityProfileData } from '@/types/identity';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useI18n } from '@/lib/i18n';
import {
    X, ShieldCheck, Download, ArrowRight,
    Briefcase, Award, CheckCircle2, Terminal, MapPin, Mail,
} from 'lucide-react';

interface IdentityDetailPanelProps {
    isOpen: boolean;
    onClose: () => void;
    profileData: IdentityProfileData;
}

const COMPETENCY_KEYS = [
    'identity.competency.modular',
    'identity.competency.postgres',
    'identity.competency.rbac',
    'identity.competency.performance',
    'identity.competency.audit',
    'identity.competency.security',
];

export function IdentityDetailPanel({
    isOpen,
    onClose,
    profileData,
}: IdentityDetailPanelProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const { t } = useI18n();

    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement as HTMLElement | null;
        dialogRef.current?.focus();

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            previousFocus?.focus();
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="identity-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#171712]/70 dark:bg-[#0c1410]/85"
        >
            <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

            <div
                ref={dialogRef}
                tabIndex={-1}
                className="relative w-full max-w-2xl rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] shadow-2xl overflow-hidden z-10 max-h-[90dvh] flex flex-col outline-none"
            >
                <div className="p-5 sm:p-6 border-b border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/60 dark:bg-[#18211b]/70 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <div
                            className="h-10 w-10 rounded-lg bg-[#8a6a2f] dark:bg-[#a8853f] flex items-center justify-center text-white dark:text-[#14100a] font-bold shrink-0"
                            aria-hidden="true"
                        >
                            <Terminal className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 id="identity-modal-title" className="text-base font-bold text-[#171712] dark:text-[#f3ecdd] truncate">
                                    {profileData.name}
                                </h3>
                                <Badge variant="success" size="sm">
                                    <ShieldCheck className="h-3 w-3 inline" aria-hidden="true" />
                                    <span>{t('identity.verified')}</span>
                                </Badge>
                            </div>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono truncate mt-0.5">
                                {t('identity.officialIdentity', { brand: profileData.brand })}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#E2DFD5] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#222733] transition-colors shrink-0"
                        aria-label={t('identity.closePanelAria')}
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">
                    <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                        <div className="h-36 w-28 rounded-xl overflow-hidden border border-[#d6c9b2] dark:border-[#27332b] shrink-0 bg-[#eae1cf] dark:bg-[#0c1410]">
                            <img
                                src={profileData.imageSrc}
                                alt={t('identity.photoAlt', { name: profileData.name })}
                                width={112}
                                height={144}
                                className="h-full w-full object-cover object-top"
                            />
                        </div>
                        <div className="space-y-3 flex-1 text-center sm:text-left">
                            <div>
                                <h4 className="text-lg font-bold text-[#171712] dark:text-white">{profileData.title}</h4>
                                <p className="text-xs text-[#7a5d29] dark:text-[#d6bc80] font-mono mt-0.5">{profileData.headline}</p>
                            </div>

                            <p className="text-sm text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed">
                                {profileData.bioFull || profileData.bioShort}
                            </p>

                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#5c574b] dark:text-[#a79e8b] pt-1 font-mono">
                                {profileData.location && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                        <span>{profileData.location}</span>
                                    </span>
                                )}
                                {profileData.contactEmail && (
                                    <span className="flex items-center gap-1.5">
                                        <Mail className="h-3.5 w-3.5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                        <span>{profileData.contactEmail}</span>
                                    </span>
                                )}
                                {profileData.yearsOfExperience !== undefined && (
                                    <span className="flex items-center gap-1.5">
                                        <Briefcase className="h-3.5 w-3.5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                        <span>{t('identity.yearsExperience', { count: profileData.yearsOfExperience })}</span>
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] space-y-3">
                        <span className="text-xs font-semibold text-[#171712] dark:text-[#f3ecdd] block font-mono">
                            {t('identity.coreCompetencies')}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                            {COMPETENCY_KEYS.map((specKey) => (
                                <div key={specKey} className="flex items-center gap-2 text-[#171712] dark:text-[#e8dfce]">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#7a5d29] dark:text-[#d6bc80] shrink-0" aria-hidden="true" />
                                    <span>{t(specKey)}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#f4ecda] dark:bg-[#2b3327]/50 border border-[#ddcdae] dark:border-[#a8853f]/50 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5">
                            <Award className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80] shrink-0" aria-hidden="true" />
                            <span className="text-[#3e3320] dark:text-[#ece1cb] font-medium">
                                {t('identity.credentialPortal', { brand: profileData.brand })}
                            </span>
                        </div>
                        <Link
                            href="/verify"
                            onClick={onClose}
                            className="min-h-[44px] px-2 inline-flex items-center gap-1 font-semibold text-[#7a5d29] dark:text-[#d6bc80] hover:underline"
                        >
                            <span>{t('identity.checkCertificates')}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                <div className="p-5 sm:p-6 border-t border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/50 dark:bg-[#18211b]/50 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link href="/projects" onClick={onClose}>
                            <Button size="sm">
                                {t('identity.viewCaseStudies')}
                            </Button>
                        </Link>
                        <Link href="/contact" onClick={onClose}>
                            <Button variant="secondary" size="sm">
                                {t('identity.contactMe')}
                            </Button>
                        </Link>
                    </div>

                    {profileData.resumeUrl ? (
                        <a
                            href={profileData.resumeUrl}
                            target="_blank"
                            rel="noreferrer"
                            download
                        >
                            <Button variant="outline" size="sm" leftIcon={<Download className="h-3.5 w-3.5" />}>
                                {t('identity.downloadCv')}
                            </Button>
                        </a>
                    ) : (
                        <Link href="/about" onClick={onClose}>
                            <Button variant="ghost" size="sm">
                                {t('identity.fullProfile')}
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
