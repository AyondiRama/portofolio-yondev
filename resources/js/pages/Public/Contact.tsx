import React, { useMemo } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ScrollReveal } from '@/components/motion';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { PageProps } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Mail, MessageCircle, Send, CheckCircle2, ShieldCheck, ExternalLink } from 'lucide-react';
import { buildWhatsAppUrl, WHATSAPP_DISPLAY_PHONE } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface ContactProps {
    seo?: SeoMetadata;
}

export default function Contact({ seo }: ContactProps) {
    const { t, locale } = useI18n();
    const { flash, settings } = usePage<PageProps>().props;
    const { sections, isEditMode, text } = usePageCustomization('contact');
    const contactEmail = settings?.contact_email || 'contact@ayondev.com';

    const orderedSections = useMemo(() => {
        if (sections.length > 0) return sections;
        return [
            { id: 'header', label: 'Tajuk Halaman Kontak', layout: 'left-aligned', columns: 1, visible: true },
            { id: 'contact_split', label: 'Info Kontak & Formulir Pesan', layout: 'split-left-info', columns: 2, visible: true },
        ];
    }, [sections]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        header: [
            { value: 'left-aligned', label: locale === 'en' ? 'Left Editorial' : 'Rata Kiri Editorial' },
            { value: 'centered', label: locale === 'en' ? 'Centered' : 'Rata Tengah' },
        ],
        contact_split: [
            { value: 'split-left-info', label: locale === 'en' ? 'Left Details + Right Form' : 'Info Kiri + Formulir Kanan' },
            { value: 'split-right-info', label: locale === 'en' ? 'Left Form + Right Details' : 'Formulir Kiri + Info Kanan' },
            { value: 'stacked', label: locale === 'en' ? 'Stacked Vertical' : 'Bertumpuk Vertikal' },
        ],
    };

    const { data, setData, post, processing, errors, recentlySuccessful, reset } = useForm({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/contact', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const renderSection = (sectionId: string, layout: string) => {
        switch (sectionId) {
            case 'header': {
                const centered = layout === 'centered';
                return (
                    <ScrollReveal>
                        <div className={`space-y-3 max-w-xl ${centered ? 'mx-auto text-center' : ''}`}>
                            <div className={`flex items-center gap-2 accent-text text-xs font-mono font-semibold ${centered ? 'justify-center' : ''}`}>
                                <Mail className="h-4 w-4" aria-hidden="true" />
                                <EditableText pageKey="contact" field="kicker" value={text('kicker', t('public.contact.eyebrow'))} />
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171712] dark:text-white tracking-tight">
                                <EditableText pageKey="contact" field="title" value={text('title', t('public.contact.title'))} />
                            </h1>
                            <p className="text-sm sm:text-base text-[#5c574b] dark:text-[#a79e8b]">
                                <EditableText pageKey="contact" field="subtitle" value={text('subtitle', t('public.contact.intro'))} multiline />
                            </p>
                        </div>
                    </ScrollReveal>
                );
            }

            case 'contact_split': {
                const isStacked = layout === 'stacked';
                const rightInfo = layout === 'split-right-info';

                const detailsBlock = (
                    <div className="space-y-4">
                        <Card className="space-y-1.5">
                            <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">{t('public.contact.officialEmail')}</span>
                            <a className="font-semibold text-[#171712] dark:text-white text-sm underline underline-offset-4" href={`mailto:${contactEmail}`}>
                                {contactEmail}
                            </a>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">{t('public.contact.officialEmailNote')}</p>
                        </Card>

                        <Card className="space-y-2.5">
                            <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                {t('public.contact.whatsappLabel')}
                            </span>
                            <p className="font-semibold text-[#171712] dark:text-white text-sm">
                                {WHATSAPP_DISPLAY_PHONE}
                            </p>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                {t('public.contact.whatsappNote')}
                            </p>
                            <a
                                href={buildWhatsAppUrl()}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={t('public.contact.whatsappAria')}
                                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#8a6a2f]/60 bg-[#1E3327] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F3ECDD] transition-colors hover:bg-[#294436] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] focus-visible:ring-offset-2"
                            >
                                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>{t('public.contact.whatsappCta')}</span>
                                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
                            </a>
                        </Card>

                        <Card className="space-y-1.5">
                            <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">{t('public.contact.location')}</span>
                            <p className="font-semibold text-[#171712] dark:text-white text-sm">
                                <EditableText pageKey="contact" field="timezone_title" value={text('timezone_title', 'Indonesia (WIB / UTC+7)')} />
                            </p>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                <EditableText pageKey="contact" field="timezone_desc" value={text('timezone_desc', t('public.contact.locationNote'))} multiline />
                            </p>
                        </Card>

                        <Card className="space-y-1.5">
                            <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">{t('public.contact.focus')}</span>
                            <p className="font-semibold text-[#065F46] dark:text-[#34D399] text-sm">
                                <EditableText pageKey="contact" field="service_title" value={text('service_title', t('public.contact.focusValue'))} />
                            </p>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                <EditableText pageKey="contact" field="service_desc" value={text('service_desc', t('public.contact.focusNote'))} multiline />
                            </p>
                        </Card>

                        <div className="p-4 rounded-xl accent-badge border text-xs space-y-1.5">
                            <div className="flex items-center gap-2 font-semibold">
                                <ShieldCheck className="h-4 w-4 accent-text" aria-hidden="true" />
                                <EditableText pageKey="contact" field="security_title" value={text('security_title', t('public.contact.securityTitle'))} />
                            </div>
                            <p className="leading-relaxed">
                                <EditableText pageKey="contact" field="security_desc" value={text('security_desc', t('public.contact.securityNote'))} multiline />
                            </p>
                        </div>
                    </div>
                );

                const formBlock = (
                    <Card className={`${isStacked ? '' : 'md:col-span-2'} p-6 sm:p-8`}>
                        {recentlySuccessful || flash?.success ? (
                            <div className="py-8 text-center space-y-4">
                                <div
                                    className="h-12 w-12 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] dark:bg-[#064E3B]/50 dark:border-[#059669]/60 dark:text-[#34D399] flex items-center justify-center mx-auto"
                                    aria-hidden="true"
                                >
                                    <CheckCircle2 className="h-6 w-6" />
                                </div>
                                <h2 className="text-lg font-bold text-[#171712] dark:text-white">{t('public.contact.successTitle')}</h2>
                                <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] max-w-md mx-auto">
                                    {flash?.success || t('public.contact.successFallback')}
                                </p>
                                <Button size="sm" variant="secondary" onClick={() => reset()}>
                                    {t('public.contact.sendAnother')}
                                </Button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {Object.keys(errors).length > 0 && (
                                    <Alert variant="error" title={t('public.contact.errorTitle')}>
                                        <ul className="list-disc list-inside text-xs space-y-1 mt-1">
                                            {Object.values(errors).map((err, i) => (
                                                <li key={i}>{err}</li>
                                            ))}
                                        </ul>
                                    </Alert>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <Input
                                        label={t('public.contact.name')}
                                        placeholder={t('public.contact.namePlaceholder')}
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        error={errors.name}
                                        required
                                    />
                                    <Input
                                        label={t('public.contact.email')}
                                        type="email"
                                        placeholder={t('public.contact.emailPlaceholder')}
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        error={errors.email}
                                        required
                                    />
                                </div>

                                <Input
                                    label={t('public.contact.subject')}
                                    placeholder={t('public.contact.subjectPlaceholder')}
                                    value={data.subject}
                                    onChange={(e) => setData('subject', e.target.value)}
                                    error={errors.subject}
                                    required
                                />

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="contact-message"
                                        className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                                    >
                                        {t('public.contact.message')} <span className="text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true">*</span>
                                    </label>
                                    <textarea
                                        id="contact-message"
                                        rows={5}
                                        required
                                        aria-invalid={errors.message ? true : undefined}
                                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                                        value={data.message}
                                        onChange={(e) => setData('message', e.target.value)}
                                        placeholder={t('public.contact.messagePlaceholder')}
                                        className="block w-full rounded-[var(--radius-md,8px)] border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3 focus:border-[var(--accent)]"
                                    />
                                    {errors.message && (
                                        <p id="contact-message-error" role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                            {errors.message}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    size="md"
                                    className="w-full sm:w-auto"
                                    isLoading={processing}
                                    disabled={processing}
                                    rightIcon={<Send className="h-4 w-4" />}
                                >
                                    <EditableText pageKey="contact" field="submit_label" value={text('submit_label', t('public.contact.submit'))} />
                                </Button>
                            </form>
                        )}
                    </Card>
                );

                return (
                    <div className={isStacked ? 'space-y-6' : 'grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8'}>
                        {rightInfo ? (
                            <>
                                {formBlock}
                                {detailsBlock}
                            </>
                        ) : (
                            <>
                                {detailsBlock}
                                {formBlock}
                            </>
                        )}
                    </div>
                );
            }

            default:
                return null;
        }
    };

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.contact.metaTitle')} />

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 sm:space-y-12">
                {orderedSections.map((section, idx) => {
                    if (!section.visible && !isEditMode) return null;
                    const body = renderSection(section.id, section.layout);
                    return (
                        <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                            <SectionCustomizerBar
                                pageKey="contact"
                                section={section}
                                index={idx}
                                total={orderedSections.length}
                                layoutOptions={schemaLayouts[section.id]}
                                columnOptions={section.id === 'contact_split' ? [2, 1] : [1]}
                            />
                            {body}
                        </div>
                    );
                })}
            </div>
        </PublicLayout>
    );
}
