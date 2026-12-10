import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
        outcome: 'accepted' | 'dismissed';
        platform: string;
    }>;
    prompt(): Promise<void>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<() => void>();

/**
 * Registers the Service Worker for offline capability, asset caching,
 * and PWA installability.
 */
export function registerServiceWorker(): void {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
        return;
    }

    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('/sw.js')
            .then((registration) => {
                // Check for updates periodically
                registration.addEventListener('updatefound', () => {
                    const installingWorker = registration.installing;
                    if (installingWorker) {
                        installingWorker.addEventListener('statechange', () => {
                            if (
                                installingWorker.state === 'installed' &&
                                navigator.serviceWorker.controller
                            ) {
                                console.info('[PWA] Versi baru aplikasi telah tersedia.');
                            }
                        });
                    }
                });
            })
            .catch((error) => {
                console.warn('[PWA] Service Worker registration failed:', error);
            });
    });

    // Capture the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e as BeforeInstallPromptEvent;
        promptListeners.forEach((listener) => listener());
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        promptListeners.forEach((listener) => listener());
        console.info('[PWA] Aplikasi telah berhasil diinstal.');
    });
}

/**
 * Hook to monitor PWA installation eligibility and trigger native install prompt.
 */
export function usePwaInstall() {
    const [isInstallable, setIsInstallable] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        // Check if already running in standalone mode (installed PWA)
        const isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            (window.navigator as unknown as { standalone?: boolean }).standalone === true;

        setIsInstalled(isStandalone);
        setIsInstallable(deferredPrompt !== null && !isStandalone);

        const updateState = () => {
            setIsInstallable(deferredPrompt !== null);
        };

        promptListeners.add(updateState);
        return () => {
            promptListeners.delete(updateState);
        };
    }, []);

    const promptInstall = async (): Promise<boolean> => {
        if (!deferredPrompt) {
            return false;
        }

        try {
            await deferredPrompt.prompt();
            const choiceResult = await deferredPrompt.userChoice;
            deferredPrompt = null;
            setIsInstallable(false);
            return choiceResult.outcome === 'accepted';
        } catch (error) {
            console.error('[PWA] Error launching install prompt:', error);
            return false;
        }
    };

    return {
        isInstallable,
        isInstalled,
        promptInstall,
    };
}
