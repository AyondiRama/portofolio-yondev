import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Article, Category, Tag } from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FileUpload } from '@/components/ui/FileUpload';
import { ArrowLeft, Save } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface ArticleFormProps {
    article?: Article;
    categories?: Category[];
    tags?: Tag[];
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

export default function ArticleForm({ article, categories = [], tags = [] }: ArticleFormProps) {
    const { t } = useI18n();
    const isEdit = Boolean(article);

    const { data, setData, post, put, transform, processing, errors } = useForm({
        title: article?.title || '',
        excerpt: article?.excerpt || '',
        content: article?.content || '',
        category_id: article?.category_id ? String(article.category_id) : '',
        status: article?.status || ('draft' as 'draft' | 'published' | 'scheduled' | 'archived'),
        tags: article?.tags?.map((t) => t.id) || ([] as number[]),
        featured_image: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isEdit && article) {
            if (data.featured_image) {
                transform((formData) => ({ ...formData, _method: 'put' }));
                post(`/admin/articles/${article.route_key}`, { forceFormData: true });
            } else {
                transform((formData) => formData);
                put(`/admin/articles/${article.route_key}`);
            }
        } else if (data.featured_image) {
            transform((formData) => formData);
            post('/admin/articles', { forceFormData: true });
        } else {
            transform((formData) => formData);
            post('/admin/articles');
        }
    };

    const toggleTag = (tagId: number) => {
        const current = [...data.tags];
        const index = current.indexOf(tagId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(tagId);
        }
        setData('tags', current);
    };

    return (
        <AdminLayout
            title={isEdit ? t('admin.articles.editHeading', { title: article?.title ?? '' }) : t('admin.articles.writeNew')}
            description={t('admin.articles.formDescription')}
            actions={
                <div className="flex gap-2">
                    <Link href="/admin/articles">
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
                        {isEdit ? t('admin.articles.updateArticle') : t('admin.articles.saveArticle')}
                    </Button>
                </div>
            }
        >
            <Head title={isEdit ? t('admin.articles.editHeadTitle') : t('admin.articles.createHeadTitle')} />

            <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
                <Card className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.articles.fieldTitle')}
                            placeholder={t('admin.articles.titlePlaceholder')}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                            required
                        />
                        <div className="space-y-1.5">
                            <label
                                htmlFor="article-category"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.articles.fieldCategory')}
                            </label>
                            <select
                                id="article-category"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                            >
                                <option value="">{t('admin.articles.selectCategory')}</option>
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label
                                htmlFor="article-status"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.articles.fieldStatus')}
                            </label>
                            <select
                                id="article-status"
                                value={data.status}
                                onChange={(e) =>
                                    setData('status', e.target.value as 'draft' | 'published' | 'scheduled' | 'archived')
                                }
                                className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                            >
                                <option value="draft">{t('admin.articles.statusDraft')}</option>
                                <option value="published">{t('admin.articles.statusPublished')}</option>
                                <option value="scheduled">{t('admin.articles.statusScheduled')}</option>
                                <option value="archived">{t('admin.articles.statusArchived')}</option>
                            </select>
                            {errors.status && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.status}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="article-excerpt"
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.articles.fieldExcerpt')}
                        </label>
                        <textarea
                            id="article-excerpt"
                            rows={2}
                            value={data.excerpt}
                            onChange={(e) => setData('excerpt', e.target.value)}
                            placeholder={t('admin.articles.excerptPlaceholder')}
                            className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3"
                        />
                        {errors.excerpt && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {errors.excerpt}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="article-content"
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.articles.fieldContent')} <span className="text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true">*</span>
                        </label>
                        <textarea
                            id="article-content"
                            rows={12}
                            required
                            value={data.content}
                            onChange={(e) => setData('content', e.target.value)}
                            placeholder={t('admin.articles.contentPlaceholder')}
                            className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3 font-mono"
                        />
                        {errors.content && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {errors.content}
                            </p>
                        )}
                    </div>
                </Card>

                <Card className="space-y-4">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('admin.articles.sectionImage')}
                    </h2>
                    <FileUpload
                        id="article-featured-image"
                        label={t('admin.articles.imageLabel')}
                        accept="image/*"
                        currentUrl={resolveStorageUrl(article?.featured_image_path)}
                        currentLabel={article?.title}
                        helpText={t('admin.uploads.imageHelp')}
                        error={errors.featured_image}
                        onFileSelected={(file) => setData('featured_image', file)}
                    />
                </Card>

                {tags.length > 0 && (
                    <Card className="space-y-3">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white">
                            {t('admin.articles.sectionTags')}
                        </h2>
                        <div className="flex flex-wrap gap-2" role="group" aria-label={t('admin.articles.tagsAria')}>
                            {tags.map((t) => {
                                const isSelected = data.tags.includes(t.id);
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => toggleTag(t.id)}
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

                <div className="flex justify-end gap-3">
                    <Link href="/admin/articles">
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
                        {isEdit ? t('admin.articles.updateArticle') : t('admin.articles.saveArticle')}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
