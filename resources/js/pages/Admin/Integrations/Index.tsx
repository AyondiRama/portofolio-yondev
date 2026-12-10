import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useI18n } from '@/lib/i18n';
import { FolderGit2, RefreshCw, Star, GitFork, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface RepoItem {
    id: number;
    name: string;
    full_name?: string;
    description?: string | null;
    lang: string;
    stars: number;
    forks: number;
    url?: string;
    updated: string;
}

interface SyncLogItem {
    id: number;
    service_name: string;
    status: string;
    items_synced: number;
    error_message?: string | null;
    executed_at?: string | null;
}

interface IntegrationsProps {
    repos?: RepoItem[];
    syncLogs?: SyncLogItem[];
    hasToken?: boolean;
    lastSyncedAt?: string | null;
}

export default function IntegrationsCenter({
    repos = [],
    syncLogs = [],
    hasToken = false,
    lastSyncedAt = null,
}: IntegrationsProps) {
    const { t } = useI18n();
    const [isSyncing, setIsSyncing] = useState(false);

    const handleSync = () => {
        setIsSyncing(true);
        router.post(
            '/admin/integrations/sync',
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsSyncing(false),
            },
        );
    };

    return (
        <AdminLayout
            title={t('adminSystem.integrations.title')}
            description={t('adminSystem.integrations.description')}
            actions={
                <Button
                    size="sm"
                    onClick={handleSync}
                    isLoading={isSyncing}
                    disabled={isSyncing || !hasToken}
                    leftIcon={<RefreshCw className="h-4 w-4" />}
                >
                    {t('adminSystem.integrations.syncNow')}
                </Button>
            }
        >
            <Head title={t('adminSystem.integrations.headTitle')} />

            <div className="space-y-8 max-w-4xl">
                {/* Connection Status */}
                <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <FolderGit2 className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <h2 className="text-base font-bold text-[#171712] dark:text-white">
                                GitHub REST API v3
                            </h2>
                            <Badge variant={hasToken ? 'success' : 'warning'} size="sm">
                                {hasToken
                                    ? t('adminSystem.integrations.statusConfigured')
                                    : t('adminSystem.integrations.statusLocalCache')}
                            </Badge>
                        </div>
                        <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                            {hasToken
                                ? t('adminSystem.integrations.configuredHelp')
                                : t('adminSystem.integrations.unconfiguredHelp')}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono shrink-0">
                        <div className="p-3 rounded-xl bg-[#eae1cf]/70 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] text-center">
                            <span className="text-[#5c574b] dark:text-[#a79e8b] block text-[11px]">
                                {t('adminSystem.integrations.reposLabel')}
                            </span>
                            <span className="font-bold text-[#7a5d29] dark:text-[#d6bc80]">
                                {repos.length}
                            </span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#eae1cf]/70 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] text-center">
                            <span className="text-[#5c574b] dark:text-[#a79e8b] block text-[11px]">
                                {t('adminSystem.integrations.lastSyncLabel')}
                            </span>
                            <span className="font-bold text-[#171712] dark:text-white">
                                {lastSyncedAt
                                    ? formatDate(lastSyncedAt)
                                    : t('adminSystem.integrations.neverSynced')}
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Synced Repositories */}
                <div className="space-y-3">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('adminSystem.integrations.reposHeading', { count: repos.length })}
                    </h2>
                    {repos.length === 0 ? (
                        <EmptyState
                            icon={<FolderGit2 className="h-8 w-8" />}
                            title={t('adminSystem.integrations.emptyReposTitle')}
                            description={t('adminSystem.integrations.emptyReposDescription')}
                        />
                    ) : (
                        <div className="studio-surface rounded-xl divide-y divide-[#d6c9b2] dark:divide-[#27332b] overflow-hidden">
                            {repos.map((r) => (
                                <div
                                    key={r.id}
                                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                                >
                                    <div className="space-y-1 min-w-0">
                                        <div className="font-semibold text-[#171712] dark:text-white text-sm flex flex-wrap items-center gap-2">
                                            <span>{r.name}</span>
                                            <Badge variant="outline" size="sm">{r.lang}</Badge>
                                        </div>
                                        {r.description && (
                                            <p className="text-[#5c574b] dark:text-[#a79e8b] line-clamp-1">
                                                {r.description}
                                            </p>
                                        )}
                                        <p className="text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                            {t('adminSystem.integrations.updated', { date: r.updated })}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-4 font-mono text-[#171712] dark:text-[#e8dfce] shrink-0">
                                        <span className="flex items-center gap-1" title={t('adminSystem.integrations.starsTitle')}>
                                            <Star className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
                                            <span>{r.stars}</span>
                                        </span>
                                        <span className="flex items-center gap-1" title={t('adminSystem.integrations.forksTitle')}>
                                            <GitFork className="h-3.5 w-3.5 text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true" />
                                            <span>{r.forks}</span>
                                        </span>
                                        {r.url && (
                                            <a
                                                href={r.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-label={t('adminSystem.integrations.openRepoAria', { name: r.name })}
                                                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#7a5d29] dark:text-[#d6bc80] hover:bg-[#eae1cf] dark:hover:bg-[#18211b]"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Sync Logs */}
                <div className="space-y-3">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('adminSystem.integrations.logsHeading')}
                    </h2>
                    {syncLogs.length === 0 ? (
                        <div className="studio-surface rounded-xl p-6 text-center text-xs text-[#5c574b] dark:text-[#a79e8b]">
                            {t('adminSystem.integrations.emptyLogs')}
                        </div>
                    ) : (
                        <div className="studio-surface rounded-xl divide-y divide-[#d6c9b2] dark:divide-[#27332b] overflow-hidden">
                            {syncLogs.map((log) => (
                                <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-2.5">
                                        <Badge variant={log.status === 'success' ? 'success' : 'warning'} size="sm">
                                            {log.status}
                                        </Badge>
                                        <span className="font-mono text-[#171712] dark:text-white">
                                            {t('adminSystem.integrations.itemsSynced', { count: log.items_synced })}
                                        </span>
                                        {log.error_message && (
                                            <span className="text-[#92400E] dark:text-[#FBBF24]">
                                                ({log.error_message})
                                            </span>
                                        )}
                                    </div>
                                    <span className="font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                        {formatDate(log.executed_at)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
