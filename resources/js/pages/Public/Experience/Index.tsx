import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Award, Briefcase, CalendarDays, Laptop, MapPin } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Experience } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { certificateOriginals, PortfolioOriginalAsset, portfolioThumbnailUrl } from '@/lib/portfolio-originals';
import { formatMonthYear } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface WorkExperienceProps {
    experiences?: Experience[];
    jobSimulations?: Experience[];
    seo?: SeoMetadata;
}

type ExperienceFilter = 'all' | 'professional' | 'job_simulation';

function detailLines(value: string | null): string[] {
    return value
        ? value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
        : [];
}

function findJobSimulationCertificate(experience: Experience): PortfolioOriginalAsset | undefined {
    if (experience.experience_type !== 'job_simulation') {
        return undefined;
    }

    const companyKeyword = experience.company_name.toLowerCase().replace(/\s*\(forage\)/g, '').trim();
    if (!companyKeyword) {
        return undefined;
    }

    return certificateOriginals.find(
        (asset) =>
            asset.category === 'job-simulation' &&
            `${asset.issuer ?? ''} ${asset.title.en}`.toLowerCase().includes(companyKeyword),
    );
}

export default function WorkExperienceIndex({
    experiences = [],
    jobSimulations = [],
    seo,
}: WorkExperienceProps) {
    const { t, locale } = useI18n();
    const [filter, setFilter] = useState<ExperienceFilter>('all');

    const visibleExperiences = useMemo(() => {
        if (filter === 'professional') {
            return experiences;
        }
        if (filter === 'job_simulation') {
            return jobSimulations;
        }

        return [...experiences, ...jobSimulations].sort(
            (left, right) =>
                String(right.start_date).localeCompare(String(left.start_date)) ||
                left.sort_order - right.sort_order,
        );
    }, [experiences, jobSimulations, filter]);

    const totalCount = experiences.length + jobSimulations.length;

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.workExperience.metaTitle')} />

            <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
                <header className="mb-10 max-w-3xl space-y-4 sm:mb-14">
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                        <Briefcase className="h-4 w-4" aria-hidden="true" />
                        {t('public.workExperience.eyebrow')}
                    </p>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#171712] dark:text-white sm:text-5xl">
                        {t('public.workExperience.title')}
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe] sm:text-base">
                        {t('public.workExperience.intro')}
                    </p>
                </header>

                {totalCount > 0 && (
                    <div
                        role="tablist"
                        aria-label={t('public.workExperience.filterAria')}
                        className="mb-8 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#d6c9b2] bg-[#eae1cf] p-1 dark:border-[#27332b] dark:bg-[#111a15]"
                    >
                        {(
                            [
                                { id: 'all', label: t('public.workExperience.filterAll', { count: totalCount }) },
                                {
                                    id: 'professional',
                                    label: t('public.workExperience.filterProfessional', { count: experiences.length }),
                                },
                                {
                                    id: 'job_simulation',
                                    label: t('public.workExperience.filterJobSimulation', { count: jobSimulations.length }),
                                },
                            ] as const
                        ).map((option) => (
                            <button
                                key={option.id}
                                type="button"
                                role="tab"
                                aria-selected={filter === option.id}
                                onClick={() => setFilter(option.id)}
                                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] dark:focus-visible:ring-[#d6bc80] ${
                                    filter === option.id
                                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                        : 'text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white'
                                }`}
                            >
                                {option.id === 'job_simulation' && (
                                    <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                {option.label}
                            </button>
                        ))}
                    </div>
                )}

                {visibleExperiences.length === 0 ? (
                    <EmptyState
                        icon={<Briefcase className="h-8 w-8" aria-hidden="true" />}
                        title={t('public.workExperience.emptyTitle')}
                        description={t('public.workExperience.emptyDescription')}
                    />
                ) : (
                    <section aria-label={t('public.workExperience.timelineLabel')}>
                        <ol className="relative space-y-6 before:absolute before:bottom-5 before:left-[7px] before:top-5 before:w-px before:bg-[#d6c9b2] dark:before:bg-[#3F4451] sm:space-y-8">
                            {visibleExperiences.map((experience) => {
                                const responsibilities = detailLines(experience.responsibilities);
                                const outcomes = detailLines(experience.outcomes);
                                const matchedCertificate = findJobSimulationCertificate(experience);

                                return (
                                    <li key={experience.id} className="relative pl-8 sm:pl-12">
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 top-6 h-4 w-4 rounded-full border-[3px] border-[#8a6a2f] bg-[#f3ecdd] dark:border-[#d6bc80] dark:bg-[#0c1410]"
                                        />
                                        <article className="studio-surface space-y-5 rounded-2xl border border-[#d6c9b2] p-5 dark:border-[#27332b] sm:p-7">
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0 space-y-1">
                                                    <h2 className="text-lg font-bold leading-snug text-[#171712] dark:text-white sm:text-xl">
                                                        {experience.position}
                                                    </h2>
                                                    <p className="text-sm font-semibold accent-text">
                                                        {experience.company_name}
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {experience.experience_type === 'job_simulation' && (
                                                        <Badge variant="info" size="sm">
                                                            {t('public.workExperience.jobSimulationBadge')}
                                                        </Badge>
                                                    )}
                                                    {experience.is_current && (
                                                        <Badge variant="success" size="sm">
                                                            {t('public.workExperience.current')}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarDays className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                                    <span className="sr-only">{t('public.workExperience.period')}: </span>
                                                    <time dateTime={String(experience.start_date).slice(0, 10)}>
                                                        {formatMonthYear(experience.start_date)}
                                                    </time>
                                                    {experience.is_current ? (
                                                        <>
                                                            <span aria-hidden="true">{t('public.shared.dateRangeSeparator')}</span>
                                                            {t('public.shared.present')}
                                                        </>
                                                    ) : experience.end_date ? (
                                                        <>
                                                            <span aria-hidden="true">{t('public.shared.dateRangeSeparator')}</span>
                                                            <time dateTime={String(experience.end_date).slice(0, 10)}>
                                                                {formatMonthYear(experience.end_date)}
                                                            </time>
                                                        </>
                                                    ) : null}
                                                </span>
                                                {experience.location && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <MapPin className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                                        <span className="sr-only">{t('public.workExperience.location')}: </span>
                                                        {experience.location}
                                                    </span>
                                                )}
                                            </div>

                                            {experience.description && (
                                                <p className="text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe]">
                                                    {experience.description}
                                                </p>
                                            )}

                                            {responsibilities.length > 0 && (
                                                <div className="space-y-2">
                                                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('public.workExperience.responsibilities')}
                                                    </h3>
                                                    <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe]">
                                                        {responsibilities.map((responsibility, index) => (
                                                            <li key={`${experience.id}-responsibility-${index}`}>
                                                                {responsibility.replace(/^[-•]\s*/, '')}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {outcomes.length > 0 && (
                                                <div className="space-y-2">
                                                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('public.workExperience.outcomes')}
                                                    </h3>
                                                    <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe]">
                                                        {outcomes.map((outcome, index) => (
                                                            <li key={`${experience.id}-outcome-${index}`}>
                                                                {outcome.replace(/^[-•]\s*/, '')}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {matchedCertificate && (
                                                <div className="flex flex-col gap-3 rounded-xl border border-[#d6c9b2] bg-[#F7F6F1] p-3 dark:border-[#27332b] dark:bg-[#111a15] sm:flex-row sm:items-center sm:justify-between">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <img
                                                            src={portfolioThumbnailUrl(matchedCertificate)}
                                                            alt={matchedCertificate.title[locale]}
                                                            draggable={false}
                                                            className="h-14 w-20 shrink-0 rounded-md border border-[#d6c9b2] bg-white object-cover dark:border-[#27332b]"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="truncate text-xs font-bold text-[#171712] dark:text-white">
                                                                {matchedCertificate.title[locale]}
                                                            </p>
                                                            {matchedCertificate.issuer && (
                                                                <p className="truncate text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                                    {matchedCertificate.issuer}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Link
                                                        href="/certificates#portfolio-job-simulation-heading"
                                                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#8a6a2f] px-3.5 text-xs font-semibold text-white dark:text-[#14100a] transition-colors hover:bg-[#6f5322] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] focus-visible:ring-offset-2 dark:bg-[#a8853f] dark:hover:bg-[#c0a05e] dark:focus-visible:ring-[#d6bc80]"
                                                    >
                                                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                                                        {t('public.workExperience.viewCertificate')}
                                                    </Link>
                                                </div>
                                            )}
                                        </article>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
