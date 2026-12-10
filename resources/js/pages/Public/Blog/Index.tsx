import React, { useState, useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Article, Category, Tag } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { Card3D, ScrollReveal } from '@/components/motion';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { gridColumnsClass } from '@/lib/customizations';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { Search, Calendar, BookOpen, ArrowRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface BlogIndexProps {
    articles?: Article[];
    categories?: Category[];
    tags?: Tag[];
    seo?: SeoMetadata;
}

function getInitialTagFilter(): string | null {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('tag');
}

export default function BlogIndex({
    articles = [],
    categories = [],
    tags = [],
    seo,
}: BlogIndexProps) {
    const { t, locale } = useI18n();
    const { sections, theme, isEditMode, text } = usePageCustomization('blog');
    const { isMobile } = useDeviceCapability();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
    const [selectedTag, setSelectedTag] = useState<string | null>(getInitialTagFilter);

    const allow3d = isMobile ? theme.enable_3d && theme.enable_3d_mobile : theme.enable_3d;

    const orderedSections = useMemo(() => {
        if (sections.length > 0) return sections;
        return [
            { id: 'header', label: 'Tajuk Publikasi Teknis', layout: 'left-aligned', columns: 1, visible: true },
            { id: 'filters', label: 'Pencarian, Kategori & Topik', layout: 'bar', columns: 1, visible: true },
            { id: 'grid', label: 'Daftar Artikel Teknis', layout: 'cards-grid', columns: 3, visible: true },
        ];
    }, [sections]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        header: [
            { value: 'left-aligned', label: locale === 'en' ? 'Left Editorial' : 'Rata Kiri Editorial' },
            { value: 'centered', label: locale === 'en' ? 'Centered' : 'Rata Tengah' },
        ],
        filters: [
            { value: 'bar', label: locale === 'en' ? 'Unified Filter Bar' : 'Panel Filter Sebaris' },
            { value: 'stacked', label: locale === 'en' ? 'Stacked' : 'Bertumpuk' },
        ],
        grid: [
            { value: 'cards-grid', label: locale === 'en' ? 'Article Cards Grid' : 'Grid Kartu Artikel' },
            { value: 'cards-3d', label: locale === 'en' ? 'Interactive 3D Cards' : 'Kartu 3D Interaktif' },
            { value: 'editorial-rows', label: locale === 'en' ? 'Editorial List Rows' : 'Daftar Baris Editorial' },
        ],
    };

    const filteredArticles = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return articles.filter((article) => {
            const matchesCategory =
                selectedCategory === 'all' || article.category_id === selectedCategory;
            const matchesTag =
                !selectedTag || article.tags?.some((tg) => tg.slug === selectedTag);
            const matchesSearch =
                !needle ||
                article.title.toLowerCase().includes(needle) ||
                Boolean(article.excerpt && article.excerpt.toLowerCase().includes(needle));
            return matchesCategory && matchesTag && matchesSearch;
        });
    }, [articles, selectedCategory, selectedTag, searchQuery]);

    const renderSection = (sectionId: string, layout: string, columns: number) => {
        switch (sectionId) {
            case 'header': {
                const centered = layout === 'centered';
                return (
                    <ScrollReveal>
                        <div className={`space-y-3 max-w-2xl ${centered ? 'mx-auto text-center' : ''}`}>
                            <div className={`flex items-center gap-2 accent-text text-xs font-mono font-semibold ${centered ? 'justify-center' : ''}`}>
                                <BookOpen className="h-4 w-4" aria-hidden="true" />
                                <EditableText pageKey="blog" field="kicker" value={text('kicker', t('public.blog.eyebrow'))} />
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171712] dark:text-white tracking-tight">
                                <EditableText pageKey="blog" field="title" value={text('title', t('public.blog.title'))} />
                            </h1>
                            <p className="text-sm sm:text-base text-[#5c574b] dark:text-[#a79e8b]">
                                <EditableText pageKey="blog" field="subtitle" value={text('subtitle', t('public.blog.intro'))} multiline />
                            </p>
                        </div>
                    </ScrollReveal>
                );
            }

            case 'filters': {
                const stacked = layout === 'stacked';
                return (
                    <div className="studio-surface rounded-[var(--radius-xl,16px)] p-4 space-y-4">
                        <div className={`flex ${stacked ? 'flex-col items-stretch' : 'flex-col md:flex-row items-stretch md:items-center justify-between'} gap-4`}>
                            <div className={stacked ? 'w-full' : 'w-full md:w-80'}>
                                <Input
                                    aria-label={t('public.blog.searchAria')}
                                    placeholder={text('search_placeholder', t('public.blog.searchPlaceholder'))}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    leftIcon={<Search className="h-4 w-4" />}
                                />
                            </div>

                            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('public.blog.categoryFilterAria')}>
                                <button
                                    type="button"
                                    aria-pressed={selectedCategory === 'all' && !selectedTag}
                                    onClick={() => {
                                        setSelectedCategory('all');
                                        setSelectedTag(null);
                                    }}
                                    className={`min-h-[44px] px-3.5 rounded-[var(--radius-md,8px)] text-xs font-semibold transition-colors ${
                                        selectedCategory === 'all' && !selectedTag
                                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                            : 'bg-[#eae1cf] text-[#5c574b] hover:text-[#171712] dark:bg-[#18211b] dark:text-[#a79e8b] dark:hover:text-white'
                                    }`}
                                >
                                    {text('all_filter_label', t('public.blog.all'))}
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        aria-pressed={selectedCategory === cat.id}
                                        onClick={() => {
                                            setSelectedCategory(cat.id);
                                            setSelectedTag(null);
                                        }}
                                        className={`min-h-[44px] px-3.5 rounded-[var(--radius-md,8px)] text-xs font-semibold transition-colors ${
                                            selectedCategory === cat.id
                                                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                                : 'bg-[#eae1cf] text-[#5c574b] hover:text-[#171712] dark:bg-[#18211b] dark:text-[#a79e8b] dark:hover:text-white'
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {tags.length > 0 && (
                            <div className="pt-3 border-t border-[#d6c9b2] dark:border-[#27332b] flex flex-wrap items-center gap-2" role="group" aria-label={t('public.blog.tagFilterAria')}>
                                <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b] mr-1">
                                    {t('public.blog.topic')}
                                </span>
                                {tags.map((tg) => {
                                    const isActive = selectedTag === tg.slug;
                                    return (
                                        <button
                                            key={tg.id}
                                            type="button"
                                            aria-pressed={isActive}
                                            onClick={() => setSelectedTag(isActive ? null : tg.slug)}
                                            className={`min-h-[36px] px-2.5 rounded-md text-xs font-mono transition-colors border ${
                                                isActive
                                                    ? 'accent-badge border-[var(--accent)]'
                                                    : 'bg-white dark:bg-[#111a15] border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b] hover:text-[#171712] dark:hover:text-white'
                                            }`}
                                        >
                                            #{tg.name}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            }

            case 'grid': {
                if (filteredArticles.length === 0) {
                    return (
                        <EmptyState
                            title={t('public.blog.emptyTitle')}
                            description={t('public.blog.emptyDescription')}
                            actionLabel={t('public.shared.resetFilters')}
                            onAction={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                                setSelectedTag(null);
                            }}
                        />
                    );
                }

                const use3d = layout === 'cards-3d' && allow3d;
                const isRows = layout === 'editorial-rows';

                return (
                    <div className={isRows ? 'space-y-4' : `grid ${gridColumnsClass(columns)} gap-6`}>
                        {filteredArticles.map((article) => {
                            const card = (
                                <Link
                                    key={article.id}
                                    href={`/blog/${article.slug}`}
                                    className="studio-card p-6 h-full flex flex-col justify-between group block"
                                >
                                    <div className="space-y-4">
                                        {article.featured_image_path && (
                                            <div className="aspect-video w-full rounded-lg bg-[#eae1cf] dark:bg-[#18211b] overflow-hidden border border-[#d6c9b2] dark:border-[#27332b]">
                                                <img
                                                    src={article.featured_image_path}
                                                    alt={article.title}
                                                    width={480}
                                                    height={270}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>{formatDate(article.published_at || article.created_at)}</span>
                                                <span aria-hidden="true">/</span>
                                                <span>{article.reading_time_minutes} {t('public.blog.minutesRead')}</span>
                                            </div>

                                            <h2 className="text-lg font-bold text-[#171712] dark:text-white group-hover:text-[var(--accent)] transition-colors leading-snug">
                                                {article.title}
                                            </h2>

                                            <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] line-clamp-2 leading-relaxed">
                                                {article.excerpt}
                                            </p>
                                        </div>

                                        {article.tags && article.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {article.tags.map((tg) => (
                                                    <span
                                                        key={tg.id}
                                                        className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b] bg-[#eae1cf] dark:bg-[#18211b] px-2 py-0.5 rounded"
                                                    >
                                                        #{tg.name}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4 mt-5 border-t border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-between text-xs font-semibold accent-text">
                                        <EditableText pageKey="blog" field="cta_label" value={text('cta_label', t('public.blog.readArticle'))} />
                                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                                    </div>
                                </Link>
                            );

                            return use3d ? (
                                <Card3D key={article.id} maxTilt={7}>{card}</Card3D>
                            ) : (
                                <React.Fragment key={article.id}>{card}</React.Fragment>
                            );
                        })}
                    </div>
                );
            }

            default:
                return null;
        }
    };

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.blog.metaTitle')} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 sm:space-y-12">
                {orderedSections.map((section, idx) => {
                    if (!section.visible && !isEditMode) return null;
                    const body = renderSection(section.id, section.layout, section.columns);
                    return (
                        <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                            <SectionCustomizerBar
                                pageKey="blog"
                                section={section}
                                index={idx}
                                total={orderedSections.length}
                                layoutOptions={schemaLayouts[section.id]}
                                columnOptions={section.id === 'grid' ? [3, 2, 1] : [1]}
                            />
                            {body}
                        </div>
                    );
                })}
            </div>
        </PublicLayout>
    );
}
