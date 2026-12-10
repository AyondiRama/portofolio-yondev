import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useI18n } from '@/lib/i18n';
import { ShieldAlert, Home, RefreshCw } from 'lucide-react';

interface ErrorProps {
    status?: number;
}

export default function Error({ status = 404 }: ErrorProps) {
    const { t } = useI18n();

    const errorConfigs: Record<number, { title: string; desc: string; badge: string }> = {
        403: {
            badge: t('adminSystem.error.forbiddenBadge'),
            title: t('adminSystem.error.forbiddenTitle'),
            desc: t('adminSystem.error.forbiddenDesc'),
        },
        404: {
            badge: t('adminSystem.error.notFoundBadge'),
            title: t('adminSystem.error.notFoundTitle'),
            desc: t('adminSystem.error.notFoundDesc'),
        },
        429: {
            badge: t('adminSystem.error.tooManyBadge'),
            title: t('adminSystem.error.tooManyTitle'),
            desc: t('adminSystem.error.tooManyDesc'),
        },
        500: {
            badge: t('adminSystem.error.serverBadge'),
            title: t('adminSystem.error.serverTitle'),
            desc: t('adminSystem.error.serverDesc'),
        },
        503: {
            badge: t('adminSystem.error.unavailableBadge'),
            title: t('adminSystem.error.unavailableTitle'),
            desc: t('adminSystem.error.unavailableDesc'),
        },
    };

    const current = errorConfigs[status] || errorConfigs[404];

    return (
        <div className="min-h-screen bg-[#f3ecdd] text-[#171712] dark:bg-[#0c1410] dark:text-[#f3ecdd] flex flex-col justify-between p-4 sm:p-6">
            <Head title={`${current.badge} | AYONDEV`} />

            <header className="max-w-5xl w-full mx-auto flex justify-end">
                <ThemeToggle showLabel />
            </header>

            <main className="max-w-md w-full mx-auto studio-surface rounded-2xl p-8 sm:p-10 text-center space-y-6 shadow-sm">
                <div
                    className="h-14 w-14 rounded-xl bg-[#f4ecda] dark:bg-[#2b3327]/60 border border-[#ddcdae] dark:border-[#a8853f]/50 flex items-center justify-center text-[#7a5d29] dark:text-[#d6bc80] mx-auto"
                    aria-hidden="true"
                >
                    <ShieldAlert className="h-7 w-7" />
                </div>

                <div className="space-y-2">
                    <span className="text-xs font-mono font-bold text-[#7a5d29] dark:text-[#d6bc80] uppercase tracking-wider">
                        {current.badge}
                    </span>
                    <h1 className="text-2xl font-extrabold text-[#171712] dark:text-white">
                        {current.title}
                    </h1>
                    <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] leading-relaxed">
                        {current.desc}
                    </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link href="/">
                        <Button size="sm" variant="primary" leftIcon={<Home className="h-4 w-4" />}>
                            {t('adminSystem.error.backHome')}
                        </Button>
                    </Link>

                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => window.location.reload()}
                        leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                    >
                        {t('actions.refresh')}
                    </Button>
                </div>
            </main>

            <footer className="text-center text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                AYONDEV Engineering Studio
            </footer>
        </div>
    );
}
