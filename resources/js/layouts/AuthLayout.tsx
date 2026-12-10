import React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Shield } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useI18n } from '@/lib/i18n';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    const { t } = useI18n();

    return (
        <div className="min-h-screen bg-[#f3ecdd] text-[#171712] dark:bg-[#0c1410] dark:text-[#f3ecdd] flex flex-col justify-between p-4 sm:p-6 transition-colors duration-200">
            <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2 py-2">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-lg text-xs font-semibold text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd] dark:hover:bg-[#18211b] transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{t('auth.backToSite')}</span>
                </Link>
                <div className="flex items-center gap-2">
                    <LanguageSwitcher />
                    <ThemeToggle showLabel />
                </div>
            </header>

            <main className="w-full max-w-md mx-auto my-8 space-y-6">
                <div className="text-center space-y-3">
                    <Link href="/" className="inline-flex items-center gap-2.5">
                        <div
                            className="h-10 w-10 rounded-lg bg-[#8a6a2f] dark:bg-[#a8853f] flex items-center justify-center text-white dark:text-[#14100a] font-mono font-bold"
                            aria-hidden="true"
                        >
                            A
                        </div>
                        <span className="font-bold text-xl tracking-tight text-[#171712] dark:text-white">
                            AYONDEV CMS
                        </span>
                    </Link>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#171712] dark:text-white">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-xs sm:text-sm text-[#5c574b] dark:text-[#a79e8b]">{subtitle}</p>
                    )}
                </div>

                <div className="studio-surface rounded-xl py-7 px-6 sm:px-8 space-y-6 shadow-sm">
                    {children}
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono">
                    <Shield className="h-3.5 w-3.5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                    <span>{t('auth.securityNote')}</span>
                </div>
            </main>

            <footer className="text-center text-xs text-[#5c574b] dark:text-[#a79e8b] py-2 font-mono">
                AYONDEV Engineering Studio
            </footer>
        </div>
    );
}
