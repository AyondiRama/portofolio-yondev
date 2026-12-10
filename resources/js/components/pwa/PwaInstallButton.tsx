import React, { useState } from 'react';
import { usePwaInstall } from '@/lib/pwa';
import { Download, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useI18n } from '@/lib/i18n';

export function PwaInstallButton() {
    const { isInstallable, promptInstall } = usePwaInstall();
    const { t } = useI18n();
    const [isDismissed, setIsDismissed] = useState(false);
    const [installing, setInstalling] = useState(false);
    const [installedSuccess, setInstalledSuccess] = useState(false);

    if (!isInstallable || isDismissed) {
        return null;
    }

    const handleInstall = async () => {
        setInstalling(true);
        const accepted = await promptInstall();
        setInstalling(false);
        if (accepted) {
            setInstalledSuccess(true);
            setTimeout(() => setIsDismissed(true), 3000);
        }
    };

    return (
        <AnimatePresence>
            <motion.aside
                aria-label={t('pwa.aria')}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.2 }}
                className="fixed bottom-20 sm:bottom-24 right-4 sm:right-8 z-50 w-[calc(100vw-2rem)] max-w-sm"
            >
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] shadow-xl text-[#171712] dark:text-[#f3ecdd]">
                    <div
                        className="h-11 w-11 shrink-0 rounded-lg bg-[#8a6a2f] dark:bg-[#a8853f] flex items-center justify-center text-white dark:text-[#14100a]"
                        aria-hidden="true"
                    >
                        {installedSuccess ? <Check className="h-5 w-5" /> : <Download className="h-5 w-5" />}
                    </div>

                    <div className="flex-1 min-w-0 pr-1">
                        <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold tracking-tight">{t('pwa.title')}</h4>
                            <span className="px-1.5 py-0.5 rounded bg-[#eae1cf] dark:bg-[#18211b] text-[#5c574b] dark:text-[#a79e8b] text-[10px] font-mono border border-[#d6c9b2] dark:border-[#27332b]">
                                PWA
                            </span>
                        </div>
                        <p className="text-xs text-[#5c574b] dark:text-[#a79e8b] truncate mt-0.5">
                            {installedSuccess ? t('pwa.installed') : t('pwa.description')}
                        </p>
                    </div>

                    {!installedSuccess && (
                        <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={handleInstall}
                                disabled={installing}
                                className="min-h-[44px] px-3.5 rounded-lg bg-[#8a6a2f] hover:bg-[#6f5322] dark:bg-[#a8853f] dark:hover:bg-[#c0a05e] text-white dark:text-[#14100a] text-xs font-semibold transition-colors disabled:opacity-50"
                            >
                                {installing ? t('pwa.installing') : t('pwa.install')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsDismissed(true)}
                                aria-label={t('pwa.dismissAria')}
                                className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd] dark:hover:bg-[#18211b] transition-colors"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>
            </motion.aside>
        </AnimatePresence>
    );
}
