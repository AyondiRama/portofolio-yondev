import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuditLog } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
    FolderKanban, Award, FileText, Eye, Activity,
    ShieldCheck, Plus, ArrowRight, Clock,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface DashboardProps {
    stats?: {
        total_projects: number;
        published_projects: number;
        total_certificates: number;
        active_certificates: number;
        total_articles: number;
        published_articles: number;
        total_views: number;
        total_users: number;
    };
    recentActivities?: AuditLog[];
}

export default function Dashboard({ stats, recentActivities = [] }: DashboardProps) {
    const { t } = useI18n();

    const statCards = [
        {
            label: t('admin.dashboard.stats.totalProjects'),
            count: stats?.total_projects ?? 0,
            sub: t('admin.dashboard.stats.publishedSuffix', { count: stats?.published_projects ?? 0 }),
            icon: FolderKanban,
            href: '/admin/projects',
        },
        {
            label: t('admin.dashboard.stats.activeCertificates'),
            count: stats?.active_certificates ?? 0,
            sub: t('admin.dashboard.stats.totalSuffix', { count: stats?.total_certificates ?? 0 }),
            icon: Award,
            href: '/admin/certificates',
        },
        {
            label: t('admin.dashboard.stats.technicalArticles'),
            count: stats?.total_articles ?? 0,
            sub: t('admin.dashboard.stats.publishedSuffix', { count: stats?.published_articles ?? 0 }),
            icon: FileText,
            href: '/admin/articles',
        },
        {
            label: t('admin.dashboard.stats.totalArticleViews'),
            count: (stats?.total_views ?? 0).toLocaleString('id-ID'),
            sub: t('admin.dashboard.stats.userAccounts', { count: stats?.total_users ?? 0 }),
            icon: Eye,
            href: '/admin/users',
        },
    ];

    return (
        <AdminLayout
            title={t('admin.dashboard.title')}
            description={t('admin.dashboard.description')}
            actions={
                <div className="flex flex-wrap gap-2">
                    <Link href="/admin/projects/create">
                        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                            {t('admin.dashboard.addProject')}
                        </Button>
                    </Link>
                    <Link href="/admin/articles/create">
                        <Button size="sm" variant="secondary" leftIcon={<Plus className="h-4 w-4" />}>
                            {t('admin.dashboard.writeArticle')}
                        </Button>
                    </Link>
                </div>
            }
        >
            <Head title={t('admin.dashboard.headTitle')} />

            <div className="space-y-8">
                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {statCards.map((s) => {
                        const Icon = s.icon;
                        return (
                            <Link key={s.label} href={s.href} className="block group">
                                <Card className="p-5 flex items-center justify-between gap-4 hover:border-[#8a6a2f] dark:hover:border-[#d6bc80] transition-colors">
                                    <div className="space-y-1 min-w-0">
                                        <span className="text-xs font-medium text-[#5c574b] dark:text-[#a79e8b] block">
                                            {s.label}
                                        </span>
                                        <p className="text-2xl font-extrabold text-[#171712] dark:text-white font-mono">
                                            {s.count}
                                        </p>
                                        <span className="text-xs text-[#5c574b] dark:text-[#a79e8b] block">
                                            {s.sub}
                                        </span>
                                    </div>
                                    <div
                                        className="h-11 w-11 rounded-lg bg-[#f4ecda] dark:bg-[#2b3327]/60 border border-[#ddcdae] dark:border-[#a8853f]/50 flex items-center justify-center text-[#7a5d29] dark:text-[#d6bc80] shrink-0"
                                        aria-hidden="true"
                                    >
                                        <Icon className="h-5 w-5" />
                                    </div>
                                </Card>
                            </Link>
                        );
                    })}
                </div>

                {/* Security Status Notice */}
                <div className="p-4 rounded-xl bg-[#f4ecda] dark:bg-[#2b3327]/40 border border-[#ddcdae] dark:border-[#a8853f]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3">
                        <ShieldCheck className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80] shrink-0" aria-hidden="true" />
                        <div>
                            <h2 className="text-sm font-semibold text-[#3e3320] dark:text-white">
                                {t('admin.dashboard.security.title')}
                            </h2>
                            <p className="text-xs text-[#3e3320]/90 dark:text-[#ece1cb]">
                                {t('admin.dashboard.security.description')}
                            </p>
                        </div>
                    </div>
                    <Badge variant="success" size="sm">{t('admin.dashboard.security.statusNormal')}</Badge>
                </div>

                {/* Activity & Quick Navigation */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-bold text-[#171712] dark:text-white flex items-center gap-2">
                                <Activity className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                <span>{t('admin.dashboard.recentActivity')}</span>
                            </h2>
                            <Link
                                href="/admin/audit-logs"
                                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#7a5d29] dark:text-[#d6bc80] hover:underline"
                            >
                                {t('admin.dashboard.viewAllAuditLogs')}
                            </Link>
                        </div>

                        {recentActivities.length === 0 ? (
                            <EmptyState
                                title={t('admin.dashboard.emptyTitle')}
                                description={t('admin.dashboard.emptyDescription')}
                            />
                        ) : (
                            <div className="studio-surface rounded-xl divide-y divide-[#d6c9b2] dark:divide-[#27332b] overflow-hidden">
                                {recentActivities.map((act) => (
                                    <div key={act.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant="outline" size="sm">
                                                    {act.auditable_type.split('\\').pop()}
                                                </Badge>
                                                <Badge
                                                    variant={
                                                        act.event === 'created'
                                                            ? 'success'
                                                            : act.event === 'updated'
                                                            ? 'info'
                                                            : act.event === 'deleted'
                                                            ? 'destructive'
                                                            : 'default'
                                                    }
                                                    size="sm"
                                                >
                                                    {act.event}
                                                </Badge>
                                            </div>
                                            <p className="text-[#5c574b] dark:text-[#a79e8b]">
                                                {t('admin.dashboard.by')}{' '}
                                                <span className="font-semibold text-[#171712] dark:text-[#e8dfce]">
                                                    {act.user?.name || t('admin.dashboard.systemFallback')}
                                                </span>
                                            </p>
                                        </div>
                                        <span className="text-[#5c574b] dark:text-[#a79e8b] font-mono text-xs shrink-0 flex items-center gap-1.5">
                                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>{formatDate(act.created_at)}</span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white">
                            {t('admin.dashboard.quickActions')}
                        </h2>
                        <div className="space-y-2.5">
                            {[
                                { href: '/admin/certificates/create', label: t('admin.dashboard.quick.issueCertificate') },
                                { href: '/admin/media', label: t('admin.dashboard.quick.manageMedia') },
                                { href: '/admin/integrations', label: t('admin.dashboard.quick.syncGithub') },
                                { href: '/admin/users', label: t('admin.dashboard.quick.manageUsers') },
                            ].map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="studio-card min-h-[48px] px-4 py-3 rounded-xl flex items-center justify-between gap-2 group"
                                >
                                    <span className="text-xs font-semibold text-[#171712] dark:text-[#e8dfce] group-hover:text-[#7a5d29] dark:group-hover:text-[#d6bc80]">
                                        {item.label}
                                    </span>
                                    <ArrowRight className="h-4 w-4 text-[#5c574b] dark:text-[#a79e8b] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
