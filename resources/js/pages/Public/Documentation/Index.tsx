import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Camera, Eye, ZoomIn, ZoomOut } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { ScrollReveal } from '@/components/motion';
import {
    photoOriginals,
    portfolioOriginalUrl,
    portfolioThumbnailUrl,
    type PortfolioOriginalAsset,
    type PortfolioPhotoCollection,
} from '@/lib/portfolio-originals';
import { useI18n } from '@/lib/i18n';

interface DocumentationIndexProps {
    seo?: SeoMetadata;
}

const PHOTO_COLLECTIONS: PortfolioPhotoCollection[] = [
    'speaker-workshop',
    'bem-goes-to-desa',
    'research',
    'field-documentation',
    'mentoring',
    'grandpix',
    'awards',
    'aras-itc',
];

export default function DocumentationIndex({ seo }: DocumentationIndexProps) {
    const { t, locale } = useI18n();
    const [selectedPhoto, setSelectedPhoto] = useState<PortfolioOriginalAsset | null>(null);
    const [failedPreviewFiles, setFailedPreviewFiles] = useState<Record<string, boolean>>({});
    const [zoom, setZoom] = useState(1);

    const collectionLabels: Record<PortfolioPhotoCollection, string> = {
        'speaker-workshop': t('public.documentation.speakerWorkshopCollection'),
        awards: t('public.documentation.awardsCollection'),
        'aras-itc': t('public.documentation.arasCollection'),
        'bem-goes-to-desa': t('public.documentation.bemCollection'),
        'field-documentation': t('public.documentation.fieldCollection'),
        grandpix: t('public.documentation.grandpixCollection'),
        research: t('public.documentation.researchCollection'),
        mentoring: t('public.documentation.mentoringCollection'),
    };
    const collectionDescriptions: Partial<Record<PortfolioPhotoCollection, string>> = {
        'speaker-workshop': t('public.documentation.speakerWorkshopDescription'),
    };
    const photoCountLabel = (count: number) => t(
        count === 1 ? 'public.documentation.photoCountSingular' : 'public.documentation.photoCount',
        { count },
    );
    const activeCollections = PHOTO_COLLECTIONS.filter((collection) => (
        photoOriginals.some((asset) => asset.collection === collection)
    ));

    useEffect(() => {
        setZoom(1);
    }, [selectedPhoto?.filename]);

    const closeViewer = () => {
        setSelectedPhoto(null);
    };

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.documentation.metaTitle')} />

            <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:space-y-12 sm:px-6 sm:py-16 lg:px-8">
                <header className="max-w-3xl space-y-5">
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        {t('public.documentation.eyebrow')}
                    </p>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#171712] dark:text-white sm:text-5xl">
                        {t('public.documentation.title')}
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe] sm:text-base">
                        {t('public.documentation.intro')}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex min-h-10 items-center rounded-full border border-[#d6c9b2] bg-white/80 px-3 text-xs font-semibold text-[#171712] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#e8dfce]">
                            <span className="mr-1.5 font-mono accent-text">{photoOriginals.length}</span>
                            {t('public.documentation.photosLabel')}
                        </span>
                        <span className="inline-flex min-h-10 items-center rounded-full border border-[#d6c9b2] bg-white/80 px-3 text-xs font-semibold text-[#171712] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#e8dfce]">
                            {t('public.documentation.collectionCount', { count: activeCollections.length })}
                        </span>
                        <Link
                            href="/certificates"
                            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#d6c9b2] bg-white/80 px-3 text-xs font-semibold text-[#7a5d29] transition-colors hover:border-[#8a6a2f] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#d6bc80] dark:hover:border-[#d6bc80]"
                        >
                            {t('public.documentation.showCertificates')}
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </header>

                {photoOriginals.length === 0 ? (
                    <EmptyState
                        icon={<Camera className="h-8 w-8" aria-hidden="true" />}
                        title={t('public.documentation.emptyTitle')}
                        description={t('public.documentation.emptyDescription')}
                    />
                ) : (
                    <div className="space-y-10 sm:space-y-12">
                        {PHOTO_COLLECTIONS.map((collection) => {
                            const assets = photoOriginals.filter((asset) => asset.collection === collection);

                            if (assets.length === 0) {
                                return null;
                            }

                            return (
                                <ScrollReveal key={collection} duration={0.45}>
                                    <section
                                        aria-labelledby={`documentation-${collection}-heading`}
                                        className="space-y-4"
                                    >
                                        <div className="space-y-3 border-b border-[#d6c9b2] pb-3 dark:border-[#27332b]">
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <h2
                                                    id={`documentation-${collection}-heading`}
                                                    className="text-lg font-semibold text-[#171712] dark:text-white sm:text-xl"
                                                >
                                                    {collectionLabels[collection]}
                                                </h2>
                                                <span className="font-mono text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                    {photoCountLabel(assets.length)}
                                                </span>
                                            </div>
                                            {collectionDescriptions[collection] && (
                                                <p className="max-w-5xl text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe]">
                                                    {collectionDescriptions[collection]}
                                                </p>
                                            )}
                                        </div>

                                        <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                                            {assets.map((asset) => {
                                                const title = asset.title[locale];
                                                const description = asset.description[locale];
                                                const alt = asset.alt?.[locale] ?? title;

                                                return (
                                                    <Card key={asset.filename} className="flex h-full flex-col overflow-hidden p-0">
                                                        {failedPreviewFiles[asset.filename] ? (
                                                            <div
                                                                role="status"
                                                                className="flex aspect-[4/3] items-center justify-center bg-[#eae1cf] px-5 text-center text-sm text-[#5c574b] dark:bg-[#18211b] dark:text-[#d8cfbe]"
                                                            >
                                                                {t('public.documentation.previewUnavailable')}
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedPhoto(asset)}
                                                                onContextMenu={(event) => event.preventDefault()}
                                                                aria-label={t('public.documentation.openPreview', { title })}
                                                                aria-haspopup="dialog"
                                                                className="group relative flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden bg-[#eae1cf] p-3 transition-colors hover:bg-[#E3E0D7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8a6a2f] dark:bg-[#18211b] dark:hover:bg-[#202530] dark:focus-visible:ring-[#d6bc80]"
                                                            >
                                                                <img
                                                                    src={portfolioThumbnailUrl(asset)}
                                                                    alt={alt}
                                                                    width={asset.width ?? 1000}
                                                                    height={asset.height ?? 700}
                                                                    loading="lazy"
                                                                    decoding="async"
                                                                    draggable={false}
                                                                    onError={() => setFailedPreviewFiles((current) => ({ ...current, [asset.filename]: true }))}
                                                                    onContextMenu={(event) => event.preventDefault()}
                                                                    className="pointer-events-none max-h-full max-w-full select-none object-contain transition-transform duration-300 group-hover:scale-[1.025] motion-reduce:transform-none motion-reduce:transition-none"
                                                                />
                                                            </button>
                                                        )}

                                                        <div className="flex flex-1 flex-col gap-3 p-5">
                                                            <h3 className="break-words text-base font-bold leading-snug text-[#171712] dark:text-white">
                                                                {title}
                                                            </h3>
                                                            <p className="flex-1 text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe]">
                                                                {description}
                                                            </p>
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelectedPhoto(asset)}
                                                                aria-haspopup="dialog"
                                                                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-semibold text-[#7a5d29] underline decoration-[#8a6a2f]/40 underline-offset-4 hover:decoration-[#8a6a2f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] sm:w-fit sm:justify-start dark:text-[#d6bc80] dark:decoration-[#d6bc80]/40 dark:hover:decoration-[#d6bc80] dark:focus-visible:ring-[#d6bc80]"
                                                            >
                                                                <Eye className="h-4 w-4" aria-hidden="true" />
                                                                {t('public.documentation.openPreview', { title })}
                                                            </button>
                                                        </div>
                                                    </Card>
                                                );
                                            })}
                                        </div>
                                    </section>
                                </ScrollReveal>
                            );
                        })}
                    </div>
                )}
            </div>

            <Modal
                isOpen={selectedPhoto !== null}
                onClose={closeViewer}
                title={selectedPhoto?.title[locale] ?? ''}
                maxWidth="full"
                footer={selectedPhoto && (
                    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setZoom((current) => Math.max(0.75, Number((current - 0.25).toFixed(2))))}
                                disabled={zoom <= 0.75}
                                aria-label={t('public.documentation.zoomOut')}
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
                                aria-label={t('public.documentation.zoomIn')}
                                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#d6c9b2] text-[#171712] hover:bg-[#eae1cf] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#27332b] dark:text-[#f3ecdd] dark:hover:bg-[#18211b]"
                            >
                                <ZoomIn className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={closeViewer}
                            aria-label={t('public.documentation.backToDocumentation')}
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8a6a2f] px-4 text-sm font-semibold text-white dark:text-[#14100a] hover:bg-[#6f5322] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] focus-visible:ring-offset-2 dark:bg-[#a8853f] dark:hover:bg-[#c0a05e] dark:focus-visible:ring-[#d6bc80]"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            {t('public.documentation.backToDocumentation')}
                        </button>
                    </div>
                )}
            >
                {selectedPhoto && (
                    <div
                        data-protected-document-viewer="true"
                        onContextMenu={(event) => event.preventDefault()}
                        onCopy={(event) => event.preventDefault()}
                        onCut={(event) => event.preventDefault()}
                        onDragStart={(event) => event.preventDefault()}
                        onKeyDownCapture={(event) => {
                            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'p') {
                                event.preventDefault();
                                event.stopPropagation();
                            }
                        }}
                        className="flex h-[58dvh] min-h-64 items-center justify-center overflow-auto rounded-lg border border-[#d6c9b2] bg-[#eae1cf] p-2 select-none dark:border-[#27332b] dark:bg-[#18211b]"
                    >
                        <img
                            src={portfolioOriginalUrl(selectedPhoto)}
                            alt={selectedPhoto.alt?.[locale] ?? selectedPhoto.title[locale]}
                            draggable={false}
                            onContextMenu={(event) => event.preventDefault()}
                            className="mx-auto block select-none object-contain"
                            style={{
                                maxWidth: `${zoom * 100}%`,
                                maxHeight: `${zoom * 58}dvh`,
                            }}
                        />
                    </div>
                )}
            </Modal>
        </PublicLayout>
    );
}
