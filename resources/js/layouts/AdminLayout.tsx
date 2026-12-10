import React, { useState, useEffect, useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import {
    LayoutDashboard, UserCircle, Briefcase, Award, FolderKanban,
    FileText, Image as ImageIcon, Users, ShieldAlert, Settings,
    LogOut, ExternalLink, Menu, X, CheckCircle2, AlertCircle,
    Activity, PanelLeftClose, PanelLeftOpen, Palette,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useI18n } from '@/lib/i18n';

interface AdminLayoutProps {
    children: React.ReactNode;
    title: string;
    description?: string;
    actions?: React.ReactNode;
}

interface SidebarItem {
    labelKey: string;
    href: string;
    permission?: string;
    icon: React.ComponentType<{ className?: string }>;
}

interface SidebarGroup {
    groupKey: string;
    items: SidebarItem[];
}

export function AdminLayout({ children, title, description, actions }: AdminLayoutProps) {
    const page = usePage<PageProps>();
    const { auth, flash } = page.props;
    const url = page.url;
    const { t } = useI18n();

    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const mobileTriggerRef = useRef<HTMLButtonElement>(null);

    const permissions = auth?.user?.permissions ?? [];
    const isAdmin = auth?.user?.roles?.some((r) => r.name === 'admin') ?? false;

    const canAccess = (permission?: string) => {
        if (!permission || isAdmin) return true;
        if (permissions.length === 0) return true;
        return permissions.includes(permission);
    };

    useEffect(() => {
        if (!isMobileSidebarOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsMobileSidebarOpen(false);
                mobileTriggerRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isMobileSidebarOpen]);

    const menuGroups: SidebarGroup[] = [
        {
            groupKey: 'admin.nav.groupMain',
            items: [
                { labelKey: 'admin.nav.dashboard', href: '/admin', permission: 'dashboard.view', icon: LayoutDashboard },
                { labelKey: 'admin.nav.profile', href: '/admin/profile', permission: 'profile.view', icon: UserCircle },
                { labelKey: 'admin.nav.career', href: '/admin/career', permission: 'profile.view', icon: Briefcase },
            ],
        },
        {
            groupKey: 'admin.nav.groupContent',
            items: [
                { labelKey: 'admin.nav.projects', href: '/admin/projects', permission: 'projects.view', icon: FolderKanban },
                { labelKey: 'admin.nav.certificates', href: '/admin/certificates', permission: 'certificates.view', icon: Award },
                { labelKey: 'admin.nav.articles', href: '/admin/articles', permission: 'articles.view', icon: FileText },
                { labelKey: 'admin.nav.media', href: '/admin/media', permission: 'media.view', icon: ImageIcon },
            ],
        },
        {
            groupKey: 'admin.nav.groupSystem',
            items: [
                { labelKey: 'admin.nav.users', href: '/admin/users', permission: 'users.view', icon: Users },
                { labelKey: 'admin.nav.integrations', href: '/admin/integrations', permission: 'projects.view', icon: Activity },
                { labelKey: 'admin.nav.auditLogs', href: '/admin/audit-logs', permission: 'audit.view', icon: ShieldAlert },
                { labelKey: 'admin.nav.customizer', href: '/admin/customizer', permission: 'settings.view', icon: Palette },
                { labelKey: 'admin.nav.settings', href: '/admin/settings', permission: 'settings.view', icon: Settings },
            ],
        },
    ];

    const renderNavItems = (collapsed: boolean, closeDrawer?: () => void) => (
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {menuGroups.map((group) => {
                const visibleItems = group.items.filter((item) => canAccess(item.permission));
                if (visibleItems.length === 0) return null;

                return (
                    <div key={group.groupKey} className="space-y-1">
                        {!collapsed && (
                            <h2 className="px-3 text-xs font-semibold text-[#5c574b] dark:text-[#a79e8b]">
                                {t(group.groupKey)}
                            </h2>
                        )}
                        <div className="space-y-1">
                            {visibleItems.map((item) => {
                                const Icon = item.icon;
                                const label = t(item.labelKey);
                                const isActive =
                                    url === item.href ||
                                    (item.href !== '/admin' && url.startsWith(item.href));

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeDrawer}
                                        aria-current={isActive ? 'page' : undefined}
                                        aria-label={collapsed ? label : undefined}
                                        title={collapsed ? label : undefined}
                                        className={`relative flex items-center gap-3 min-h-[44px] px-3 rounded-lg text-sm transition-colors ${
                                            collapsed ? 'justify-center' : ''
                                        } ${
                                            isActive
                                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a] font-semibold'
                                                : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd] dark:hover:bg-[#18211b] font-medium'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        {!collapsed && <span className="truncate">{label}</span>}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    const roleDisplay = auth?.user?.roles?.[0]?.name || t('admin.roleFallback');

    return (
        <div className="min-h-screen bg-[#f3ecdd] text-[#171712] dark:bg-[#0c1410] dark:text-[#f3ecdd] flex">
            <a href="#admin-main-content" className="skip-link">
                {t('common.skipToAdminContent')}
            </a>

            {/* Desktop Collapsible Sidebar */}
            <aside
                aria-label={t('nav.adminDesktopAria')}
                className={`hidden lg:flex lg:flex-col border-r border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15] shrink-0 transition-[width] duration-200 ${
                    isCollapsed ? 'w-20' : 'w-64'
                }`}
            >
                <div className="h-16 px-4 flex items-center justify-between border-b border-[#d6c9b2] dark:border-[#27332b]">
                    <Link
                        href="/admin"
                        aria-label={t('nav.adminHomeAria')}
                        className={`flex items-center gap-2.5 min-h-[44px] ${isCollapsed ? 'mx-auto' : ''}`}
                    >
                        <div
                            className="h-8 w-8 rounded-lg bg-[#8a6a2f] dark:bg-[#a8853f] flex items-center justify-center font-mono font-bold text-white dark:text-[#14100a] shrink-0"
                            aria-hidden="true"
                        >
                            A
                        </div>
                        {!isCollapsed && (
                            <span className="font-bold text-sm tracking-tight text-[#171712] dark:text-white">
                                AYONDEV CMS
                            </span>
                        )}
                    </Link>

                    {!isCollapsed && (
                        <button
                            type="button"
                            onClick={() => setIsCollapsed(true)}
                            aria-expanded={!isCollapsed}
                            aria-label={t('admin.collapseSidebar')}
                            className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]"
                        >
                            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                        </button>
                    )}
                </div>

                {isCollapsed && (
                    <div className="px-3 pt-3 flex justify-center">
                        <button
                            type="button"
                            onClick={() => setIsCollapsed(false)}
                            aria-expanded={!isCollapsed}
                            aria-label={t('admin.expandSidebar')}
                            className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]"
                        >
                            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                )}

                {renderNavItems(isCollapsed)}

                <div className="p-3 border-t border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-between gap-2">
                    {!isCollapsed && (
                        <div className="flex items-center gap-2.5 overflow-hidden">
                            <div
                                className="h-9 w-9 rounded-lg bg-[#eae1cf] dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-center text-xs font-mono font-bold shrink-0"
                                aria-hidden="true"
                            >
                                {auth?.user?.name?.slice(0, 2).toUpperCase() || 'AD'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-xs font-semibold truncate">{auth?.user?.name || t('admin.userFallback')}</p>
                                <p className="text-[11px] font-mono text-[#7a5d29] dark:text-[#d6bc80] truncate">
                                    {roleDisplay}
                                </p>
                            </div>
                        </div>
                    )}

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        aria-label={t('admin.logoutAria')}
                        title={t('admin.logout')}
                        className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#991B1B] hover:bg-[#FEF2F2] dark:text-[#a79e8b] dark:hover:text-[#FDA4AF] dark:hover:bg-[#4C0519]/40 transition-colors mx-auto lg:mx-0 shrink-0"
                    >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
            </aside>

            {/* Mobile Slide-Over Sidebar Sheet */}
            {isMobileSidebarOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={t('nav.adminMenuAria')}
                    className="lg:hidden fixed inset-0 z-50 flex"
                >
                    <div
                        className="fixed inset-0 bg-[#171712]/65 dark:bg-[#0c1410]/80"
                        onClick={() => {
                            setIsMobileSidebarOpen(false);
                            mobileTriggerRef.current?.focus();
                        }}
                        aria-hidden="true"
                    />
                    <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#111a15] border-r border-[#d6c9b2] dark:border-[#27332b] flex flex-col z-10 h-full">
                        <div className="h-16 px-4 flex items-center justify-between border-b border-[#d6c9b2] dark:border-[#27332b]">
                            <span className="font-bold text-sm text-[#171712] dark:text-white">AYONDEV CMS</span>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsMobileSidebarOpen(false);
                                    mobileTriggerRef.current?.focus();
                                }}
                                aria-label={t('nav.adminCloseMenuAria')}
                                className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>

                        {renderNavItems(false, () => setIsMobileSidebarOpen(false))}

                        <div className="p-4 border-t border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-between gap-2">
                            <div className="overflow-hidden">
                                <p className="text-xs font-semibold truncate">{auth?.user?.name || t('admin.userFallback')}</p>
                                <p className="text-[11px] font-mono text-[#7a5d29] dark:text-[#d6bc80]">{roleDisplay}</p>
                            </div>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                aria-label={t('admin.logoutAria')}
                                className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#991B1B] bg-[#FEF2F2] dark:text-[#FDA4AF] dark:bg-[#4C0519]/40"
                            >
                                <LogOut className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content Shell */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 border-b border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            ref={mobileTriggerRef}
                            type="button"
                            onClick={() => setIsMobileSidebarOpen(true)}
                            aria-expanded={isMobileSidebarOpen}
                            aria-label={t('nav.adminOpenMenuAria')}
                            className="lg:hidden h-11 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf] dark:bg-[#18211b] text-xs font-semibold shrink-0"
                        >
                            <Menu className="h-4 w-4" aria-hidden="true" />
                            <span>{t('common.menu')}</span>
                        </button>

                        <nav aria-label={t('nav.breadcrumbAria')} className="hidden sm:flex items-center gap-2 text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono truncate">
                            <span>{t('admin.breadcrumbRoot')}</span>
                            <span aria-hidden="true">/</span>
                            <span className="text-[#171712] dark:text-[#f3ecdd] font-semibold truncate">{title}</span>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <LanguageSwitcher />
                        <ThemeToggle showLabel className="hidden sm:inline-flex" />
                        <ThemeToggle className="sm:hidden" />

                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf] hover:bg-[#E2DFD5] text-[#171712] dark:bg-[#18211b] dark:hover:bg-[#222733] dark:text-[#f3ecdd] transition-colors"
                        >
                            <span>{t('admin.viewSite')}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </header>

                {flash?.success ? (
                    <div
                        role="status"
                        className="bg-[#ECFDF5] border-b border-[#A7F3D0] text-[#065F46] dark:bg-[#064E3B]/40 dark:border-[#059669]/50 dark:text-[#D1FAE5] px-6 py-3 text-xs font-medium flex items-center gap-2"
                    >
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{String(flash.success)}</span>
                    </div>
                ) : null}
                {flash?.error ? (
                    <div
                        role="alert"
                        className="bg-[#FEF2F2] border-b border-[#FECACA] text-[#991B1B] dark:bg-[#4C0519]/40 dark:border-[#E11D48]/50 dark:text-[#FFE4E6] px-6 py-3 text-xs font-medium flex items-center gap-2"
                    >
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{String(flash.error)}</span>
                    </div>
                ) : null}

                <div className="border-b border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/50 dark:bg-[#111a15]/50 px-4 sm:px-8 py-6">
                    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="min-w-0">
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171712] dark:text-white">
                                {title}
                            </h1>
                            {description && (
                                <p className="text-xs sm:text-sm text-[#5c574b] dark:text-[#a79e8b] mt-1">
                                    {description}
                                </p>
                            )}
                        </div>
                        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
                    </div>
                </div>

                <main id="admin-main-content" tabIndex={-1} className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto outline-none">
                    {children}
                </main>
            </div>
        </div>
    );
}
