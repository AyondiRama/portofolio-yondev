import React from 'react';
import { Link } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Project } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, ExternalLink, FolderGit2, Calendar, User } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface ProjectShowProps {
    project: Project;
    seo?: SeoMetadata;
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

export default function ProjectShow({ project, seo }: ProjectShowProps) {
    const { t } = useI18n();
    const coverSrc = resolveStorageUrl(project.cover_image_path);

    return (
        <PublicLayout>
            <SeoHead
                seo={seo}
                title={t('public.projects.show.metaTitle', { title: project.title })}
                description={project.short_description}
                type="article"
            />

            <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 sm:space-y-12">
                <div>
                    <Link href="/projects">
                        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                            {t('public.projects.show.backToCatalog')}
                        </Button>
                    </Link>
                </div>

                <header className="space-y-6">
                    <div className="flex flex-wrap items-center gap-2">
                        {project.category && (
                            <Badge variant="info" size="sm">{project.category.name}</Badge>
                        )}
                        <Badge variant="outline" size="sm">{project.visibility}</Badge>
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171712] dark:text-white tracking-tight leading-tight">
                        {project.title}
                    </h1>

                    <p className="text-base sm:text-lg text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed max-w-3xl">
                        {project.short_description}
                    </p>

                    <div className="flex flex-wrap items-center gap-6 py-4 border-y border-[#d6c9b2] dark:border-[#27332b] text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                        {project.role && (
                            <div className="flex items-center gap-1.5">
                                <User className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                <span>
                                    {t('public.projects.show.role')}{' '}
                                    <strong className="text-[#171712] dark:text-white">{project.role}</strong>
                                </span>
                            </div>
                        )}
                        {(project.start_date || project.end_date) && (
                            <div className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                <span>
                                    {t('public.projects.show.period')}{' '}
                                    <strong className="text-[#171712] dark:text-white">
                                        {formatDate(project.start_date)} {t('public.shared.dateRangeSeparator')}{' '}
                                        {project.end_date ? formatDate(project.end_date) : t('public.shared.present')}
                                    </strong>
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        {project.demo_url && (
                            <a href={project.demo_url} target="_blank" rel="noreferrer">
                                <Button size="md" rightIcon={<ExternalLink className="h-4 w-4" />}>
                                    {t('public.projects.show.openDemo')}
                                </Button>
                            </a>
                        )}
                        {project.repository_url && (
                            <a href={project.repository_url} target="_blank" rel="noreferrer">
                                <Button variant="secondary" size="md" leftIcon={<FolderGit2 className="h-4 w-4" />}>
                                    {t('public.projects.show.repository')}
                                </Button>
                            </a>
                        )}
                        {project.links?.map((link) => (
                            <a key={link.id} href={link.url} target="_blank" rel="noreferrer">
                                <Button variant="outline" size="md" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                                    {link.label}
                                </Button>
                            </a>
                        ))}
                    </div>
                </header>

                {coverSrc && (
                    <div className="rounded-2xl overflow-hidden border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf] dark:bg-[#111a15]">
                        <img
                            src={coverSrc}
                            alt={project.title}
                            width={1200}
                            height={675}
                            className="w-full max-h-[500px] object-cover"
                        />
                    </div>
                )}

                {project.technologies && project.technologies.length > 0 && (
                    <section aria-labelledby="tech-stack-heading" className="space-y-3">
                        <h2
                            id="tech-stack-heading"
                            className="text-xs font-mono font-semibold text-[#7a5d29] dark:text-[#d6bc80] uppercase tracking-wider"
                        >
                            {t('public.projects.show.techStack')}
                        </h2>
                        <div className="flex flex-wrap gap-2">
                            {project.technologies.map((t) => (
                                <span
                                    key={t.id}
                                    className="px-3 py-1.5 rounded-lg bg-[#eae1cf] dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] text-xs font-mono text-[#171712] dark:text-[#e8dfce]"
                                >
                                    {t.name}
                                </span>
                            ))}
                        </div>
                    </section>
                )}

                <section aria-labelledby="case-study-heading" className="space-y-4 pt-6 border-t border-[#d6c9b2] dark:border-[#27332b]">
                    <h2 id="case-study-heading" className="text-xl sm:text-2xl font-bold text-[#171712] dark:text-white">
                        {t('public.projects.show.caseStudy')}
                    </h2>
                    <div className="text-sm sm:text-base text-[#171712] dark:text-[#e8dfce] leading-relaxed whitespace-pre-line">
                        {project.description}
                    </div>
                </section>

                {project.media && project.media.length > 0 && (
                    <section aria-labelledby="gallery-heading" className="space-y-4 pt-6 border-t border-[#d6c9b2] dark:border-[#27332b]">
                        <h2 id="gallery-heading" className="text-xl font-bold text-[#171712] dark:text-white">
                            {project.category?.slug === 'dokumen-proyek'
                                ? t('public.projects.show.documentsAndDiagrams')
                                : t('public.projects.show.gallery')}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {project.media.map((m) => (
                                <figure
                                    key={m.id}
                                    className="rounded-xl overflow-hidden border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15]"
                                >
                                    <img
                                        src={resolveStorageUrl(m.media_path) || ''}
                                        alt={m.alt_text || t('public.projects.show.mediaAlt', { title: project.title })}
                                        width={640}
                                        height={360}
                                        loading="lazy"
                                        className={`w-full h-56 ${project.category?.slug === 'dokumen-proyek' ? 'object-contain bg-[#eae1cf] dark:bg-[#111a15]' : 'object-cover'}`}
                                    />
                                    {m.caption && (
                                        <figcaption className="p-3 text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                            {m.caption}
                                        </figcaption>
                                    )}
                                </figure>
                            ))}
                        </div>
                    </section>
                )}
            </article>
        </PublicLayout>
    );
}
