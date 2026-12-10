import React, { useState, useEffect, useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { ChevronDown, Menu, MessageCircle, ShieldCheck, X, WifiOff } from 'lucide-react';
import { AmbientMotionLayer, FloatingDock, MotionPreferenceProvider, MotionToggle, ScrollProgressBar } from '@/components/motion';
import { LiveEditOverlay } from '@/components/customizer/LiveEditOverlay';
import { EditableText } from '@/components/customizer/EditableText';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { PwaInstallButton } from '@/components/pwa/PwaInstallButton';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { initSmoothScroll, destroySmoothScroll } from '@/lib/smooth-scroll';
import { useAppearance } from '@/hooks/useAppearance';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContentProtection } from '@/hooks/useContentProtection';
import { textOr } from '@/lib/appearance';
import { useDefaultContent } from '@/lib/appearance-i18n';
import { useI18n } from '@/lib/i18n';
import { buildWhatsAppUrl } from '@/lib/utils';

interface PublicLayoutProps {
    children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
    const page = usePage<PageProps>();
    const { auth, settings, customizations } = page.props;
    const appearance = useAppearance();
    const prefersReducedMotion = useReducedMotion();
    useContentProtection();
    const globalCustom = usePageCustomization('global');
    const currentUrl = page.url;
    const { t } = useI18n();
    const defaultContent = useDefaultContent();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const [isOnline, setIsOnline] = useState(true);
    const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (prefersReducedMotion || appearance.motion_intensity === 'off' || !globalCustom.theme.smooth_scroll) {
            destroySmoothScroll();
            return;
        }

        initSmoothScroll(true);
        return () => {
            destroySmoothScroll();
        };
    }, [appearance.motion_intensity, globalCustom.theme.smooth_scroll, prefersReducedMotion]);

    useEffect(() => {
        setIsOnline(navigator.onLine);
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    useEffect(() => {
        if (!isMobileMenuOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsMobileMenuOpen(false);
                mobileMenuButtonRef.current?.focus();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isMobileMenuOpen]);

    useEffect(() => {
        if (!isMoreMenuOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsMoreMenuOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isMoreMenuOpen]);

    const content = appearance.content;
    const nav = content.nav;
    const footer = content.footer;
    const customGlobal = globalCustom.content;
    const isGlobalCustomized = Boolean(customizations?.global?.is_customized || globalCustom.isEditMode);
    const allowBrandMotion = appearance.motion_intensity !== 'off' && !prefersReducedMotion;
    const moreLabel = t('actions.more');

    const navItems = React.useMemo(() => {
        const rawNav = customGlobal.nav_items;
        if (isGlobalCustomized && Array.isArray(rawNav) && rawNav.length > 0) {
            const customizedItems = rawNav
                .filter((item: { visible?: boolean }) => item.visible !== false)
                .map((item: { href: string; label: string }) => ({
                    label: item.label,
                    href: item.href,
                }));

            return [
                { label: t('nav.experience'), href: '/experience' },
                { label: t('nav.organizations'), href: '/organizations' },
                { label: t('nav.documentation'), href: '/documentation' },
            ].reduce((items, requiredItem) => (
                items.some((item) => item.href === requiredItem.href)
                    ? items
                    : [...items, requiredItem]
            ), customizedItems);
        }

        return [
            { label: textOr(nav.home, defaultContent.nav.home), href: '/' },
            { label: textOr(nav.about, defaultContent.nav.about), href: '/about' },
            { label: t('nav.experience'), href: '/experience' },
            { label: t('nav.organizations'), href: '/organizations' },
            { label: textOr(nav.projects, defaultContent.nav.projects), href: '/projects' },
            { label: textOr(nav.certificates, defaultContent.nav.certificates), href: '/certificates' },
            { label: t('nav.documentation'), href: '/documentation' },
            { label: textOr(nav.articles, defaultContent.nav.articles), href: '/blog' },
            { label: textOr(nav.contact, defaultContent.nav.contact), href: '/contact' },
        ];
    }, [isGlobalCustomized, customGlobal.nav_items, nav, defaultContent.nav, t]);

    const primaryNavItems = navItems.slice(0, 6);
    const additionalNavItems = navItems.slice(6);

    const isRouteActive = (href: string) => {
        if (href === '/') return currentUrl === '/';
        return currentUrl === href || currentUrl.startsWith(`${href}/`) || currentUrl.startsWith(`${href}?`);
    };

    return (
        <MotionPreferenceProvider intensity={appearance.motion_intensity}>
            <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-ink)] transition-colors duration-200">
            <AmbientMotionLayer />
            <a href="#main-content" className="skip-link">
                {t('common.skipToContent')}
            </a>

            {!isOnline && (
                <div
                    role="status"
                    className="bg-[#FFFBEB] text-[#92400E] dark:bg-[#451A03] dark:text-[#FEF3C7] border-b border-[#FDE68A] dark:border-[#D97706] px-4 py-2 text-center text-xs font-semibold flex items-center justify-center gap-2 sticky top-0 z-50"
                >
                    <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t('common.offlineNotice')}</span>
                </div>
            )}

            <div className="hidden bg-[#0C1410] text-[#E8DFCE] md:block">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 sm:px-6 lg:px-8">
                    <span className="classic-label text-[9px] text-[#D6BC80]">{t('common.brandStrip.name')}</span>
                    <span className="classic-label text-[9px] text-[#A79E8B]">{t('common.brandStrip.role')}</span>
                    <span className="classic-label text-[9px] text-[#A79E8B]">{t('common.brandStrip.established')}</span>
                </div>
            </div>

            <header className="sticky top-0 z-40 w-full border-b studio-glass-nav">
                <div className="site-header-bar mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
                    <Link href="/" className="flex min-w-0 max-w-full items-center gap-3 min-h-[44px] group">
                        <div
                            className={`${allowBrandMotion ? 'site-brand-mark' : ''} site-header-mark flex h-11 w-11 items-center justify-center border border-[#8a6a2f]/70 font-display text-2xl font-medium leading-none text-[#7a5d29] transition-colors group-hover:border-[#8a6a2f] group-hover:bg-[#8a6a2f]/10 dark:border-[#c0a05e]/70 dark:text-[#d6bc80]`}
                            aria-hidden="true"
                        >
                            A
                        </div>
                        <div className="hidden min-w-0 flex-col leading-tight sm:flex">
                            <span className="font-display text-lg font-medium uppercase tracking-[0.16em] text-[#171712] sm:text-xl dark:text-[#f3ecdd]">
                                {settings?.site_name || 'AYONDEV'}
                            </span>
                            <span className="classic-label mt-1 text-[8px] text-[#5c574b] dark:text-[#a79e8b]">
                                {textOr(nav.sub_label, defaultContent.nav.sub_label)}
                            </span>
                        </div>
                    </Link>

                    <nav aria-label={t('nav.mainAria')} className="hidden xl:flex min-w-0 items-center gap-0.5">
                        {primaryNavItems.map((item) => {
                            const active = isRouteActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`relative inline-flex min-h-[44px] items-center border-b px-2.5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
                                        active
                                            ? 'border-[#7a5d29] text-[#7a5d29] dark:border-[#c0a05e] dark:text-[#d6bc80]'
                                            : 'border-transparent text-[#5c574b] hover:border-[#8a6a2f]/40 hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                        {additionalNavItems.length > 0 && (
                            <div className="relative">
                                <button
                                    type="button"
                                    aria-expanded={isMoreMenuOpen}
                                    aria-haspopup="true"
                                    onClick={() => setIsMoreMenuOpen((isOpen) => !isOpen)}
                                    className={`inline-flex min-h-[44px] items-center gap-1 border-b border-transparent px-2.5 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
                                        isMoreMenuOpen
                                            ? 'border-[#8a6a2f] text-[#171712] dark:border-[#c0a05e] dark:text-[#f3ecdd]'
                                            : 'text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd]'
                                    }`}
                                >
                                    {moreLabel}
                                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isMoreMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                                </button>
                                {isMoreMenuOpen && (
                                    <div className="absolute right-0 top-full z-50 mt-2 min-w-48 rounded-md border border-[#d6c9b2] bg-[#f3ecdd] p-1.5 shadow-lg dark:border-[#27332b] dark:bg-[#111a15]">
                                        {additionalNavItems.map((item) => (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setIsMoreMenuOpen(false)}
                                                aria-current={isRouteActive(item.href) ? 'page' : undefined}
                                                className={`flex min-h-[44px] items-center rounded px-3 text-sm transition-colors ${
                                                    isRouteActive(item.href)
                                                        ? 'bg-[#eae1cf] font-semibold text-[#7a5d29] dark:bg-[#18211b] dark:text-[#d6bc80]'
                                                        : 'text-[#3b362c] hover:bg-[#eae1cf] dark:text-[#d8cfbe] dark:hover:bg-[#18211b]'
                                                }`}
                                            >
                                                {item.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </nav>

                    <div className="site-header-actions">
                        <LanguageSwitcher />
                        <ThemeToggle />
                        <MotionToggle />

                        {auth?.user ? (
                            <Link
                                href="/admin"
                                className="hidden min-h-[44px] items-center justify-center border border-[#8a6a2f] bg-[#8a6a2f] px-4 text-[10px] font-medium uppercase tracking-[0.18em] text-[#fbf7ee] transition-colors hover:bg-[#6f5322] xl:inline-flex dark:border-[#c0a05e] dark:bg-[#c0a05e] dark:text-[#14100a] dark:hover:bg-[#d6bc80]"
                            >
                                {textOr(nav.dashboard, defaultContent.nav.dashboard)}
                            </Link>
                        ) : (
                            <Link
                                href="/login"
                                className="hidden xl:inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-xs font-semibold text-[#5c574b] transition-colors hover:bg-[#eae1cf] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:bg-[#18211b] dark:hover:text-[#f3ecdd]"
                            >
                                {textOr(nav.login, defaultContent.nav.login)}
                            </Link>
                        )}

                        <button
                            ref={mobileMenuButtonRef}
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-primary-nav"
                            aria-label={isMobileMenuOpen ? t('nav.closeMenuAria') : t('nav.openMenuAria')}
                            className="xl:hidden inline-flex items-center gap-1.5 h-11 px-3 rounded-md border border-[#d6c9b2] bg-white text-[#171712] dark:border-[#27332b] dark:bg-[#111a15] dark:text-[#f3ecdd] text-xs font-semibold"
                        >
                            {isMobileMenuOpen ? (
                                <X className="h-5 w-5" aria-hidden="true" />
                            ) : (
                                <Menu className="h-5 w-5" aria-hidden="true" />
                            )}
                            <span className="site-menu-label">{textOr(nav.menu, defaultContent.nav.menu)}</span>
                        </button>
                    </div>
                </div>

                {isMobileMenuOpen && (
                    <div
                        id="mobile-primary-nav"
                        className="xl:hidden border-t border-[#d6c9b2] dark:border-[#27332b] bg-[#f3ecdd] dark:bg-[#0c1410] px-4 py-4 space-y-2"
                    >
                        <nav aria-label={t('nav.mobileAria')} className="space-y-1">
                            {navItems.map((item) => {
                                const active = isRouteActive(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex items-center min-h-[44px] px-3.5 rounded-lg text-sm font-medium ${
                                            active
                                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                                : 'text-[#171712] hover:bg-[#eae1cf] dark:text-[#f3ecdd] dark:hover:bg-[#18211b]'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="pt-3 border-t border-[#d6c9b2] dark:border-[#27332b] flex flex-col gap-2">
                            {auth?.user ? (
                                <Link
                                    href="/admin"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center min-h-[44px] rounded-lg text-sm font-semibold bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]"
                                >
                                    {textOr(nav.dashboard, defaultContent.nav.dashboard)}
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center min-h-[44px] rounded-lg text-sm font-semibold border border-[#6c675b] dark:border-[#7a7467] text-[#171712] dark:text-[#f3ecdd]"
                                >
                                    {textOr(nav.login, defaultContent.nav.login)}
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </header>

            <FloatingDock />
            <ScrollProgressBar />
            <LiveEditOverlay />
            <PwaInstallButton />

            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>

            <footer className="site-footer border-t border-[#8a6a2f]/40 bg-[#0C1410] px-4 pt-14 pb-24 text-sm text-[#C9C0AE] sm:px-6 sm:pb-24 lg:px-8">
                <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row md:items-start">
                    <div className="max-w-md space-y-2">
                        <span className="block font-display text-2xl uppercase tracking-[0.14em] text-[#F3ECDD]">
                            <EditableText
                                pageKey="global"
                                field="footer_title"
                                value={settings?.site_name || globalCustom.text('footer_title', 'AYONDEV Portofolio')}
                            />
                        </span>
                        <p className="text-xs leading-relaxed text-[#A79E8B]">
                            <EditableText
                                pageKey="global"
                                field="footer_tagline"
                                value={globalCustom.text('footer_tagline', textOr(footer.description, defaultContent.footer.description))}
                                multiline
                            />
                        </p>
                    </div>

                    <nav aria-label={t('nav.footerAria')} className="classic-label flex max-w-2xl flex-wrap items-center justify-end gap-x-6 gap-y-2 text-[9px] text-[#A79E8B]">
                        <Link href="/about" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {textOr(footer.link_about, defaultContent.footer.link_about)}
                        </Link>
                        <Link href="/experience" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {t('nav.experience')}
                        </Link>
                        <Link href="/organizations" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {t('nav.organizations')}
                        </Link>
                        <Link href="/projects" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {textOr(footer.link_projects, defaultContent.footer.link_projects)}
                        </Link>
                        <Link href="/certificates" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {textOr(footer.link_certificates, defaultContent.footer.link_certificates)}
                        </Link>
                        <Link href="/documentation" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {t('nav.documentation')}
                        </Link>
                        <Link href="/verify" className="min-h-[40px] inline-flex items-center gap-2 rounded-md border border-[#cdbfa6] px-3 font-semibold text-[#d8cfbe] transition-colors hover:border-[#d6bc80] hover:text-[#d6bc80] dark:border-[#45503f] dark:hover:border-[#d6bc80] dark:hover:text-[#d6bc80]">
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            {textOr(footer.link_verify, defaultContent.footer.link_verify)}
                        </Link>
                        <Link href="/blog" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {textOr(footer.link_articles, defaultContent.footer.link_articles)}
                        </Link>
                        <Link href="/contact" className="min-h-[44px] inline-flex items-center hover:text-[#d6bc80]">
                            {textOr(footer.link_contact, defaultContent.footer.link_contact)}
                        </Link>
                        <a
                            href={buildWhatsAppUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('public.contact.whatsappAria')}
                            className="min-h-[44px] inline-flex items-center gap-1.5 font-semibold text-[#A79E8B] transition-colors hover:text-[#E7D3A4]"
                        >
                            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>WhatsApp</span>
                        </a>
                    </nav>

                    <div className="classic-label text-[9px] text-[#877F70]">
                        {textOr(
                            footer.copyright,
                            `\u00A9 ${new Date().getFullYear()} ${settings?.site_name || 'AYONDEV'}`,
                        )}
                    </div>
                </div>
            </footer>
            </div>
        </MotionPreferenceProvider>
    );
}
