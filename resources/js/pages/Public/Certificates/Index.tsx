import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { PdfPageCanvas } from '@/components/ui/PdfPageCanvas';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { gridColumnsClass } from '@/lib/customizations';
import { Card3D, ScrollReveal } from '@/components/motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, ZoomIn, ZoomOut } from 'lucide-react';
import {
    certificateOriginals,
    portfolioOriginalUrl,
    portfolioThumbnailUrl,
    type PortfolioCertificateCategory,
    type PortfolioOriginalAsset,
} from '@/lib/portfolio-originals';
import { useI18n } from '@/lib/i18n';

interface CertificatesIndexProps {
    seo?: SeoMetadata;
}

interface PortfolioPreview {
    src: string;
    title: string;
    description: string;
    alt: string;
    format: 'image' | 'pdf';
}

const CERTIFICATE_CATEGORIES: PortfolioCertificateCategory[] = [
    'community-project',
    'internship',
    'job-simulation',
    'competition',
    'organization',
    'training',
    'event',
];
export default function CertificatesIndex({ seo }: CertificatesIndexProps) {
    const { t, locale } = useI18n();
    const { sections, isEditMode, text } = usePageCustomization('certificates');
    const [failedPreviewFiles, setFailedPreviewFiles] = useState<Record<string, boolean>>({});
    const [selectedPreview, setSelectedPreview] = useState<PortfolioPreview | null>(null);
    const [pdfPageNumber, setPdfPageNumber] = useState(1);
    const [pdfPageCount, setPdfPageCount] = useState(1);
    const [zoom, setZoom] = useState(1);
    const categoryLabels: Record<PortfolioCertificateCategory, string> = {
        'community-project': t('public.certificates.communityProjectCategory'),
        internship: t('public.certificates.internshipCategory'),
        'job-simulation': t('public.certificates.jobSimulationCategory'),
        competition: t('public.certificates.competitionCategory'),
        organization: t('public.certificates.organizationCategory'),
        training: t('public.certificates.trainingCategory'),
        event: t('public.certificates.eventCategory'),
    };
    const categoryDescriptions: Record<PortfolioCertificateCategory, string> = {
        'community-project': t('public.certificates.communityProjectDescription'),
        internship: t('public.certificates.internshipDescription'),
        'job-simulation': t('public.certificates.jobSimulationDescription'),
        competition: t('public.certificates.competitionDescription'),
        organization: t('public.certificates.organizationDescription'),
        training: t('public.certificates.trainingDescription'),
        event: t('public.certificates.eventDescription'),
    };
    const communityProject = certificateOriginals.find((asset) => asset.category === 'community-project');

    const closeViewer = useCallback(() => {
        setSelectedPreview(null);
    }, []);

    const handlePdfPageCount = useCallback((pageCount: number) => {
        setPdfPageCount(pageCount);
    }, []);

    useEffect(() => {
        setPdfPageNumber(1);
        setPdfPageCount(1);
        setZoom(1);
    }, [selectedPreview?.src]);

    const orderedSections = useMemo(() => {
        const defaultHeader = {
            id: 'header',
            label: 'Arsip sertifikat',
            layout: 'left-aligned',
            columns: 1,
            visible: true,
        };
        const defaultGrid = {
            id: 'grid',
            label: 'Berkas asli portofolio',
            layout: 'cards-grid',
            columns: 3,
            visible: true,
        };

        if (sections.length === 0) {
            return [defaultHeader, defaultGrid];
        }

        const configuredSections = sections.map((section) =>
            section.id === 'grid' ? { ...section, visible: true } : section,
        );

        return configuredSections.some((section) => section.id === 'grid')
            ? configuredSections
            : [...configuredSections, defaultGrid];
    }, [sections]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        header: [
            { value: 'left-aligned', label: locale === 'en' ? 'Editorial, left aligned' : 'Editorial rata kiri' },
            { value: 'centered', label: locale === 'en' ? 'Centered' : 'Rata tengah' },
        ],
        grid: [
            { value: 'cards-grid', label: locale === 'en' ? 'Cards grid' : 'Grid kartu' },
            { value: 'compact-list', label: locale === 'en' ? 'Compact list' : 'Daftar ringkas' },
        ],
    };

    const renderAssetCard = (asset: PortfolioOriginalAsset, isCompactList = false) => {
        const title = asset.title[locale];
        const description = asset.description[locale];
        const src = portfolioOriginalUrl(asset);
        const thumbnailSrc = portfolioThumbnailUrl(asset);
        const imageAlt = asset.alt?.[locale]
            ?? (locale === 'en' ? `Original certificate: ${title}` : `Sertifikat asli: ${title}`);
        const mediaHeight = 'h-48 sm:h-52';
        const format = asset.format === 'pdf' ? 'pdf' : 'image';
        const previewLabel = locale === 'en' ? `Enlarge preview: ${title}` : `Perbesar pratinjau: ${title}`;
        const thumbnailWidth = asset.width ?? (asset.format === 'pdf' ? 800 : 1000);
        const thumbnailHeight = asset.height ?? (asset.format === 'pdf' ? 1100 : 700);

        return (
            <Card
                key={asset.filename}
                className={`h-full overflow-hidden p-0 ${isCompactList ? 'sm:flex sm:items-stretch' : ''}`}
            >
                {failedPreviewFiles[asset.filename] ? (
                    <div
                        role="status"
                        className={`${mediaHeight} flex flex-col items-center justify-center gap-2 bg-[#eae1cf] px-5 text-center text-sm text-[#5c574b] dark:bg-[#18211b] dark:text-[#d8cfbe] ${isCompactList ? 'sm:w-56 sm:shrink-0' : ''}`}
                    >
                        <span className="font-mono text-lg font-bold">{asset.format.toUpperCase()}</span>
                        <span>{t('public.certificates.previewUnavailable')}</span>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setSelectedPreview({ src, title, description, alt: imageAlt, format })}
                        aria-label={previewLabel}
                        aria-haspopup="dialog"
                        onContextMenu={(event) => event.preventDefault()}
                        className={`group relative flex ${mediaHeight} w-full cursor-pointer items-center justify-center overflow-hidden bg-[#eae1cf] p-3 transition-colors hover:bg-[#E3E0D7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8a6a2f] dark:bg-[#18211b] dark:hover:bg-[#202530] dark:focus-visible:ring-[#d6bc80] ${isCompactList ? 'sm:w-56 sm:shrink-0' : ''}`}
                    >
                        <img
                            src={thumbnailSrc}
                            alt={imageAlt}
                            width={thumbnailWidth}
                            height={thumbnailHeight}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            onError={() => setFailedPreviewFiles((current) => ({ ...current, [asset.filename]: true }))}
                            onContextMenu={(event) => event.preventDefault()}
                            className="pointer-events-none max-h-full max-w-full select-none object-contain transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transform-none motion-reduce:transition-none"
                        />
                        {asset.format === 'pdf' && (
                            <span className="absolute left-3 top-3 bg-[#171712]/85 px-2 py-1 font-mono text-[10px] font-bold tracking-wide text-white">
                                PDF
                            </span>
                        )}
                    </button>
                )}

                <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
                    <div className="space-y-1.5">
                        <h3 className="break-words text-base font-bold leading-snug text-[#171712] dark:text-white">{title}</h3>
                        {asset.issuer && (
                            <p className="break-words text-xs font-semibold text-[#7a5d29] dark:text-[#d6bc80]">{asset.issuer}</p>
                        )}
                    </div>

                    <p className="flex-1 whitespace-pre-line text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe]">{description}</p>

                    <button
                        type="button"
                        onClick={() => setSelectedPreview({ src, title, description, alt: imageAlt, format })}
                        aria-haspopup="dialog"
                        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md font-semibold text-sm text-[#7a5d29] underline decoration-[#8a6a2f]/40 underline-offset-4 hover:decoration-[#8a6a2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] sm:w-fit sm:justify-start dark:text-[#d6bc80] dark:decoration-[#d6bc80]/40 dark:hover:decoration-[#d6bc80] dark:focus-visible:ring-[#d6bc80]"
                    >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        {t('public.certificates.openPreview', { title })}
                    </button>
                </div>
            </Card>
        );
    };

    const renderSection = (sectionId: string, layout: string, columns: number) => {
        switch (sectionId) {
            case 'header': {
                const centered = layout === 'centered';
                return (
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-center lg:gap-12">
                        <div className={`max-w-3xl space-y-5 ${centered ? 'mx-auto text-center' : ''}`}>
                            <ScrollReveal duration={0.55}>
                                <div className="space-y-4">
                                    <p className={`text-xs font-mono font-semibold uppercase tracking-[0.18em] text-[#7a5d29] dark:text-[#d6bc80] ${centered ? 'text-center' : ''}`}>
                                        <EditableText pageKey="certificates" field="kicker" value={text('kicker', t('public.certificates.eyebrow'))} />
                                    </p>
                                    <h1 className="break-words text-3xl font-extrabold tracking-tight text-[#171712] dark:text-white sm:text-4xl lg:text-5xl">
                                        <EditableText pageKey="certificates" field="title" value={text('title', t('public.certificates.title'))} />
                                    </h1>
                                    <p className="max-w-2xl text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe] sm:text-base">
                                        <EditableText pageKey="certificates" field="subtitle" value={text('subtitle', t('public.certificates.intro'))} multiline />
                                    </p>
                                </div>
                            </ScrollReveal>

                            <div className={`flex flex-wrap items-center gap-2 ${centered ? 'justify-center' : ''}`}>
                                <span className="inline-flex min-h-10 items-center gap-2 border border-[#d6c9b2] bg-white/80 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171712] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#e8dfce]">
                                    <span className="font-mono text-[#7a5d29] dark:text-[#d6bc80]">{certificateOriginals.length}</span>
                                    {t('public.certificates.certificateFiles')}
                                </span>
                                <Link
                                    href="/documentation"
                                    className="inline-flex min-h-10 items-center border border-[#d6c9b2] bg-white/80 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a5d29] transition-colors hover:border-[#8a6a2f] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#d6bc80] dark:hover:border-[#d6bc80]"
                                >
                                    {t('public.certificates.documentationLink')}
                                </Link>
                            </div>

                            <nav aria-label={t('public.certificates.browseArchive')} className="space-y-2 pt-1">
                                <p className={`text-xs font-semibold text-[#5c574b] dark:text-[#a79e8b] ${centered ? 'text-center' : ''}`}>
                                    {t('public.certificates.browseArchive')}
                                </p>
                                <div className={`flex flex-wrap gap-2 ${centered ? 'justify-center' : ''}`}>
                                    {CERTIFICATE_CATEGORIES.map((category) => {
                                        const count = certificateOriginals.filter((asset) => asset.category === category).length;

                                        if (count === 0) {
                                            return null;
                                        }

                                        return (
                                            <a
                                                key={category}
                                                href={`#portfolio-${category}-heading`}
                                                className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-[#d6c9b2] bg-[#F7F6F1] px-3 text-left text-xs font-semibold text-[#1B2433] transition-colors hover:border-[#8a6a2f] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#e8dfce] dark:hover:border-[#d6bc80] dark:hover:bg-[#18211b]"
                                            >
                                                <span className="break-words">{categoryLabels[category]}</span>
                                                <span className="font-mono text-[#7a5d29] dark:text-[#d6bc80]">{count}</span>
                                            </a>
                                        );
                                    })}
                                </div>
                            </nav>

                            <button
                                type="button"
                                onClick={() => setSelectedPreview({
                                    src: '/storage/resumes/CV_Muhammad_Ayondi_Ramadhan_ATS.pdf',
                                    title: 'Curriculum Vitae',
                                    description: locale === 'en' ? 'Curriculum Vitae PDF' : 'Dokumen Curriculum Vitae PDF',
                                    alt: locale === 'en' ? 'Curriculum Vitae PDF preview' : 'Pratinjau Curriculum Vitae PDF',
                                    format: 'pdf',
                                })}
                                aria-haspopup="dialog"
                                aria-label={t('public.certificates.downloadCv')}
                                className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-[#8a6a2f] px-4 text-sm font-semibold text-white dark:text-[#14100a] transition-colors hover:bg-[#6f5322] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] focus-visible:ring-offset-2 dark:bg-[#a8853f] dark:hover:bg-[#c0a05e] dark:focus-visible:ring-[#d6bc80] ${centered ? 'mx-auto' : ''}`}
                            >
                                {t('public.certificates.downloadCv')}
                            </button>
                        </div>

                        {communityProject && (
                            <aside aria-labelledby="community-project-spotlight" className="w-full lg:justify-self-end">
                                <Card3D maxTilt={4} className="h-full border-[var(--card-border)]">
                                    <div className="grid h-full grid-cols-[minmax(0,1fr)_minmax(5.5rem,0.42fr)] gap-4 p-4 sm:gap-6 sm:p-6">
                                        <div className="flex min-w-0 flex-col items-start justify-center gap-3">
                                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                                                {categoryLabels['community-project']}
                                            </p>
                                            <h2 id="community-project-spotlight" className="break-words text-lg font-bold leading-snug text-[var(--text-ink)] sm:text-xl">
                                                {communityProject.title[locale]}
                                            </h2>
                                            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                                                {communityProject.description[locale]}
                                            </p>
                                            {communityProject.issuer && (
                                                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                                                    {communityProject.issuer}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setSelectedPreview({
                                                    src: portfolioOriginalUrl(communityProject),
                                                    title: communityProject.title[locale],
                                                    description: communityProject.description[locale],
                                                    alt: communityProject.alt?.[locale] ?? communityProject.title[locale],
                                                    format: 'pdf',
                                                })}
                                                aria-haspopup="dialog"
                                                className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-left text-sm font-semibold text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:decoration-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)]"
                                            >
                                                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                {t('public.certificates.openPreview', { title: communityProject.title[locale] })}
                                            </button>
                                        </div>
                                        <div className="flex items-center justify-center overflow-hidden rounded-lg bg-[var(--bg-muted)] p-2">
                                            <img
                                                src={portfolioThumbnailUrl(communityProject)}
                                                alt={communityProject.alt?.[locale] ?? `${categoryLabels['community-project']}: ${communityProject.title[locale]}`}
                                                width={800}
                                                height={1100}
                                                loading="eager"
                                                fetchPriority="high"
                                                decoding="async"
                                                className="max-h-56 w-full object-contain"
                                            />
                                        </div>
                                    </div>
                                </Card3D>
                            </aside>
                        )}
                    </div>
                );
            }

            case 'grid': {
                const isCompactList = layout === 'compact-list';

                return (
                    <div className="space-y-10">
                        {certificateOriginals.length > 0 ? (
                            <div className="space-y-10">
                                {CERTIFICATE_CATEGORIES.map((category) => {
                                    const assets = certificateOriginals.filter((asset) => asset.category === category);

                                    if (assets.length === 0) {
                                        return null;
                                    }

                                    return (
                                        <ScrollReveal key={category} duration={0.45}>
                                            <section
                                                aria-labelledby={`portfolio-${category}-heading`}
                                                className="space-y-4"
                                            >
                                                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#d6c9b2] pb-3 dark:border-[#27332b]">
                                                    <div className="max-w-3xl space-y-1">
                                                        <h2
                                                            id={`portfolio-${category}-heading`}
                                                            className="text-xl font-bold text-[#171712] dark:text-white"
                                                        >
                                                            {categoryLabels[category]}
                                                        </h2>
                                                        <p className="text-sm leading-relaxed text-[#5c574b] dark:text-[#a79e8b]">
                                                            {categoryDescriptions[category]}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 font-mono text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('public.certificates.assetCount', { count: assets.length })}
                                                    </span>
                                                </div>
                                                <div className={isCompactList ? 'space-y-4' : `grid min-w-0 ${gridColumnsClass(columns)} gap-4 sm:gap-5`}>
                                                    {assets.map((asset) => renderAssetCard(asset, isCompactList))}
                                                </div>
                                            </section>
                                        </ScrollReveal>
                                    );
                                })}
                            </div>
                        ) : (
                            <EmptyState
                                title={t('public.certificates.emptyTitle')}
                                description={t('public.certificates.emptyDescription')}
                            />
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
            <SeoHead seo={seo} title={t('public.certificates.metaTitle')} />

            <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:space-y-12 sm:px-6 sm:py-16 lg:px-8">
                {orderedSections.map((section, index) => {
                    if (!section.visible && !isEditMode) return null;
                    const body = renderSection(section.id, section.layout, section.columns);
                    return (
                        <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                            <SectionCustomizerBar
                                pageKey="certificates"
                                section={section}
                                index={index}
                                total={orderedSections.length}
                                layoutOptions={schemaLayouts[section.id]}
                                columnOptions={section.id === 'grid' ? [3, 2, 1] : [1]}
                            />
                            {body}
                        </div>
                    );
                })}
            </div>

            <Modal
                isOpen={selectedPreview !== null}
                onClose={closeViewer}
                title={selectedPreview?.title ?? ''}
                maxWidth="full"
                footer={selectedPreview && (
                    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
                            {selectedPreview.format === 'pdf' && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPdfPageNumber((current) => Math.max(1, current - 1))}
                                        disabled={pdfPageNumber <= 1}
                                        aria-label={t('public.certificates.previousPage')}
                                        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#d6c9b2] text-[#171712] hover:bg-[#eae1cf] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#27332b] dark:text-[#f3ecdd] dark:hover:bg-[#18211b]"
                                    >
                                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                    <p aria-live="polite" className="min-w-28 text-center text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                        {t('public.certificates.pageOf', { page: pdfPageNumber, total: pdfPageCount })}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setPdfPageNumber((current) => Math.min(pdfPageCount, current + 1))}
                                        disabled={pdfPageNumber >= pdfPageCount}
                                        aria-label={t('public.certificates.nextPage')}
                                        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#d6c9b2] text-[#171712] hover:bg-[#eae1cf] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#27332b] dark:text-[#f3ecdd] dark:hover:bg-[#18211b]"
                                    >
                                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setZoom((current) => Math.max(0.75, Number((current - 0.25).toFixed(2))))}
                                    disabled={zoom <= 0.75}
                                    aria-label={t('public.certificates.zoomOut')}
                                    className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#d6c9b2] text-[#171712] hover:bg-[#eae1cf] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#27332b] dark:text-[#f3ecdd] dark:hover:bg-[#18211b]"
                                >
                                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <span className="min-w-12 text-center text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                    {Math.round(zoom * 100)}%
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setZoom((current) => Math.min(1.75, Number((current + 0.25).toFixed(2))))}
                                    disabled={zoom >= 1.75}
                                    aria-label={t('public.certificates.zoomIn')}
                                    className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#d6c9b2] text-[#171712] hover:bg-[#eae1cf] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#27332b] dark:text-[#f3ecdd] dark:hover:bg-[#18211b]"
                                >
                                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={closeViewer}
                            aria-label={t('public.certificates.backToArchive')}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8a6a2f] px-4 font-semibold text-sm text-white dark:text-[#14100a] hover:bg-[#6f5322] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] focus-visible:ring-offset-2 dark:bg-[#a8853f] dark:hover:bg-[#c0a05e] dark:focus-visible:ring-[#d6bc80]"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            {t('public.certificates.backToArchive')}
                        </button>
                    </div>
                )}
            >
                {selectedPreview && (
                    <div
                        data-protected-document-viewer="true"
                        onContextMenu={(event) => event.preventDefault()}
                        onKeyDownCapture={(event) => {
                            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'p') {
                                event.preventDefault();
                                event.stopPropagation();
                            }
                        }}
                        className="flex h-[58dvh] min-h-64 select-none items-center justify-center overflow-auto rounded-lg border border-[#d6c9b2] bg-[#eae1cf] p-2 dark:border-[#27332b] dark:bg-[#18211b]"
                    >
                        {selectedPreview.format === 'pdf' ? (
                            <PdfPageCanvas
                                src={selectedPreview.src}
                                pageNumber={pdfPageNumber}
                                zoom={zoom}
                                onPageCount={handlePdfPageCount}
                                loadingLabel={t('public.certificates.viewerLoading')}
                                errorLabel={t('public.certificates.viewerError')}
                                canvasLabel={selectedPreview.alt}
                            />
                        ) : (
                            <img
                                src={selectedPreview.src}
                                alt={selectedPreview.alt}
                                draggable={false}
                                onContextMenu={(event) => event.preventDefault()}
                                className="mx-auto block select-none object-contain"
                                style={{
                                    maxWidth: `${zoom * 100}%`,
                                    maxHeight: `${zoom * 58}dvh`,
                                }}
                            />
                        )}
                    </div>
                )}
            </Modal>
        </PublicLayout>
    );
}
