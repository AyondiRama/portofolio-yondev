import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Article } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Plus, Edit2, Trash2, FileText } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface ArticlesListProps {
    articles?: Article[];
}

export default function ArticlesList({ articles = [] }: ArticlesListProps) {
    const { t } = useI18n();
    const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);

    const handleDelete = () => {
        if (!articleToDelete) return;
        router.delete(`/admin/articles/${articleToDelete.route_key}`, {
            onSuccess: () => setArticleToDelete(null),
        });
    };

    return (
        <AdminLayout
            title={t('admin.articles.title')}
            description={t('admin.articles.description')}
            actions={
                <Link href="/admin/articles/create">
                    <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                        {t('admin.articles.writeNew')}
                    </Button>
                </Link>
            }
        >
            <Head title={t('admin.articles.headTitle')} />

            <div className="space-y-4">
                {articles.length === 0 ? (
                    <EmptyState
                        icon={<FileText className="h-8 w-8" />}
                        title={t('admin.articles.emptyTitle')}
                        description={t('admin.articles.emptyDescription')}
                        actionLabel={t('admin.articles.writeNew')}
                        onAction={() => router.visit('/admin/articles/create')}
                    />
                ) : (
                    <div className="studio-surface rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[640px]">
                                <thead className="bg-[#eae1cf]/70 dark:bg-[#18211b] border-b border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b] uppercase tracking-wider font-mono">
                                    <tr>
                                        <th className="p-4">{t('admin.articles.colTitle')}</th>
                                        <th className="p-4">{t('admin.articles.colStatus')}</th>
                                        <th className="p-4">{t('admin.articles.colReadingTime')}</th>
                                        <th className="p-4">{t('admin.articles.colViews')}</th>
                                        <th className="p-4">{t('admin.articles.colPublishedAt')}</th>
                                        <th className="p-4 text-right">{t('admin.table.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#d6c9b2] dark:divide-[#27332b]">
                                    {articles.map((a) => (
                                        <tr
                                            key={a.id}
                                            className="hover:bg-[#eae1cf]/40 dark:hover:bg-[#18211b]/50 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div className="font-semibold text-[#171712] dark:text-white text-sm">
                                                    {a.title}
                                                </div>
                                                <span className="text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                    /{a.slug}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <Badge
                                                    variant={
                                                        a.status === 'published'
                                                            ? 'success'
                                                            : a.status === 'scheduled'
                                                            ? 'info'
                                                            : 'default'
                                                    }
                                                    size="sm"
                                                >
                                                    {a.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-[#171712] dark:text-[#e8dfce] font-mono">
                                                {t('admin.articles.readingTime', { count: a.reading_time_minutes })}
                                            </td>
                                            <td className="p-4 text-[#171712] dark:text-[#e8dfce] font-mono">
                                                {a.view_count.toLocaleString('id-ID')}
                                            </td>
                                            <td className="p-4 text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                {formatDate(a.published_at || a.created_at)}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link href={`/admin/articles/${a.route_key}/edit`}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={t('admin.articles.editAria', { title: a.title })}
                                                        >
                                                            <Edit2 className="h-4 w-4" aria-hidden="true" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={t('admin.articles.deleteAria', { title: a.title })}
                                                        onClick={() => setArticleToDelete(a)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {articleToDelete && (
                <Modal
                    isOpen={Boolean(articleToDelete)}
                    onClose={() => setArticleToDelete(null)}
                    title={t('admin.articles.deleteTitle')}
                    description={t('admin.articles.deleteDescription', { title: articleToDelete.title })}
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setArticleToDelete(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>
                                {t('admin.articles.deleteConfirm')}
                            </Button>
                        </div>
                    }
                >
                    <Alert variant="error">
                        {t('admin.articles.deleteNotice')}
                    </Alert>
                </Modal>
            )}
        </AdminLayout>
    );
}
