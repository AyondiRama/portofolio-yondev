import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Project } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Plus, Edit2, Trash2, Search, FolderKanban } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface ProjectsListProps {
    projects?: Project[];
}

export default function ProjectsList({ projects = [] }: ProjectsListProps) {
    const { t } = useI18n();
    const [search, setSearch] = useState('');
    const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

    const needle = search.trim().toLowerCase();
    const filtered = projects.filter(
        (p) =>
            !needle ||
            p.title.toLowerCase().includes(needle) ||
            p.slug.toLowerCase().includes(needle),
    );

    const handleDelete = () => {
        if (!projectToDelete) return;
        router.delete(`/admin/projects/${projectToDelete.route_key}`, {
            onSuccess: () => setProjectToDelete(null),
        });
    };

    return (
        <AdminLayout
            title={t('admin.projects.title')}
            description={t('admin.projects.description')}
            actions={
                <Link href="/admin/projects/create">
                    <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                        {t('admin.projects.addNew')}
                    </Button>
                </Link>
            }
        >
            <Head title={t('admin.projects.headTitle')} />

            <div className="space-y-4">
                <div className="max-w-sm">
                    <Input
                        aria-label={t('admin.projects.searchAria')}
                        placeholder={t('admin.projects.searchPlaceholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        leftIcon={<Search className="h-4 w-4" />}
                    />
                </div>

                {filtered.length === 0 ? (
                    <EmptyState
                        icon={<FolderKanban className="h-8 w-8" />}
                        title={search ? t('admin.projects.notFoundTitle') : t('admin.projects.emptyTitle')}
                        description={
                            search
                                ? t('admin.projects.notFoundDescription', { query: search })
                                : t('admin.projects.emptyDescription')
                        }
                        actionLabel={search ? t('admin.projects.resetSearch') : t('admin.projects.addNew')}
                        onAction={() => {
                            if (search) {
                                setSearch('');
                            } else {
                                router.visit('/admin/projects/create');
                            }
                        }}
                    />
                ) : (
                    <div className="studio-surface rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[680px]">
                                <thead className="bg-[#eae1cf]/70 dark:bg-[#18211b] border-b border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b] uppercase tracking-wider font-mono">
                                    <tr>
                                        <th className="p-4">{t('admin.projects.colTitle')}</th>
                                        <th className="p-4">{t('admin.projects.colCategory')}</th>
                                        <th className="p-4">{t('admin.projects.colStatus')}</th>
                                        <th className="p-4">{t('admin.projects.colVisibility')}</th>
                                        <th className="p-4">{t('admin.projects.colFeatured')}</th>
                                        <th className="p-4">{t('admin.projects.colDate')}</th>
                                        <th className="p-4 text-right">{t('admin.table.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#d6c9b2] dark:divide-[#27332b]">
                                    {filtered.map((p) => (
                                        <tr
                                            key={p.id}
                                            className="hover:bg-[#eae1cf]/40 dark:hover:bg-[#18211b]/50 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div className="font-semibold text-[#171712] dark:text-white text-sm">
                                                    {p.title}
                                                </div>
                                                <span className="text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                    /{p.slug}
                                                </span>
                                            </td>
                                            <td className="p-4 text-[#171712] dark:text-[#e8dfce]">
                                                {p.category?.name || '-'}
                                            </td>
                                            <td className="p-4">
                                                <Badge
                                                    variant={p.status === 'published' ? 'success' : 'default'}
                                                    size="sm"
                                                >
                                                    {p.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4">
                                                <Badge
                                                    variant={p.visibility === 'public' ? 'info' : 'warning'}
                                                    size="sm"
                                                >
                                                    {p.visibility}
                                                </Badge>
                                            </td>
                                            <td className="p-4 font-mono">
                                                {p.is_featured ? (
                                                    <span className="text-[#065F46] dark:text-[#34D399] font-semibold">
                                                        {t('common.yes')}
                                                    </span>
                                                ) : (
                                                    <span className="text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('common.no')}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4 text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                {formatDate(p.published_at || p.created_at)}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link href={`/admin/projects/${p.route_key}/edit`}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={t('admin.projects.editAria', { title: p.title })}
                                                        >
                                                            <Edit2 className="h-4 w-4" aria-hidden="true" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={t('admin.projects.deleteAria', { title: p.title })}
                                                        onClick={() => setProjectToDelete(p)}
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

            {projectToDelete && (
                <Modal
                    isOpen={Boolean(projectToDelete)}
                    onClose={() => setProjectToDelete(null)}
                    title={t('admin.projects.deleteTitle')}
                    description={t('admin.projects.deleteDescription', { title: projectToDelete.title })}
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setProjectToDelete(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>
                                {t('admin.projects.deleteConfirm')}
                            </Button>
                        </div>
                    }
                >
                    <Alert variant="error">
                        {t('admin.projects.deleteNotice')}
                    </Alert>
                </Modal>
            )}
        </AdminLayout>
    );
}
