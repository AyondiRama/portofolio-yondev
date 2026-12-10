export type MediaCategory = 'image' | 'certificate' | 'document' | 'project' | 'other';

export interface MediaReadingResult {
    text: string;
    suggestedCategory: MediaCategory;
    supported: boolean;
    truncated: boolean;
}

type ReadingProgress = (progress: number) => void;

const TEXT_LIMIT = 50000;

function getExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() ?? '';
}

function suggestCategory(filename: string, mime: string, text: string): MediaCategory {
    const searchableText = `${filename} ${text}`.toLocaleLowerCase('id');

    if (/\b(certificate|sertifikat|credential|certification|sertifikasi|kelulusan)\b/.test(searchableText)) {
        return 'certificate';
    }

    if (/\b(project|proyek|portfolio|portofolio|screenshot|mockup|wireframe)\b/.test(searchableText)) {
        return 'project';
    }

    if (mime.startsWith('image/')) {
        return 'image';
    }

    if (text.trim() !== '') {
        return 'document';
    }

    return 'other';
}

async function createOcrWorker(onProgress: ReadingProgress) {
    const { createWorker } = await import('tesseract.js');

    return createWorker(['ind', 'eng'], undefined, {
        langPath: 'https://tessdata.projectnaptha.com/4.0.0',
        logger: (message) => {
            if (typeof message.progress === 'number') {
                onProgress(message.progress);
            }
        },
    });
}

async function extractPdfText(file: File, onProgress: ReadingProgress): Promise<string> {
    const pdfjs = await import('pdfjs-dist');
    const workerAsset = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');

    pdfjs.GlobalWorkerOptions.workerSrc = workerAsset.default;

    const loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
    const document = await loadingTask.promise;
    let ocrWorker: Awaited<ReturnType<typeof createOcrWorker>> | null = null;
    let ocrPageCount = 0;
    let completedOcrPages = 0;
    const pageTexts: string[] = [];

    try {
        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
            const page = await document.getPage(pageNumber);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
                .map((item) => ('str' in item ? item.str : ''))
                .join(' ')
                .trim();

            if (pageText.length > 0) {
                pageTexts.push(pageText);
                onProgress(Math.round((pageNumber / document.numPages) * 100));
                continue;
            }

            ocrPageCount += 1;
            if (!ocrWorker) {
                ocrWorker = await createOcrWorker((progress) => {
                    const overallProgress = (completedOcrPages + progress) / ocrPageCount;
                    onProgress(Math.round(overallProgress * 100));
                });
            }

            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = window.document.createElement('canvas');
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const renderTask = page.render({ canvas, viewport });

            await renderTask.promise;

            const recognized = await ocrWorker.recognize(canvas);
            pageTexts.push(recognized.data.text);
            completedOcrPages += 1;
            canvas.width = 0;
            canvas.height = 0;
            onProgress(Math.round((pageNumber / document.numPages) * 100));
        }
    } finally {
        await ocrWorker?.terminate();
        await loadingTask.destroy();
    }

    return pageTexts.join('\n');
}

async function extractDocxText(file: File): Promise<string> {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });

    return result.value;
}

function parseXml(source: string): Document {
    const xml = new DOMParser().parseFromString(source, 'application/xml');

    if (xml.getElementsByTagName('parsererror').length > 0) {
        throw new Error('The document contains invalid XML.');
    }

    return xml;
}

async function loadZip(file: File) {
    const JSZip = (await import('jszip')).default;

    return JSZip.loadAsync(await file.arrayBuffer());
}

async function extractXlsxText(file: File): Promise<string> {
    const zip = await loadZip(file);
    const sharedStringsFile = zip.file('xl/sharedStrings.xml');
    const sharedStringsXml = sharedStringsFile
        ? parseXml(await sharedStringsFile.async('string'))
        : null;
    const sharedStrings = sharedStringsXml
        ? Array.from(sharedStringsXml.getElementsByTagNameNS('*', 'si')).map((item) => item.textContent ?? '')
        : [];
    const sheetPaths = Object.keys(zip.files)
        .filter((path) => /^xl\/worksheets\/sheet\d+\.xml$/.test(path))
        .sort((left, right) => {
            const leftNumber = Number(left.match(/sheet(\d+)\.xml$/)?.[1] ?? 0);
            const rightNumber = Number(right.match(/sheet(\d+)\.xml$/)?.[1] ?? 0);

            return leftNumber - rightNumber;
        });
    const rows: string[] = [];

    for (const sheetPath of sheetPaths) {
        const sheetFile = zip.file(sheetPath);
        if (!sheetFile) {
            continue;
        }

        const sheetXml = parseXml(await sheetFile.async('string'));
        const sheetRows = Array.from(sheetXml.getElementsByTagNameNS('*', 'row'));

        for (const row of sheetRows) {
            const cellTexts = Array.from(row.getElementsByTagNameNS('*', 'c')).map((cell) => {
                const cellType = cell.getAttribute('t');
                const value = cell.getElementsByTagNameNS('*', 'v').item(0)?.textContent ?? '';

                if (cellType === 's') {
                    return sharedStrings[Number(value)] ?? '';
                }

                if (cellType === 'inlineStr') {
                    return cell.getElementsByTagNameNS('*', 'is').item(0)?.textContent ?? '';
                }

                return value;
            });

            rows.push(cellTexts.join(' '));
        }
    }

    return rows.join('\n');
}

async function extractPptxText(file: File): Promise<string> {
    const zip = await loadZip(file);
    const slidePaths = Object.keys(zip.files)
        .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
        .sort((left, right) => {
            const leftNumber = Number(left.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
            const rightNumber = Number(right.match(/slide(\d+)\.xml$/)?.[1] ?? 0);

            return leftNumber - rightNumber;
        });
    const slideTexts: string[] = [];

    for (const slidePath of slidePaths) {
        const slideFile = zip.file(slidePath);
        if (!slideFile) {
            continue;
        }

        const slideXml = parseXml(await slideFile.async('string'));
        const text = Array.from(slideXml.getElementsByTagNameNS('*', 't'))
            .map((item) => item.textContent ?? '')
            .join(' ');

        slideTexts.push(text);
    }

    return slideTexts.join('\n');
}

export async function readMediaFile(
    file: File,
    onProgress: ReadingProgress = () => undefined,
): Promise<MediaReadingResult> {
    const extension = getExtension(file.name);
    const imageFile = file.type.startsWith('image/');
    const supported = imageFile || ['pdf', 'docx', 'xlsx', 'pptx', 'txt', 'csv'].includes(extension);
    let text = '';

    onProgress(0);

    if (imageFile) {
        const worker = await createOcrWorker(onProgress);

        try {
            const recognized = await worker.recognize(file);
            text = recognized.data.text;
        } finally {
            await worker.terminate();
        }
    } else if (extension === 'pdf') {
        text = await extractPdfText(file, onProgress);
    } else if (extension === 'docx') {
        text = await extractDocxText(file);
    } else if (extension === 'xlsx') {
        text = await extractXlsxText(file);
    } else if (extension === 'pptx') {
        text = await extractPptxText(file);
    } else if (extension === 'txt' || extension === 'csv') {
        text = await file.text();
    }

    const truncated = text.length > TEXT_LIMIT;
    const previewText = text.slice(0, TEXT_LIMIT);

    onProgress(100);

    return {
        text: previewText,
        suggestedCategory: suggestCategory(file.name, file.type, previewText),
        supported,
        truncated,
    };
}
