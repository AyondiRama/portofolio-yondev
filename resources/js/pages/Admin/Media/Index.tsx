import React, { useEffect, useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Upload, Image as ImageIcon, Trash2, Copy, Check, FileText } from 'lucide-react';
import { formatBytes } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import { readMediaFile, type MediaCategory, type MediaReadingResult } from '@/lib/document-reader';

interface MediaItem {
    id: number;
    route_key: string;
    name: string;
    size: number;
    mime: string;
    category: MediaCategory;
    alt_text?: string | null;
    url: string;
    created_at?: string;
}

interface MediaProps {
    files?: MediaItem[];
    folders?: Array<{ id: number; name: string }>;
}

type MediaCategoryFilter = MediaCategory | 'all';

const MEDIA_CATEGORIES: MediaCategory[] = ['image', 'certificate', 'document', 'project', 'other'];
const MAX_FILE_SIZE = 20 * 1024 * 1024;

function isMediaCategory(value: string): value is MediaCategory {
    return MEDIA_CATEGORIES.some((category) => category === value);
}

export default function MediaManager({ files = [] }: MediaProps) {
    const { t } = useI18n();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const analysisAttemptRef = useRef(0);
    const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
    const [copyError, setCopyError] = useState<string | null>(null);
    const [fileToDelete, setFileToDelete] = useState<MediaItem | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisProgress, setAnalysisProgress] = useState(0);
    const [analysis, setAnalysis] = useState<MediaReadingResult | null>(null);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [sizeError, setSizeError] = useState<string | null>(null);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [categoryFilter, setCategoryFilter] = useState<MediaCategoryFilter>('all');

    const { data, post, setData, processing, errors, reset } = useForm({
        file: null as File | null,
        category: 'other' as MediaCategory,
    });

    useEffect(() => {
        if (!selectedFile || !selectedFile.type.startsWith('image/')) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(selectedFile);
        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedFile]);

    const visibleFiles =
        categoryFilter === 'all' ? files : files.filter((file) => file.category === categoryFilter);

    const clearSelection = () => {
        analysisAttemptRef.current += 1;
        setSelectedFile(null);
        setAnalysis(null);
        setAnalysisError(null);
        setAnalysisProgress(0);
        setIsAnalyzing(false);
        setSizeError(null);
        setUploadError(null);
        setData('file', null);
        setData('category', 'other');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const analyzeFile = async (file: File) => {
        if (file.size > MAX_FILE_SIZE) {
            clearSelection();
            setSizeError(t('admin.media.fileTooLarge'));
            return;
        }

        const attempt = analysisAttemptRef.current + 1;
        analysisAttemptRef.current = attempt;
        setSizeError(null);
        setUploadError(null);
        setAnalysisError(null);
        setAnalysis(null);
        setAnalysisProgress(0);
        setSelectedFile(file);
        setData('file', file);
        setData('category', 'other');
        setIsAnalyzing(true);

        try {
            const result = await readMediaFile(file, (progress) => {
                if (analysisAttemptRef.current === attempt) {
                    setAnalysisProgress(progress);
                }
            });

            if (analysisAttemptRef.current !== attempt) {
                return;
            }

            setAnalysis(result);
            setData('category', result.suggestedCategory);
        } catch {
            if (analysisAttemptRef.current === attempt) {
                setAnalysisError(t('admin.media.extractionFailed'));
            }
        } finally {
            if (analysisAttemptRef.current === attempt) {
                setIsAnalyzing(false);
            }
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selected = event.target.files?.[0];
        if (selected) {
            void analyzeFile(selected);
        }
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        const dropped = event.dataTransfer.files?.[0];
        if (dropped) {
            void analyzeFile(dropped);
        }
    };

    const handleCopy = async (url: string) => {
        setCopyError(null);

        try {
            await navigator.clipboard.writeText(url);
            setCopiedUrl(url);
            window.setTimeout(() => setCopiedUrl(null), 2000);
        } catch {
            setCopyError(t('admin.media.copyFailed'));
        }
    };

    const uploadApprovedFile = () => {
        if (!data.file || isAnalyzing) {
            return;
        }

        setUploadError(null);
        post('/admin/media', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                clearSelection();
            },
            onError: () => setUploadError(t('admin.media.uploadFailed')),
        });
    };

    const handleDelete = () => {
        if (!fileToDelete) {
            return;
        }

        router.delete(`/admin/media/${fileToDelete.route_key}`, {
            preserveScroll: true,
            onSuccess: () => setFileToDelete(null),
        });
    };

    const selectCategory = (value: string) => {
        if (value === 'all') {
            setCategoryFilter('all');
        } else if (isMediaCategory(value)) {
            setCategoryFilter(value);
        }
    };

    return (
        <AdminLayout
            title={t('admin.media.title')}
            description={t('admin.media.description')}
            actions={
                <Button
                    size="sm"
                    isLoading={processing || isAnalyzing}
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={<Upload className="h-4 w-4" />}
                >
                    {t('admin.media.uploadNew')}
                </Button>
            }
        >
            <Head title={t('admin.media.headTitle')} />

            <div className="space-y-6">
                {(sizeError || errors.file || errors.category || uploadError || copyError) && (
                    <Alert variant="error" title={t('admin.media.uploadRejected')}>
                        {sizeError || errors.file || errors.category || uploadError || copyError}
                    </Alert>
                )}

                <p className="rounded-lg border border-[#d6c9b2] bg-[#eae1cf]/50 px-4 py-3 text-sm text-[#171712] dark:border-[#343B4A] dark:bg-[#18211b] dark:text-[#f3ecdd]">
                    {t('admin.media.privacyNote')}
                </p>

                <input
                    ref={fileInputRef}
                    id="media-file-input"
                    type="file"
                    accept=".webp,.png,.jpg,.jpeg,.pdf,.docx,.xlsx,.pptx,.txt,.csv"
                    aria-label={t('admin.media.selectFromDevice')}
                    onChange={handleFileChange}
                    className="sr-only"
                />

                <div
                    onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`space-y-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
                        isDragging
                            ? 'border-[#8a6a2f] bg-[#f4ecda] dark:border-[#d6bc80] dark:bg-[#2b3327]/40'
                            : 'border-[#d6c9b2] bg-[#eae1cf]/30 dark:border-[#27332b] dark:bg-[#111a15]/60'
                    }`}
                >
                    <Upload className="mx-auto h-8 w-8 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#171712] dark:text-white">
                            {t('admin.media.dropHint')}
                        </p>
                        <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                            {t('admin.media.dropSupport')}
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        isLoading={processing || isAnalyzing}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {t('admin.media.selectFromDevice')}
                    </Button>
                </div>

                {selectedFile && (
                    <Card className="space-y-4 p-4 sm:p-5">
                        <div className="flex flex-col gap-4 sm:flex-row">
                            <div className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#d6c9b2] bg-[#eae1cf] dark:border-[#343B4A] dark:bg-[#0c1410] sm:w-44">
                                {previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt={selectedFile.name}
                                        width={176}
                                        height={128}
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-1.5 text-[#5c574b] dark:text-[#a79e8b]">
                                        <FileText className="h-8 w-8 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                        <span className="font-mono text-xs uppercase">
                                            {selectedFile.name.split('.').pop() || 'FILE'}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-3">
                                <div>
                                    <h2 className="text-base font-semibold text-[#171712] dark:text-white">
                                        {t('admin.media.reviewTitle')}
                                    </h2>
                                    <p className="mt-1 break-words text-sm text-[#5c574b] dark:text-[#a79e8b]">
                                        {selectedFile.name} · {formatBytes(selectedFile.size)}
                                    </p>
                                </div>

                                {isAnalyzing && (
                                    <p className="text-sm text-[#7a5d29] dark:text-[#d6bc80]" role="status" aria-live="polite">
                                        {t('admin.media.reading')} {t('admin.media.readingProgress', { percent: analysisProgress })}
                                    </p>
                                )}

                                {analysisError && (
                                    <p className="text-sm text-[#991B1B] dark:text-[#FDA4AF]" role="alert">
                                        {analysisError}
                                    </p>
                                )}

                                {!isAnalyzing && (
                                    <div className="max-w-sm space-y-1.5">
                                        <label
                                            htmlFor="media-category"
                                            className="block text-sm font-medium text-[#171712] dark:text-white"
                                        >
                                            {t('admin.media.suggestedCategory')}
                                        </label>
                                        <select
                                            id="media-category"
                                            value={data.category}
                                            onChange={(event) => {
                                                if (isMediaCategory(event.target.value)) {
                                                    setData('category', event.target.value);
                                                }
                                            }}
                                            className="min-h-11 w-full rounded-lg border border-[#6c675b] bg-white px-3 py-2 text-sm text-[#171712] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6a2f] dark:border-[#7a7467] dark:bg-[#111a15] dark:text-white"
                                        >
                                            {MEDIA_CATEGORIES.map((category) => (
                                                <option key={category} value={category}>
                                                    {t(`admin.media.categories.${category}`)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {analysis && (
                                    <div className="space-y-1.5">
                                        <p className="text-sm font-medium text-[#171712] dark:text-white">
                                            {t('admin.media.extractedText')}
                                        </p>
                                        {analysis.text ? (
                                            <div className="max-h-44 overflow-y-auto rounded-lg border border-[#d6c9b2] bg-[#eae1cf]/50 p-3 dark:border-[#343B4A] dark:bg-[#0c1410]">
                                                <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-[#171712] dark:text-[#f3ecdd]">
                                                    {analysis.text.slice(0, 2000)}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="text-sm text-[#5c574b] dark:text-[#a79e8b]">
                                                {t('admin.media.noTextFound')}
                                            </p>
                                        )}
                                        {analysis.truncated && (
                                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                {t('admin.media.extractionTruncated')}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-2 border-t border-[#d6c9b2] pt-3 dark:border-[#343B4A] sm:flex-row sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={clearSelection}
                                disabled={isAnalyzing || processing}
                            >
                                {t('admin.media.removeSelection')}
                            </Button>
                            <Button
                                type="button"
                                isLoading={processing}
                                onClick={uploadApprovedFile}
                                disabled={isAnalyzing || (!analysis && !analysisError)}
                            >
                                {analysisError
                                    ? t('admin.media.uploadWithoutReading')
                                    : t('admin.media.uploadApproved')}
                            </Button>
                        </div>
                    </Card>
                )}

                {files.length === 0 ? (
                    <EmptyState
                        icon={<ImageIcon className="h-8 w-8" />}
                        title={t('admin.media.emptyTitle')}
                        description={t('admin.media.emptyDescription')}
                        actionLabel={t('admin.media.emptyAction')}
                        onAction={() => fileInputRef.current?.click()}
                    />
                ) : (
                    <section className="space-y-4" aria-label={t('admin.media.title')}>
                        <div className="max-w-xs space-y-1.5">
                            <label
                                htmlFor="media-category-filter"
                                className="block text-sm font-medium text-[#171712] dark:text-white"
                            >
                                {t('admin.media.categoryFilter')}
                            </label>
                            <select
                                id="media-category-filter"
                                value={categoryFilter}
                                onChange={(event) => selectCategory(event.target.value)}
                                className="min-h-11 w-full rounded-lg border border-[#6c675b] bg-white px-3 py-2 text-sm text-[#171712] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6a2f] dark:border-[#7a7467] dark:bg-[#111a15] dark:text-white"
                            >
                                <option value="all">{t('admin.media.categories.all')}</option>
                                {MEDIA_CATEGORIES.map((category) => (
                                    <option key={category} value={category}>
                                        {t(`admin.media.categories.${category}`)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {visibleFiles.length === 0 ? (
                            <p className="rounded-lg border border-[#d6c9b2] px-4 py-5 text-sm text-[#5c574b] dark:border-[#343B4A] dark:text-[#a79e8b]">
                                {t('admin.media.noFilteredFiles')}
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {visibleFiles.map((file) => {
                                    const isImage = file.mime.startsWith('image/');
                                    const extension = file.name.split('.').pop() || 'FILE';

                                    return (
                                        <Card key={file.id} className="flex flex-col justify-between space-y-3 p-3.5">
                                            <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border border-[#d6c9b2] bg-[#eae1cf] dark:border-[#27332b] dark:bg-[#0c1410]">
                                                {isImage ? (
                                                    <img
                                                        src={file.url}
                                                        alt={file.alt_text || file.name}
                                                        width={320}
                                                        height={144}
                                                        loading="lazy"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center gap-1.5 text-[#5c574b] dark:text-[#a79e8b]">
                                                        <FileText className="h-8 w-8 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                                        <span className="font-mono text-xs uppercase">{extension}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 space-y-1">
                                                <p className="truncate text-xs font-semibold text-[#171712] dark:text-white" title={file.name}>
                                                    {file.name}
                                                </p>
                                                <p className="truncate font-mono text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                    {formatBytes(file.size)} | {file.mime}
                                                </p>
                                                <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                    {t(`admin.media.categories.${file.category}`)}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between border-t border-[#d6c9b2] pt-2 dark:border-[#27332b]">
                                                <button
                                                    type="button"
                                                    onClick={() => void handleCopy(file.url)}
                                                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#7a5d29] transition-colors hover:bg-[#eae1cf] active:bg-[#E2DFD5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6a2f] dark:text-[#d6bc80] dark:hover:bg-[#18211b]"
                                                >
                                                    {copiedUrl === file.url ? (
                                                        <>
                                                            <Check className="h-3.5 w-3.5 text-[#065F46] dark:text-[#34D399]" aria-hidden="true" />
                                                            <span>{t('actions.copied')}</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                                            <span>{t('admin.media.copyUrl')}</span>
                                                        </>
                                                    )}
                                                </button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={t('admin.media.deleteAria', { name: file.name })}
                                                    onClick={() => setFileToDelete(file)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                                                </Button>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}
            </div>

            {fileToDelete && (
                <Modal
                    isOpen={Boolean(fileToDelete)}
                    onClose={() => setFileToDelete(null)}
                    title={t('admin.media.deleteTitle')}
                    description={t('admin.media.deleteDescription', { name: fileToDelete.name })}
                    footer={
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button variant="outline" size="sm" onClick={() => setFileToDelete(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>
                                {t('admin.media.deleteConfirm')}
                            </Button>
                        </div>
                    }
                >
                    <Alert variant="error">{t('admin.media.deleteNotice')}</Alert>
                </Modal>
            )}
        </AdminLayout>
    );
}
