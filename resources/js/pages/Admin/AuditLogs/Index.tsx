import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuditLog } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useI18n } from '@/lib/i18n';
import { ShieldAlert, ChevronDown, ChevronRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface AuditLogsProps {
    logs?: AuditLog[];
}

export default function AuditLogsViewer({ logs = [] }: AuditLogsProps) {
    const { t } = useI18n();
    const [expandedLogId, setExpandedLogId] = useState<number | null>(null);

    const toggleExpand = (id: number) => {
        setExpandedLogId((prev) => (prev === id ? null : id));
    };

    return (
        <AdminLayout
            title={t('adminSystem.audit.title')}
            description={t('adminSystem.audit.description')}
        >
            <Head title={t('adminSystem.audit.headTitle')} />

            <div className="space-y-4">
                {logs.length === 0 ? (
                    <EmptyState
                        icon={<ShieldAlert className="h-8 w-8" />}
                        title={t('adminSystem.audit.emptyTitle')}
                        description={t('adminSystem.audit.emptyDescription')}
                    />
                ) : (
                    <div className="studio-surface rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[680px]">
                                <thead className="bg-[#eae1cf]/70 dark:bg-[#18211b] border-b border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b] uppercase tracking-wider font-mono">
                                    <tr>
                                        <th className="p-4 w-14">{t('adminSystem.audit.colDetail')}</th>
                                        <th className="p-4">{t('adminSystem.audit.colTime')}</th>
                                        <th className="p-4">{t('adminSystem.audit.colUser')}</th>
                                        <th className="p-4">{t('adminSystem.audit.colEvent')}</th>
                                        <th className="p-4">{t('adminSystem.audit.colEntity')}</th>
                                        <th className="p-4">{t('adminSystem.audit.colIp')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#d6c9b2] dark:divide-[#27332b]">
                                    {logs.map((log) => {
                                        const isExpanded = expandedLogId === log.id;
                                        return (
                                            <React.Fragment key={log.id}>
                                                <tr className="hover:bg-[#eae1cf]/40 dark:hover:bg-[#18211b]/50 transition-colors">
                                                    <td className="p-2 pl-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleExpand(log.id)}
                                                            aria-expanded={isExpanded}
                                                            aria-label={
                                                                isExpanded
                                                                    ? t('adminSystem.audit.collapseAria', { id: log.id })
                                                                    : t('adminSystem.audit.expandAria', { id: log.id })
                                                            }
                                                            className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]"
                                                        >
                                                            {isExpanded ? (
                                                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                                                            ) : (
                                                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                                            )}
                                                        </button>
                                                    </td>
                                                    <td className="p-4 text-[#171712] dark:text-[#e8dfce] font-mono">
                                                        {formatDate(log.created_at)}
                                                    </td>
                                                    <td className="p-4 font-semibold text-[#171712] dark:text-white">
                                                        {log.user?.name || t('adminSystem.audit.systemUser')}
                                                    </td>
                                                    <td className="p-4">
                                                        <Badge
                                                            variant={
                                                                log.event === 'created'
                                                                    ? 'success'
                                                                    : log.event === 'updated'
                                                                    ? 'info'
                                                                    : log.event === 'deleted'
                                                                    ? 'destructive'
                                                                    : 'default'
                                                            }
                                                            size="sm"
                                                        >
                                                            {log.event}
                                                        </Badge>
                                                    </td>
                                                    <td className="p-4 font-mono text-[#171712] dark:text-[#e8dfce]">
                                                        {log.auditable_type.split('\\').pop()} #{log.auditable_id}
                                                    </td>
                                                    <td className="p-4 font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                                        {log.ip_address || '-'}
                                                    </td>
                                                </tr>

                                                {isExpanded && (
                                                    <tr className="bg-[#eae1cf]/50 dark:bg-[#0c1410]">
                                                        <td colSpan={6} className="p-6 space-y-4">
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                                <div className="p-4 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-2">
                                                                    <span className="text-xs font-mono font-semibold text-[#991B1B] dark:text-[#FDA4AF] block">
                                                                        {t('adminSystem.audit.oldValues')}
                                                                    </span>
                                                                    <pre className="text-xs font-mono text-[#171712] dark:text-[#e8dfce] overflow-x-auto whitespace-pre-wrap">
                                                                        {log.old_values
                                                                            ? JSON.stringify(log.old_values, null, 2)
                                                                            : t('adminSystem.audit.nullCreated')}
                                                                    </pre>
                                                                </div>

                                                                <div className="p-4 rounded-xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] space-y-2">
                                                                    <span className="text-xs font-mono font-semibold text-[#065F46] dark:text-[#34D399] block">
                                                                        {t('adminSystem.audit.newValues')}
                                                                    </span>
                                                                    <pre className="text-xs font-mono text-[#171712] dark:text-[#e8dfce] overflow-x-auto whitespace-pre-wrap">
                                                                        {log.new_values
                                                                            ? JSON.stringify(log.new_values, null, 2)
                                                                            : t('adminSystem.audit.nullDeleted')}
                                                                    </pre>
                                                                </div>
                                                            </div>
                                                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                                {t('adminSystem.audit.userAgent', { value: log.user_agent || '-' })}
                                                            </p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
