import React, { useState, useMemo } from 'react';
import { Link } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Project, Category, Technology, GitHubRepo } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/motion';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { gridColumnsClass } from '@/lib/customizations';
import {
    Search,
    ExternalLink,
    ArrowRight,
    FolderKanban,
    Star,
    GitFork,
    Globe,
    Code2,
    FileText,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface ProjectsIndexProps {
    projects?: Project[];
    githubRepositories?: GitHubRepo[];
    categories?: Category[];
    technologies?: Technology[];
    seo?: SeoMetadata;
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

const previewPalettes = [
    { base: '#1A241D', accent: '#C0A05E', glow: '#3B4A3A' },
    { base: '#2A2020', accent: '#C99A7A', glow: '#4A3230' },
    { base: '#241E16', accent: '#D6BC80', glow: '#4D3D24' },
    { base: '#20261F', accent: '#B7A47C', glow: '#3E4636' },
    { base: '#1C2429', accent: '#A9B7A0', glow: '#37453C' },
];

function paletteFor(value: string) {
    const hash = Array.from(value).reduce((result, character) => {
        return (result * 31 + character.charCodeAt(0)) >>> 0;
    }, 0);

    return previewPalettes[hash % previewPalettes.length];
}

interface ProjectThumbnailProps {
    title: string;
    label: string;
    descriptor?: string;
    imagePath?: string | null;
    categorySlug?: string;
    locale?: string;
    variant?: 'project' | 'repository';
    className?: string;
}

function documentTypeFor(title: string, locale: string): string {
    const normalizedTitle = title.toLocaleLowerCase();

    if (normalizedTitle.includes('srs')) return 'SRS';
    if (normalizedTitle.includes('skpl')) return 'SKPL';
    if (normalizedTitle.includes('test case')) return 'TEST CASE';
    if (normalizedTitle.includes('uml')) return 'UML';

    return locale === 'en' ? 'DOCUMENT' : 'DOKUMEN';
}

function ProjectThumbnail({
    title,
    label,
    descriptor,
    imagePath,
    categorySlug,
    locale = 'id',
    variant = 'project',
    className = '',
}: ProjectThumbnailProps) {
    const imageUrl = resolveStorageUrl(imagePath);
    const palette = paletteFor(title);
    const thumbnailLabel = variant === 'repository' ? 'SOURCE REPOSITORY' : 'PROJECT';
    const isDocument = categorySlug === 'dokumen-proyek';
    const documentType = documentTypeFor(title, locale);

    if (isDocument && imageUrl) {
        return (
            <div className={`relative aspect-video w-full shrink-0 overflow-hidden bg-[#ece4d4] dark:bg-[#232b24] ${className}`}>
                <img
                    src={imageUrl}
                    alt={`${title} ${locale === 'en' ? 'document thumbnail' : 'thumbnail dokumen'}`}
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                />
            </div>
        );
    }

    if (isDocument) {
        return (
            <div
                role="img"
                aria-label={`${title} ${locale === 'en' ? 'document thumbnail' : 'thumbnail dokumen'}`}
                className={`relative isolate flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden bg-[#ece4d4] p-4 dark:bg-[#232b24] sm:p-5 ${className}`}
            >
                <div
                    aria-hidden="true"
                    className="absolute -right-8 -top-10 h-32 w-32 rotate-12 rounded-lg border border-[#b3a892]/35 dark:border-white/10"
                />
                <div className="relative flex h-full w-[72%] max-w-[300px] flex-col justify-between overflow-hidden rounded-sm border border-[#d6c9b2] bg-[#FCFBF7] px-4 py-3 shadow-[0_5px_16px_rgba(23,23,18,0.14)] dark:border-[#4b5446] dark:bg-[#F5F3EC] sm:px-5 sm:py-4">
                    <div className="flex items-center justify-between gap-2 border-b border-[#d6c9b2] pb-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#5c574b] sm:text-[9px]">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-[#7a5d29]" aria-hidden="true" />
                            <span className="truncate">{locale === 'en' ? 'PROJECT DOCUMENT' : 'DOKUMEN PROYEK'}</span>
                        </span>
                        <span className="shrink-0 rounded-sm bg-[#f1e8d5] px-1.5 py-1 text-[7px] font-bold tracking-wide text-[#7a5d29] sm:text-[8px]">
                            {documentType}
                        </span>
                    </div>

                    <div className="space-y-2 py-2">
                        <p className="line-clamp-2 text-sm font-bold leading-tight text-[#171712] sm:text-base">
                            {title}
                        </p>
                        <div className="space-y-1.5" aria-hidden="true">
                            <span className="block h-1 w-full rounded-full bg-[#d6c9b2]" />
                            <span className="block h-1 w-[82%] rounded-full bg-[#d6c9b2]" />
                            <span className="block h-1 w-[64%] rounded-full bg-[#d6c9b2]" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#d6c9b2] pt-2 text-[8px] text-[#7a7467] sm:text-[9px]">
                        <span className="truncate">{label}</span>
                        <span className="shrink-0 font-mono uppercase tracking-wide">{locale === 'en' ? 'FILE' : 'BERKAS'}</span>
                    </div>
                </div>
            </div>
        );
    }

    if (imageUrl) {
        return (
            <div
                className={`relative aspect-video w-full shrink-0 overflow-hidden bg-[#eae1cf] dark:bg-[#18211b] ${className}`}
            >
                <img
                    src={imageUrl}
                    alt={`${title} thumbnail`}
                    width={640}
                    height={360}
                    loading="lazy"
                    className="h-full w-full object-cover"
                />
            </div>
        );
    }

    if (categorySlug === 'hardware-iot') {
        return (
            <div
                role="img"
                aria-label={`${title} ${locale === 'en' ? 'hardware project thumbnail' : 'thumbnail proyek hardware'}`}
                className={`relative isolate aspect-video w-full shrink-0 overflow-hidden bg-[#1B2A22] p-4 sm:p-5 ${className}`}
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 640 360"
                    className="absolute inset-0 h-full w-full text-[#C0A05E]/35"
                    fill="none"
                >
                    <path d="M40 72h130v68h94m68 0h96v-58h154M40 284h146v-64h106m75 0h89v58h126M320 140v80" stroke="currentColor" strokeWidth="2" />
                    <circle cx="40" cy="72" r="6" fill="currentColor" />
                    <circle cx="40" cy="284" r="6" fill="currentColor" />
                    <circle cx="582" cy="82" r="6" fill="currentColor" />
                    <circle cx="582" cy="278" r="6" fill="currentColor" />
                </svg>
                <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6BC80]">
                            HARDWARE / IOT
                        </span>
                        <span className="rounded-full border border-white/15 bg-black/20 px-2.5 py-1 text-[10px] text-white/75">
                            {label}
                        </span>
                    </div>
                    <div className="mx-auto flex h-24 w-32 items-center justify-center rounded-none border border-[#C0A05E]/50 bg-[#24322A]/90 shadow-[0_0_38px_rgba(192,160,94,0.14)]">
                        <div className="grid h-14 w-20 grid-cols-4 gap-1 rounded-none border border-[#C0A05E]/30 p-2" aria-hidden="true">
                            {Array.from({ length: 12 }).map((_, index) => (
                                <span key={index} className="rounded-sm bg-[#C0A05E]/30" />
                            ))}
                        </div>
                    </div>
                    <p className="line-clamp-2 max-w-[88%] text-base font-bold leading-tight text-white sm:text-lg">
                        {title}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div
            role="img"
            aria-label={`${title} project thumbnail`}
            className={`relative isolate aspect-video w-full shrink-0 overflow-hidden p-4 sm:p-5 ${className}`}
            style={{
                background: `radial-gradient(circle at 78% 18%, ${palette.glow} 0, transparent 40%), linear-gradient(135deg, ${palette.base}, #0C1410)`,
            }}
        >
            <div
                aria-hidden="true"
                className="absolute -right-10 -top-12 h-40 w-40 rounded-full border border-white/10"
            />
            <div
                aria-hidden="true"
                className="absolute -bottom-14 right-8 h-36 w-36 rotate-12 rounded-[2rem] border border-white/10 bg-white/[0.03]"
            />
            <div className="relative flex h-full flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
                        <Code2 className="h-3.5 w-3.5" style={{ color: palette.accent }} aria-hidden="true" />
                        AYONDEV / {thumbnailLabel}
                    </span>
                    <span className="max-w-[45%] truncate rounded-full border border-white/15 bg-black/15 px-2.5 py-1 text-[10px] font-medium text-white/80">
                        {label}
                    </span>
                </div>

                <div className="max-w-[88%] space-y-1.5">
                    <p className="line-clamp-2 text-lg font-bold leading-tight text-white sm:text-xl">
                        {title}
                    </p>
                    {descriptor && (
                        <p className="line-clamp-1 text-xs text-white/65">
                            {descriptor}
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-1.5 w-8 rounded-full" style={{ backgroundColor: palette.accent }} />
                    <span className="h-1.5 w-4 rounded-full bg-white/25" />
                    <span className="h-1.5 w-2 rounded-full bg-white/15" />
                </div>
            </div>
        </div>
    );
}

export default function ProjectsIndex({
    projects = [],
    githubRepositories = [],
    categories = [],
    seo,
}: ProjectsIndexProps) {
    const { t, locale } = useI18n();
    const { sections, isEditMode, text } = usePageCustomization('projects');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');

    const orderedSections = useMemo(() => {
        if (sections.length > 0) return sections;
        return [
            { id: 'header', label: 'Tajuk Katalog Proyek', layout: 'left-aligned', columns: 1, visible: true },
            { id: 'filters', label: 'Pencarian & Filter Kategori', layout: 'bar', columns: 1, visible: true },
            { id: 'grid', label: 'Daftar Proyek & Studi Kasus', layout: 'cards-3d', columns: 3, visible: true },
        ];
    }, [sections]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        header: [
            { value: 'left-aligned', label: locale === 'en' ? 'Left Editorial' : 'Rata Kiri Editorial' },
            { value: 'centered', label: locale === 'en' ? 'Centered' : 'Rata Tengah' },
        ],
        filters: [
            { value: 'bar', label: locale === 'en' ? 'Inline Filter Bar' : 'Bilah Filter Sebaris' },
            { value: 'stacked', label: locale === 'en' ? 'Stacked' : 'Bertumpuk' },
        ],
        grid: [
            { value: 'cards-3d', label: locale === 'en' ? 'Interactive 3D Cards' : 'Kartu 3D Interaktif' },
            { value: 'cards-grid', label: locale === 'en' ? 'Clean Grid Cards' : 'Grid Kartu Bersih' },
            { value: 'spotlight-rows', label: locale === 'en' ? 'Row List' : 'Daftar Baris' },
        ],
    };

    const filteredProjects = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return projects.filter((project) => {
            const matchesCategory =
                selectedCategory === 'all' || project.category_id === selectedCategory;
            const matchesSearch =
                !needle ||
                project.title.toLowerCase().includes(needle) ||
                project.short_description.toLowerCase().includes(needle) ||
                Boolean(
                    project.technologies?.some((tech) =>
                        tech.name.toLowerCase().includes(needle),
                    ),
                );
            return matchesCategory && matchesSearch;
        });
    }, [projects, selectedCategory, searchQuery]);

    const renderSection = (sectionId: string, layout: string, columns: number) => {
        switch (sectionId) {
            case 'header': {
                const centered = layout === 'centered';
                return (
                    <ScrollReveal>
                        <div className={`space-y-3 max-w-2xl ${centered ? 'mx-auto text-center' : ''}`}>
                            <div className={`flex items-center gap-2 accent-text text-xs font-mono font-semibold ${centered ? 'justify-center' : ''}`}>
                                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                                <EditableText pageKey="projects" field="kicker" value={text('kicker', t('public.projects.eyebrow'))} />
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171712] dark:text-white tracking-tight">
                                <EditableText pageKey="projects" field="title" value={text('title', t('public.projects.title'))} />
                            </h1>
                            <p className="text-sm sm:text-base text-[#5c574b] dark:text-[#a79e8b]">
                                <EditableText pageKey="projects" field="subtitle" value={text('subtitle', t('public.projects.intro'))} multiline />
                            </p>
                        </div>
                    </ScrollReveal>
                );
            }

            case 'filters': {
                const stacked = layout === 'stacked';
                return (
                    <div className={`studio-surface rounded-[var(--radius-xl,16px)] p-4 flex ${stacked ? 'flex-col items-stretch' : 'flex-col md:flex-row items-stretch md:items-center justify-between'} gap-4`}>
                        <div className={stacked ? 'w-full' : 'w-full md:w-80'}>
                            <Input
                                aria-label={t('public.projects.searchAria')}
                                placeholder={text('search_placeholder', t('public.projects.searchPlaceholder'))}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                leftIcon={<Search className="h-4 w-4" />}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('public.projects.filterAria')}>
                            <button
                                type="button"
                                aria-pressed={selectedCategory === 'all'}
                                onClick={() => setSelectedCategory('all')}
                                className={`min-h-[44px] px-3.5 rounded-[var(--radius-md,8px)] text-xs font-semibold transition-colors ${
                                    selectedCategory === 'all'
                                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                        : 'bg-[#eae1cf] text-[#5c574b] hover:text-[#171712] dark:bg-[#18211b] dark:text-[#a79e8b] dark:hover:text-white'
                                }`}
                            >
                                {text('all_filter_label', t('public.projects.all'))} ({projects.length})
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    aria-pressed={selectedCategory === cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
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
                );
            }

            case 'grid': {
                if (filteredProjects.length === 0) {
                    return (
                        <EmptyState
                            title={t('public.projects.emptyTitle')}
                            description={
                                searchQuery
                                    ? t('public.projects.emptySearch', { query: searchQuery })
                                    : t('public.projects.emptyCategory')
                            }
                            actionLabel={t('public.shared.resetFilters')}
                            onAction={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                            }}
                        />
                    );
                }

                const isRows = layout === 'spotlight-rows';

                return (
                    <div className={isRows ? 'space-y-4' : `grid ${gridColumnsClass(columns)} auto-rows-fr items-stretch gap-6`}>
                        {filteredProjects.map((project) => {
                            const innerCard = (
                                <div className={`flex h-full min-h-[470px] ${isRows ? 'flex-col md:min-h-[280px] md:flex-row' : 'flex-col'}`}>
                                    <ProjectThumbnail
                                        title={project.title}
                                        label={project.category?.name || project.role || t('public.projects.fallbackCategory')}
                                        descriptor={project.technologies?.slice(0, 3).map((technology) => technology.name).join(', ')}
                                        imagePath={project.cover_image_path}
                                        categorySlug={project.category?.slug}
                                        locale={locale}
                                        className={isRows ? 'md:aspect-auto md:min-h-[280px] md:w-72' : ''}
                                    />

                                    <div className="flex flex-1 flex-col gap-4 p-5">
                                        <div className="space-y-3">
                                            <div>
                                                <h2 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-snug text-[#171712] dark:text-white">
                                                    <Link
                                                        href={`/projects/${project.slug}`}
                                                        className="rounded-sm outline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                                                    >
                                                        {project.title}
                                                    </Link>
                                                </h2>
                                                <p className="mt-1.5 min-h-[6rem] line-clamp-4 text-sm leading-relaxed text-[#5c574b] dark:text-[#a79e8b]">
                                                    {project.short_description}
                                                </p>
                                            </div>

                                            {project.technologies && project.technologies.length > 0 && (
                                                <div className="flex min-h-7 flex-wrap content-start gap-1.5">
                                                    {project.technologies.slice(0, 4).map((tech) => (
                                                        <span
                                                            key={tech.id}
                                                            className="rounded bg-[#eae1cf] px-2 py-0.5 text-xs font-mono text-[#171712] dark:bg-[#18211b] dark:text-[#d8cfbe]"
                                                        >
                                                            {tech.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#d6c9b2] pt-3 dark:border-[#27332b]">
                                            <Link
                                                href={`/projects/${project.slug}`}
                                                className="min-h-10 inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold accent-text hover:bg-[#eae1cf] dark:hover:bg-[#18211b]"
                                            >
                                                <EditableText
                                                    pageKey="projects"
                                                    field="cta_label"
                                                    value={text('cta_label', t('public.projects.viewCaseStudy'))}
                                                />
                                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                            </Link>
                                            {project.demo_url && (
                                                <a
                                                    href={project.demo_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    aria-label={t('public.projects.demoAria', { title: project.title })}
                                                    className="min-h-10 inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#5c574b] hover:bg-[#eae1cf] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:bg-[#18211b] dark:hover:text-white"
                                                >
                                                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                                                    {locale === 'en' ? 'Visit site' : 'Kunjungi situs'}
                                                </a>
                                            )}
                                            {project.repository_url && (
                                                <a
                                                    href={project.repository_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="min-h-10 inline-flex items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#5c574b] hover:bg-[#eae1cf] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:bg-[#18211b] dark:hover:text-white"
                                                >
                                                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                    GitHub
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );

                            return (
                                <article
                                    key={project.id}
                                    className="studio-card h-full overflow-hidden motion-safe:hover:-translate-y-1"
                                >
                                    {innerCard}
                                </article>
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
            <SeoHead seo={seo} title={t('public.projects.metaTitle')} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 sm:space-y-12">
                {orderedSections.map((section, idx) => {
                    if (!section.visible && !isEditMode) return null;
                    const body = renderSection(section.id, section.layout, section.columns);
                    return (
                        <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                            <SectionCustomizerBar
                                pageKey="projects"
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

                {githubRepositories.length > 0 && (
                    <section aria-labelledby="github-repositories-title" className="space-y-5">
                        <div className="max-w-2xl space-y-2">
                            <h2 id="github-repositories-title" className="text-2xl sm:text-3xl font-bold text-[#171712] dark:text-white">
                                {t('public.projects.githubHeading')}
                            </h2>
                            <p className="text-sm text-[#5c574b] dark:text-[#a79e8b]">
                                {t('public.projects.githubIntro')}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 auto-rows-fr items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {githubRepositories.map((repository) => (
                                <article key={repository.github_repo_id} className="studio-card flex h-full min-h-[440px] flex-col overflow-hidden">
                                    <ProjectThumbnail
                                        title={repository.name}
                                        label={repository.language || t('public.projects.githubLanguageMissing')}
                                        descriptor={repository.full_name}
                                        locale={locale}
                                        variant="repository"
                                    />

                                    <div className="flex flex-1 flex-col gap-4 p-5">
                                        <div className="space-y-2">
                                            <a
                                                href={repository.html_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={t('public.projects.githubOpen', { name: repository.name })}
                                                className="min-h-10 inline-flex max-w-full items-center gap-2 text-base font-semibold text-[#171712] hover:underline dark:text-white underline-offset-4"
                                            >
                                                <span className="line-clamp-1">{repository.name}</span>
                                                <ExternalLink className="h-4 w-4 shrink-0 accent-text" aria-hidden="true" />
                                            </a>
                                            <p className="line-clamp-1 break-all text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                                {repository.full_name}
                                            </p>
                                            <p className="min-h-[6rem] line-clamp-4 text-sm leading-relaxed text-[#5c574b] dark:text-[#a79e8b]">
                                                {repository.description || t('public.projects.githubDescriptionMissing')}
                                            </p>
                                        </div>

                                        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#d6c9b2] pt-3 text-xs text-[#5c574b] dark:border-[#27332b] dark:text-[#a79e8b]">
                                            <span className="font-medium text-[#171712] dark:text-white">
                                                {repository.language || t('public.projects.githubLanguageMissing')}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                                                {repository.stars_count} {t('public.projects.githubStars')}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                                                {repository.forks_count} {t('public.projects.githubForks')}
                                            </span>
                                            <a
                                                href={repository.html_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="min-h-10 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#eae1cf] px-3 text-xs font-semibold text-[#171712] hover:bg-[#E2DFD6] dark:bg-[#18211b] dark:text-white dark:hover:bg-[#222733]"
                                            >
                                                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                {locale === 'en' ? 'Open repository' : 'Buka repository'}
                                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                            </a>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
