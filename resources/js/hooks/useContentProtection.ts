import { useEffect } from 'react';

const EDITABLE_OR_ALLOWED_SELECTOR = 'input, textarea, select, [contenteditable="true"], [data-allow-copy="true"]';
const MEDIA_OR_DOWNLOAD_SELECTOR = 'img, picture, video, canvas, svg, a[download]';

function isEditableOrAllowed(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest(EDITABLE_OR_ALLOWED_SELECTOR));
}

function isProtectedMedia(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest(MEDIA_OR_DOWNLOAD_SELECTOR));
}

/**
 * Deters right-click inspection, text/image copying, dragging, saving, and
 * DevTools keyboard shortcuts across public portfolio pages while keeping
 * form fields, search inputs, and accessible keyboard navigation usable.
 */
export function useContentProtection(): void {
    useEffect(() => {
        const root = document.documentElement;
        root.classList.add('content-protection-active');

        const blockContextMenu = (event: MouseEvent): void => {
            if (!isEditableOrAllowed(event.target)) {
                event.preventDefault();
            }
        };

        const blockDragStart = (event: DragEvent): void => {
            if (isProtectedMedia(event.target) || !isEditableOrAllowed(event.target)) {
                event.preventDefault();
            }
        };

        const blockClipboardAction = (event: ClipboardEvent): void => {
            if (!isEditableOrAllowed(event.target)) {
                event.preventDefault();
            }
        };

        const blockTextSelection = (event: Event): void => {
            if (!isEditableOrAllowed(event.target)) {
                event.preventDefault();
            }
        };

        const blockProtectedShortcuts = (event: KeyboardEvent): void => {
            const key = event.key.toUpperCase();
            const hasPrimaryModifier = event.ctrlKey || event.metaKey;

            const isDevToolsOrSaveShortcut =
                event.key === 'F12' ||
                (hasPrimaryModifier && event.shiftKey && ['I', 'J', 'C', 'K'].includes(key)) ||
                (event.metaKey && event.altKey && ['I', 'J', 'C', 'U'].includes(key)) ||
                (hasPrimaryModifier && !event.shiftKey && ['U', 'S', 'P'].includes(key));

            if (isDevToolsOrSaveShortcut) {
                event.preventDefault();
                event.stopPropagation();

                return;
            }

            if (hasPrimaryModifier && !event.shiftKey && !isEditableOrAllowed(event.target) && ['C', 'X', 'A'].includes(key)) {
                event.preventDefault();
            }
        };

        document.addEventListener('contextmenu', blockContextMenu);
        document.addEventListener('dragstart', blockDragStart);
        document.addEventListener('copy', blockClipboardAction);
        document.addEventListener('cut', blockClipboardAction);
        document.addEventListener('selectstart', blockTextSelection);
        document.addEventListener('keydown', blockProtectedShortcuts, { capture: true });

        return () => {
            root.classList.remove('content-protection-active');
            document.removeEventListener('contextmenu', blockContextMenu);
            document.removeEventListener('dragstart', blockDragStart);
            document.removeEventListener('copy', blockClipboardAction);
            document.removeEventListener('cut', blockClipboardAction);
            document.removeEventListener('selectstart', blockTextSelection);
            document.removeEventListener('keydown', blockProtectedShortcuts, { capture: true });
        };
    }, []);
}
