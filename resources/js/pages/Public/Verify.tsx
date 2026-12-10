import React, { useState, useEffect, useMemo } from 'react';
import { router } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Certificate } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { ScrollReveal } from '@/components/motion';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import {
    ShieldCheck, Search, XCircle, CheckCircle2, ExternalLink, KeyRound, Fingerprint, Unlock,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface SampleCodeItem {
    id: number;
    title: string;
    verification_code: string;
    status: 'active' | 'expired' | 'revoked';
}

interface VerifyProps {
    csrfToken: string;
    initialCode?: string;
    certificate?: Certificate | null;
    statusState?: 'active' | 'expired' | 'revoked' | 'not_found' | 'idle';
    sampleCodes?: SampleCodeItem[];
    seo?: SeoMetadata;
}

export default function Verify({
    csrfToken,
    initialCode = '',
    certificate = null,
    statusState = 'idle',
    sampleCodes = [],
    seo,
}: VerifyProps) {
    const { t, locale } = useI18n();
    const { sections, isEditMode, text } = usePageCustomization('verify');
    const [code, setCode] = useState(initialCode);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        setCode(initialCode);
    }, [initialCode]);

    const orderedSections = useMemo(() => {
        if (sections.length > 0) return sections;
        return [
            { id: 'header', label: 'Tajuk Portal Verifikasi', layout: 'centered', columns: 1, visible: true },
            { id: 'lookup', label: 'Formulir Pencarian Kode', layout: 'focused-card', columns: 1, visible: true },
        ];
    }, [sections]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        header: [
            { value: 'centered', label: locale === 'en' ? 'Centered' : 'Rata Tengah' },
            { value: 'left-aligned', label: locale === 'en' ? 'Left Aligned' : 'Rata Kiri' },
        ],
        lookup: [
            { value: 'focused-card', label: locale === 'en' ? 'Focused Card' : 'Kartu Terpusat' },
            { value: 'split-guide', label: locale === 'en' ? 'Split with Sample Codes' : 'Split Formulir & Sampel' },
        ],
    };

    const performLookup = (targetCode: string) => {
        const clean = targetCode.trim();
        if (!clean) return;

        router.get(
            '/verify',
            { code: clean },
            {
                preserveScroll: true,
                onStart: () => setIsSearching(true),
                onFinish: () => setIsSearching(false),
            },
        );
    };

    const handleVerify = (e: React.FormEvent) => {
        e.preventDefault();
        performLookup(code);
    };

    const renderSection = (sectionId: string, layout: string) => {
        switch (sectionId) {
            case 'header': {
                const leftAligned = layout === 'left-aligned';
                return (
                    <ScrollReveal>
                        <div className={`space-y-3 max-w-xl ${leftAligned ? '' : 'text-center mx-auto'}`}>
                            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold accent-text">
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                <EditableText pageKey="verify" field="kicker" value={text('kicker', t('public.verify.eyebrow'))} />
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171712] dark:text-white tracking-tight">
                                <EditableText pageKey="verify" field="title" value={text('title', t('public.verify.title'))} />
                            </h1>
                            <p className="text-sm text-[#5c574b] dark:text-[#a79e8b]">
                                <EditableText pageKey="verify" field="subtitle" value={text('subtitle', t('public.verify.intro'))} multiline />
                            </p>
                        </div>
                    </ScrollReveal>
                );
            }

            case 'lookup': {
                const isSplit = layout === 'split-guide' && sampleCodes.length > 0;
                const formCard = (
                    <Card className={`p-6 sm:p-8 ${isSplit ? 'md:col-span-2' : 'max-w-xl mx-auto'} space-y-4`}>
                        <form onSubmit={handleVerify} className="space-y-4">
                            <Input
                                label={text('input_label', t('public.verify.codeLabel'))}
                                placeholder={text('input_placeholder', t('public.verify.codePlaceholder'))}
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                leftIcon={<Search className="h-4 w-4" />}
                                required
                            />

                            <Button
                                type="submit"
                                size="md"
                                className="w-full"
                                isLoading={isSearching}
                                disabled={isSearching}
                            >
                                <EditableText pageKey="verify" field="submit_label" value={text('submit_label', t('public.verify.submit'))} />
                            </Button>
                        </form>

                        {!isSplit && sampleCodes.length > 0 && (
                            <div className="pt-3 border-t border-[#d6c9b2] dark:border-[#27332b] space-y-2">
                                <p className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('public.verify.sampleCodes')}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {sampleCodes.map((sample) => (
                                        <button
                                            key={sample.id}
                                            type="button"
                                            onClick={() => {
                                                setCode(sample.verification_code);
                                                performLookup(sample.verification_code);
                                            }}
                                            className="min-h-[40px] px-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/70 dark:bg-[#18211b] hover:border-[var(--accent)] text-xs font-mono accent-text transition-colors"
                                        >
                                            {sample.verification_code}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </Card>
                );

                if (isSplit) {
                    return (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {formCard}
                            <Card className="p-6 space-y-3">
                                <p className="text-xs font-mono font-semibold accent-text">
                                    {t('public.verify.sampleCodes')}
                                </p>
                                <div className="flex flex-col gap-2">
                                    {sampleCodes.map((sample) => (
                                        <button
                                            key={sample.id}
                                            type="button"
                                            onClick={() => {
                                                setCode(sample.verification_code);
                                                performLookup(sample.verification_code);
                                            }}
                                            className="min-h-[44px] px-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/70 dark:bg-[#18211b] hover:border-[var(--accent)] text-left text-xs font-mono accent-text transition-colors"
                                        >
                                            {sample.verification_code}
                                        </button>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    );
                }

                return formCard;
            }

            default:
                return null;
        }
    };

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.verify.metaTitle')} />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 sm:space-y-12">
                {orderedSections.map((section, idx) => {
                    if (!section.visible && !isEditMode) return null;
                    const body = renderSection(section.id, section.layout);
                    return (
                        <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                            <SectionCustomizerBar
                                pageKey="verify"
                                section={section}
                                index={idx}
                                total={orderedSections.length}
                                layoutOptions={schemaLayouts[section.id]}
                                columnOptions={section.id === 'lookup' ? [1, 2] : [1]}
                            />
                            {body}
                        </div>
                    );
                })}

                {/* Active Certificate State */}
                {statusState === 'active' && certificate && (
                    <Card className="p-6 sm:p-8 border-[#A7F3D0] dark:border-[#059669]/60 bg-[#ECFDF5]/60 dark:bg-[#064E3B]/20 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#A7F3D0] dark:border-[#059669]/40">
                            <div className="flex items-start sm:items-center gap-3.5">
                                <div
                                    className="h-12 w-12 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/60 border border-[#A7F3D0] dark:border-[#059669]/60 flex items-center justify-center text-[#065F46] dark:text-[#34D399] shrink-0"
                                    aria-hidden="true"
                                >
                                    <CheckCircle2 className="h-6 w-6" />
                                </div>
                                <div className="space-y-1">
                                    <Badge variant="success" size="md">{t('public.verify.activeBadge')}</Badge>
                                    <h2 className="text-lg font-bold text-[#171712] dark:text-white">{certificate.title}</h2>
                                </div>
                            </div>
                            <div className="text-xs text-[#5c574b] dark:text-[#d8cfbe] font-mono sm:text-right">
                                <div>
                                    {t('public.verify.statusLabel')}{' '}
                                    <span className="text-[#065F46] dark:text-[#34D399] font-bold">
                                        {t('public.verify.activeStatus')}
                                    </span>
                                </div>
                                <div>{t('public.verify.codeInline', { code: certificate.verification_code })}</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-1">
                                <span className="text-[#5c574b] dark:text-[#a79e8b]">{t('public.verify.issuer')}</span>
                                <p className="font-semibold text-[#171712] dark:text-white text-sm">{certificate.issuer}</p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-1">
                                <span className="text-[#5c574b] dark:text-[#a79e8b]">{t('public.verify.credentialId')}</span>
                                <p className="font-mono text-[#171712] dark:text-white text-sm">{certificate.credential_id || '-'}</p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-1">
                                <span className="text-[#5c574b] dark:text-[#a79e8b]">{t('public.verify.issueDate')}</span>
                                <p className="font-semibold text-[#171712] dark:text-white text-sm">{formatDate(certificate.issue_date)}</p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-1">
                                <span className="text-[#5c574b] dark:text-[#a79e8b]">{t('public.verify.validity')}</span>
                                <p className="font-semibold text-[#171712] dark:text-white text-sm">
                                    {certificate.does_not_expire ? t('public.verify.neverExpires') : formatDate(certificate.expiration_date)}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-2">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#171712] dark:text-white">
                                    <ShieldCheck className="h-4 w-4 accent-text shrink-0" aria-hidden="true" />
                                    <span>{t('public.verify.layerOneTitle')}</span>
                                </div>
                                <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('public.verify.layerOneNote')}
                                </p>
                                <p className="font-mono text-xs text-[#171712] dark:text-white break-all">
                                    {certificate.credential_id || '-'}
                                </p>
                                {certificate.credential_url && (
                                    <a
                                        href={certificate.credential_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold accent-text hover:underline break-all"
                                    >
                                        <span>{t('public.verify.issuerLink')}</span>
                                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    </a>
                                )}
                            </div>

                            <div className="p-4 rounded-xl bg-white dark:bg-[#111a15] border border-[#ddcdae] dark:border-[#a8853f]/50 space-y-2">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#171712] dark:text-white">
                                    <KeyRound className="h-4 w-4 accent-text shrink-0" aria-hidden="true" />
                                    <span>{t('public.verify.layerTwoTitle')}</span>
                                </div>
                                <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('public.verify.layerTwoNote')}
                                </p>

                                {certificate.app_credential_code ? (
                                    <>
                                        <p className="font-mono text-sm font-bold text-[#171712] dark:text-white break-all">
                                            {certificate.app_credential_code}
                                        </p>
                                        {certificate.app_credential_fingerprint && (
                                            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                                <Fingerprint className="h-3 w-3" aria-hidden="true" />
                                                {t('public.verify.fingerprintLabel')}: {certificate.app_credential_fingerprint}
                                            </p>
                                        )}

                                        {certificate.has_locked_archive ? (
                                            <form
                                                action={`/verify/${encodeURIComponent(certificate.verification_code)}/archive`}
                                                method="post"
                                                target="_blank"
                                                className="space-y-2 pt-3 border-t border-[#d6c9b2] dark:border-[#27332b]"
                                            >
                                                <input type="hidden" name="_token" value={csrfToken} />
                                                <Input
                                                    label={t('public.verify.unlockLabel')}
                                                    name="key"
                                                    placeholder={t('public.verify.unlockPlaceholder')}
                                                    autoComplete="off"
                                                    required
                                                />
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    className="w-full"
                                                    leftIcon={<Unlock className="h-3.5 w-3.5" />}
                                                >
                                                    {t('public.verify.unlockSubmit')}
                                                </Button>
                                                <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                                    {t('public.verify.unlockHint')}
                                                </p>
                                            </form>
                                        ) : (
                                            <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                                {t('public.verify.noArchiveNote')}
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                        {t('public.verify.appCredentialMissing')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </Card>
                )}

                {statusState === 'expired' && certificate && (
                    <Card className="p-6 sm:p-8 border-[#FDE68A] dark:border-[#D97706]/60 bg-[#FFFBEB]/60 dark:bg-[#451A03]/20 space-y-5">
                        <Alert variant="warning" title={t('public.verify.expiredTitle')}>
                            {t('public.verify.expiredBodyPrefix')}{' '}
                            <strong>{formatDate(certificate.expiration_date)}</strong>.
                        </Alert>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b]">
                                <span className="text-[#5c574b] dark:text-[#a79e8b]">{t('public.verify.certificateName')}</span>
                                <p className="font-semibold text-[#171712] dark:text-white mt-1 text-sm">{certificate.title}</p>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b]">
                                <span className="text-[#5c574b] dark:text-[#a79e8b]">{t('public.verify.issuer')}</span>
                                <p className="font-semibold text-[#171712] dark:text-white mt-1 text-sm">{certificate.issuer}</p>
                            </div>
                        </div>
                    </Card>
                )}

                {statusState === 'revoked' && certificate && (
                    <Card className="p-6 sm:p-8 border-[#FECACA] dark:border-[#E11D48]/60 bg-[#FEF2F2]/60 dark:bg-[#4C0519]/20 space-y-5">
                        <Alert variant="error" title={t('public.verify.revokedTitle')}>
                            {t('public.verify.revokedBodyPrefix')}{' '}
                            <strong>{certificate.title}</strong>{' '}
                            {t('public.verify.revokedBodySuffix', { issuer: certificate.issuer })}
                        </Alert>

                        {certificate.revoked_reason && (
                            <div className="p-4 rounded-xl bg-white dark:bg-[#111a15] border border-[#FECACA] dark:border-[#E11D48]/50 text-xs text-[#991B1B] dark:text-[#FFE4E6] space-y-1">
                                <span className="font-bold uppercase tracking-wider font-mono block">{t('public.verify.revokedReason')}</span>
                                <p className="text-sm">{certificate.revoked_reason}</p>
                            </div>
                        )}
                    </Card>
                )}

                {statusState === 'not_found' && (
                    <Card className="p-8 text-center space-y-3 border-[#FECACA] dark:border-[#E11D48]/50">
                        <div
                            className="h-12 w-12 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] dark:bg-[#4C0519]/50 dark:border-[#E11D48]/60 dark:text-[#FDA4AF] flex items-center justify-center mx-auto"
                            aria-hidden="true"
                        >
                            <XCircle className="h-6 w-6" />
                        </div>
                        <h2 className="text-lg font-bold text-[#171712] dark:text-white">{t('public.verify.notFoundTitle')}</h2>
                        <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] max-w-md mx-auto">
                            {t('public.verify.notFoundBodyPrefix')}{' '}
                            <span className="font-mono font-semibold">{initialCode}</span>{' '}
                            {t('public.verify.notFoundBodySuffix')}
                        </p>
                    </Card>
                )}
            </div>
        </PublicLayout>
    );
}
