import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import { FileText, Trash2, Upload } from 'lucide-react';

export interface FileUploadProps {
    id: string;
    label: string;
    accept?: string;
    maxSizeKb?: number;
    currentUrl?: string | null;
    currentLabel?: string;
    helpText?: string;
    error?: string;
    required?: boolean;
    onFileSelected: (file: File | null) => void;
    onRemoveCurrent?: () => void;
}

export function FileUpload({
    id,
    label,
    accept,
    maxSizeKb = 1024,
    currentUrl,
    currentLabel,
    helpText,
    error,
    required = false,
    onFileSelected,
    onRemoveCurrent,
}: FileUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [clientError, setClientError] = useState<string | null>(null);
    const { t } = useI18n();

    const messageId = `${id}-message`;
    const sizeLabel = maxSizeKb >= 1024 ? `${maxSizeKb / 1024} MB` : `${maxSizeKb} KB`;
    const isImage = accept?.includes('image') ?? false;
    const activeError = clientError || error;
    const showCurrent = !selectedFile && Boolean(currentUrl);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;

        if (!file) {
            setSelectedFile(null);
            setClientError(null);
            onFileSelected(null);
            return;
        }

        if (file.size > maxSizeKb * 1024) {
            setSelectedFile(null);
            setClientError(t('ui.fileTooLarge', { size: sizeLabel }));
            if (inputRef.current) {
                inputRef.current.value = '';
            }
            onFileSelected(null);
            return;
        }

        setSelectedFile(file);
        setClientError(null);
        onFileSelected(file);
    };

    const clearSelection = () => {
        setSelectedFile(null);
        setClientError(null);
        if (inputRef.current) {
            inputRef.current.value = '';
        }
        onFileSelected(null);
    };

    return (
        <div className="w-full space-y-1.5">
            <label htmlFor={id} className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]">
                {label}
                {required && (
                    <span className="ml-1 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true">
                        *
                    </span>
                )}
            </label>

            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={accept}
                aria-invalid={activeError ? true : undefined}
                aria-describedby={activeError || helpText ? messageId : undefined}
                onChange={handleChange}
                className="sr-only peer"
            />

            <label
                htmlFor={id}
                className={cn(
                    'flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-4 text-xs font-semibold transition-colors',
                    'bg-[#eae1cf]/30 text-[#171712] dark:bg-[#18211b]/40 dark:text-white',
                    'peer-focus-visible:ring-2 peer-focus-visible:ring-[#8a6a2f] peer-focus-visible:ring-offset-2',
                    'dark:peer-focus-visible:ring-[#d6bc80] dark:peer-focus-visible:ring-offset-[#111a15]',
                    activeError
                        ? 'border-[#991B1B] dark:border-[#FDA4AF]'
                        : 'border-[#d6c9b2] hover:border-[#6c675b] dark:border-[#27332b] dark:hover:border-[#7a7467]',
                )}
            >
                <Upload className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                <span>{selectedFile ? t('ui.changeFile') : t('ui.chooseFile')}</span>
            </label>

            {selectedFile && (
                <div className="flex items-center gap-2 rounded-lg border border-[#d6c9b2] bg-white px-3 py-2 text-xs dark:border-[#27332b] dark:bg-[#111a15]">
                    <FileText className="h-4 w-4 shrink-0 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate font-mono text-[#171712] dark:text-[#f3ecdd]">
                        {selectedFile.name}
                    </span>
                    <button
                        type="button"
                        aria-label={t('ui.cancelSelection')}
                        onClick={clearSelection}
                        className="rounded p-1 text-[#5c574b] transition-colors hover:text-[#991B1B] dark:text-[#a79e8b] dark:hover:text-[#FDA4AF]"
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            {showCurrent && (
                <div className="flex items-center gap-3 rounded-lg border border-[#d6c9b2] bg-white p-2.5 dark:border-[#27332b] dark:bg-[#111a15]">
                    {isImage ? (
                        <img
                            src={currentUrl ?? ''}
                            alt={currentLabel || t('ui.currentFile')}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded border border-[#d6c9b2] object-cover dark:border-[#27332b]"
                        />
                    ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-[#eae1cf] dark:bg-[#18211b]">
                            <FileText className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                        </span>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#171712] dark:text-[#f3ecdd]">
                            {currentLabel || t('ui.currentFile')}
                        </p>
                        <a
                            href={currentUrl ?? '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#7a5d29] hover:underline dark:text-[#d6bc80]"
                        >
                            {t('ui.viewCurrentFile')}
                        </a>
                    </div>
                    {onRemoveCurrent && (
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t('ui.removeCurrentFile')}
                            onClick={onRemoveCurrent}
                        >
                            <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                        </Button>
                    )}
                </div>
            )}

            {activeError ? (
                <p
                    id={messageId}
                    role="alert"
                    className="mt-1 text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]"
                >
                    {activeError}
                </p>
            ) : helpText ? (
                <p id={messageId} className="mt-1 text-xs text-[#5c574b] dark:text-[#a79e8b]">
                    {helpText}
                </p>
            ) : null}
        </div>
    );
}
