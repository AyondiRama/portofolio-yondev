import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Category, Project, Technology } from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FileUpload } from '@/components/ui/FileUpload';
import { ArrowLeft, Save, Link as LinkIcon } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface ProjectFormProps {
    project?: Project;
    categories?: Category[];
    technologies?: Technology[];
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

export default function ProjectForm({
    project,
    categories = [],
    technologies = [],
}: ProjectFormProps) {
    const { t } = useI18n();
    const isEdit = Boolean(project);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        title: project?.title || '',
        short_description: project?.short_description || '',
        description: project?.description || '',
        category_id: project?.category_id ? String(project.category_id) : '',
        role: project?.role || 'Lead Architect',
        status: project?.status || ('published' as 'draft' | 'published' | 'archived'),
        visibility: project?.visibility || ('public' as 'public' | 'private' | 'unlisted'),
        demo_url: project?.demo_url || '',
        repository_url: project?.repository_url || '',
        technologies: project?.technologies?.map((t) => t.id) || ([] as number[]),
        cover_image: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isEdit && project) {
            if (data.cover_image) {
                transform((formData) => ({ ...formData, _method: 'put' }));
                post(`/admin/projects/${project.route_key}`, { forceFormData: true });
            } else {
                transform((formData) => formData);
                put(`/admin/projects/${project.route_key}`);
            }
        } else if (data.cover_image) {
            transform((formData) => formData);
            post('/admin/projects', { forceFormData: true });
        } else {
            transform((formData) => formData);
            post('/admin/projects');
        }
    };

    const toggleTech = (techId: number) => {
        const current = [...data.technologies];
        const index = current.indexOf(techId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(techId);
        }
        setData('technologies', current);
    };

    return (
        <AdminLayout
            title={isEdit ? t('admin.projects.editHeading', { title: project?.title ?? '' }) : t('admin.projects.createTitle')}
            description={t('admin.projects.formDescription')}
            actions={
                <div className="flex gap-2">
                    <Link href="/admin/projects">
                        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                            {t('actions.cancel')}
                        </Button>
                    </Link>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        isLoading={processing}
                        disabled={processing}
                        leftIcon={<Save className="h-4 w-4" />}
                    >
                        {isEdit ? t('admin.projects.updateProject') : t('admin.projects.saveProject')}
                    </Button>
                </div>
            }
        >
            <Head title={isEdit ? t('admin.projects.editHeadTitle') : t('admin.projects.addHeadTitle')} />

            <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
                <Card className="space-y-4">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('admin.projects.sectionBasic')}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.projects.fieldTitle')}
                            placeholder={t('admin.projects.titlePlaceholder')}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                            required
                        />

                        <div className="space-y-1.5">
                            <label
                                htmlFor="project-category"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.projects.fieldCategory')}
                            </label>
                            <select
                                id="project-category"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                            >
                                <option value="">{t('admin.projects.selectCategory')}</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={String(c.id)}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.category_id}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="project-status"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.projects.fieldStatus')}
                            </label>
                            <select
                                id="project-status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value as 'draft' | 'published' | 'archived')}
                                className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                            >
                                <option value="published">{t('admin.projects.statusPublished')}</option>
                                <option value="draft">{t('admin.projects.statusDraft')}</option>
                                <option value="archived">{t('admin.projects.statusArchived')}</option>
                            </select>
                            {errors.status && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.status}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="project-visibility"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.projects.fieldVisibility')}
                            </label>
                            <select
                                id="project-visibility"
                                value={data.visibility}
                                onChange={(e) => setData('visibility', e.target.value as 'public' | 'private' | 'unlisted')}
                                className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                            >
                                <option value="public">{t('admin.projects.visibilityPublic')}</option>
                                <option value="private">{t('admin.projects.visibilityPrivate')}</option>
                                <option value="unlisted">{t('admin.projects.visibilityUnlisted')}</option>
                            </select>
                            {errors.visibility && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.visibility}
                                </p>
                            )}
                        </div>

                        <Input
                            label={t('admin.projects.fieldRole')}
                            value={data.role}
                            onChange={(e) => setData('role', e.target.value)}
                            error={errors.role}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="project-short-desc"
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.projects.fieldShortDescription')} <span className="text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true">*</span>
                        </label>
                        <textarea
                            id="project-short-desc"
                            rows={2}
                            required
                            value={data.short_description}
                            onChange={(e) => setData('short_description', e.target.value)}
                            placeholder={t('admin.projects.shortDescriptionPlaceholder')}
                            className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3"
                        />
                        {errors.short_description && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {errors.short_description}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="project-desc"
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.projects.fieldDescription')} <span className="text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true">*</span>
                        </label>
                        <textarea
                            id="project-desc"
                            rows={8}
                            required
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder={t('admin.projects.descriptionPlaceholder')}
                            className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3 font-mono"
                        />
                        {errors.description && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {errors.description}
                            </p>
                        )}
                    </div>
                </Card>

                <Card className="space-y-4">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('admin.projects.sectionCover')}
                    </h2>
                    <FileUpload
                        id="project-cover-image"
                        label={t('admin.projects.coverLabel')}
                        accept="image/*"
                        currentUrl={resolveStorageUrl(project?.cover_image_path)}
                        currentLabel={project?.title}
                        helpText={t('admin.uploads.imageHelp')}
                        error={errors.cover_image}
                        onFileSelected={(file) => setData('cover_image', file)}
                    />
                </Card>

                {technologies.length > 0 && (
                    <Card className="space-y-3">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white">
                            {t('admin.projects.sectionTech')}
                        </h2>
                        <div className="flex flex-wrap gap-2" role="group" aria-label={t('admin.projects.techAria')}>
                            {technologies.map((t) => {
                                const isSelected = data.technologies.includes(t.id);
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => toggleTech(t.id)}
                                        className={`min-h-[40px] px-3.5 rounded-lg text-xs font-mono transition-colors border ${
                                            isSelected
                                                ? 'bg-[#8a6a2f] text-white dark:text-[#14100a] border-[#6f5322] dark:bg-[#a8853f] dark:border-[#c0a05e]'
                                                : 'bg-[#eae1cf] text-[#171712] border-[#d6c9b2] hover:border-[#6c675b] dark:bg-[#18211b] dark:text-[#d8cfbe] dark:border-[#27332b] dark:hover:border-[#7a7467]'
                                        }`}
                                    >
                                        {t.name}
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                )}

                <Card className="space-y-4">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('admin.projects.sectionLinks')}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.projects.demoUrl')}
                            placeholder="https://..."
                            value={data.demo_url}
                            onChange={(e) => setData('demo_url', e.target.value)}
                            error={errors.demo_url}
                            leftIcon={<LinkIcon className="h-4 w-4" />}
                        />
                        <Input
                            label={t('admin.projects.repoUrl')}
                            placeholder="https://github.com/..."
                            value={data.repository_url}
                            onChange={(e) => setData('repository_url', e.target.value)}
                            error={errors.repository_url}
                            leftIcon={<LinkIcon className="h-4 w-4" />}
                        />
                    </div>
                </Card>

                <div className="flex justify-end gap-3">
                    <Link href="/admin/projects">
                        <Button type="button" variant="secondary" size="md">
                            {t('actions.cancel')}
                        </Button>
                    </Link>
                    <Button
                        type="submit"
                        size="md"
                        isLoading={processing}
                        disabled={processing}
                        leftIcon={<Save className="h-4 w-4" />}
                    >
                        {isEdit ? t('admin.projects.updateProject') : t('admin.projects.saveProject')}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
