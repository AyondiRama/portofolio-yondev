import React, { useEffect, useRef, useState } from 'react';

interface PdfPageCanvasProps {
    src: string;
    pageNumber?: number;
    zoom?: number;
    lazy?: boolean;
    onPageCount?: (pageCount: number) => void;
    loadingLabel: string;
    errorLabel: string;
    className?: string;
    canvasLabel: string;
}

type PreviewStatus = 'loading' | 'ready' | 'error';

export function PdfPageCanvas({
    src,
    pageNumber = 1,
    zoom = 1,
    lazy = false,
    onPageCount,
    loadingLabel,
    errorLabel,
    className = '',
    canvasLabel,
}: PdfPageCanvasProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const onPageCountRef = useRef(onPageCount);
    const [isNearViewport, setIsNearViewport] = useState(!lazy);
    const [status, setStatus] = useState<PreviewStatus>('loading');

    useEffect(() => {
        onPageCountRef.current = onPageCount;
    }, [onPageCount]);

    useEffect(() => {
        if (!lazy) {
            setIsNearViewport(true);
            return;
        }

        const container = containerRef.current;
        if (!container || !('IntersectionObserver' in window)) {
            setIsNearViewport(true);
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsNearViewport(true);
                observer.disconnect();
            }
        }, { rootMargin: '180px' });

        observer.observe(container);

        return () => observer.disconnect();
    }, [lazy]);

    useEffect(() => {
        if (!isNearViewport) {
            return;
        }

        let cancelled = false;
        let cancelRender: (() => void) | undefined;
        let destroyLoadingTask: (() => void) | undefined;
        const canvas = canvasRef.current;

        if (canvas) {
            canvas.width = 0;
            canvas.height = 0;
        }

        setStatus('loading');

        const renderPage = async (): Promise<void> => {
            try {
                const pdfjs = await import('pdfjs-dist');
                const workerAsset = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');

                pdfjs.GlobalWorkerOptions.workerSrc = workerAsset.default;

                const loadingTask = pdfjs.getDocument({ url: src });
                destroyLoadingTask = () => {
                    void loadingTask.destroy();
                };

                const document = await loadingTask.promise;
                onPageCountRef.current?.(document.numPages);

                const page = await document.getPage(pageNumber);
                const renderCanvas = canvasRef.current;
                const container = containerRef.current;

                if (cancelled || !renderCanvas || !container) {
                    return;
                }

                const baseViewport = page.getViewport({ scale: 1 });
                const availableWidth = Math.max(container.clientWidth - 24, 80);
                const availableHeight = Math.max(container.clientHeight - 24, 80);
                const fitScale = Math.min(
                    availableWidth / baseViewport.width,
                    availableHeight / baseViewport.height,
                );
                const viewport = page.getViewport({ scale: fitScale * zoom });

                renderCanvas.width = Math.ceil(viewport.width);
                renderCanvas.height = Math.ceil(viewport.height);
                renderCanvas.style.width = `${viewport.width}px`;
                renderCanvas.style.height = `${viewport.height}px`;

                const renderTask = page.render({ canvas: renderCanvas, viewport });
                cancelRender = () => renderTask.cancel();
                await renderTask.promise;

                if (!cancelled) {
                    setStatus('ready');
                }
            } catch {
                if (!cancelled) {
                    setStatus('error');
                }
            }
        };

        void renderPage();

        return () => {
            cancelled = true;
            cancelRender?.();
            destroyLoadingTask?.();
        };
    }, [isNearViewport, pageNumber, src, zoom]);

    return (
        <div
            ref={containerRef}
            role="img"
            aria-label={canvasLabel}
            aria-busy={status === 'loading'}
            onContextMenu={(event) => event.preventDefault()}
            className={`flex h-full w-full items-center justify-center overflow-auto ${className}`}
        >
            {status !== 'ready' && (
                <span role={status === 'error' ? 'status' : undefined} className="px-4 text-center text-xs text-[#5c574b] dark:text-[#a79e8b]">
                    {status === 'error' ? errorLabel : loadingLabel}
                </span>
            )}
            <canvas
                ref={canvasRef}
                aria-label={canvasLabel}
                aria-hidden={status !== 'ready'}
                className={status === 'ready'
                    ? `block select-none ${lazy ? 'max-h-full max-w-full' : ''}`
                    : 'hidden'}
            />
        </div>
    );
}
