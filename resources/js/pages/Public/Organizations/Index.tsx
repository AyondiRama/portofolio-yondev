import React from 'react';
import { Building2, CalendarDays, MapPin } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Experience } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatMonthYear } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface OrganizationsProps {
    organizations?: Experience[];
    seo?: SeoMetadata;
}

function detailLines(value: string | null): string[] {
    return value
        ? value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
        : [];
}

export default function OrganizationsIndex({ organizations = [], seo }: OrganizationsProps) {
    const { t } = useI18n();

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.organizations.metaTitle')} />

            <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
                <header className="mb-10 max-w-3xl space-y-4 sm:mb-14">
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] accent-text">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                        {t('public.organizations.eyebrow')}
                    </p>
                    <h1 className="text-3xl font-extrabold tracking-tight text-[#171712] dark:text-white sm:text-5xl">
                        {t('public.organizations.title')}
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#5c574b] dark:text-[#d8cfbe] sm:text-base">
                        {t('public.organizations.intro')}
                    </p>
                </header>

                {organizations.length === 0 ? (
                    <EmptyState
                        icon={<Building2 className="h-8 w-8" aria-hidden="true" />}
                        title={t('public.organizations.emptyTitle')}
                        description={t('public.organizations.emptyDescription')}
                    />
                ) : (
                    <section aria-label={t('public.organizations.timelineLabel')}>
                        <ol className="relative space-y-6 before:absolute before:bottom-5 before:left-[7px] before:top-5 before:w-px before:bg-[#d6c9b2] dark:before:bg-[#3F4451] sm:space-y-8">
                            {organizations.map((experience) => {
                                const responsibilities = detailLines(experience.responsibilities);
                                const outcomes = detailLines(experience.outcomes);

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
                                                {experience.is_current && (
                                                    <Badge variant="success" size="sm">
                                                        {t('public.organizations.current')}
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarDays className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                                    <span className="sr-only">{t('public.organizations.period')}: </span>
                                                    <time dateTime={String(experience.start_date).slice(0, 10)}>
                                                        {formatMonthYear(experience.start_date)}
                                                    </time>
                                                    <span aria-hidden="true">{t('public.shared.dateRangeSeparator')}</span>
                                                    {experience.is_current ? (
                                                        t('public.shared.present')
                                                    ) : experience.end_date ? (
                                                        <time dateTime={String(experience.end_date).slice(0, 10)}>
                                                            {formatMonthYear(experience.end_date)}
                                                        </time>
                                                    ) : (
                                                        formatMonthYear(experience.end_date)
                                                    )}
                                                </span>
                                                {experience.location && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <MapPin className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                                        <span className="sr-only">{t('public.organizations.location')}: </span>
                                                        {experience.location}
                                                    </span>
                                                )}
                                            </div>

                                            {experience.description && (
                                                <div className="space-y-1.5">
                                                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('public.organizations.summary')}
                                                    </h3>
                                                    <p className="text-sm leading-relaxed text-[#171712] dark:text-[#e8dfce]">
                                                        {experience.description}
                                                    </p>
                                                </div>
                                            )}

                                            {responsibilities.length > 0 && (
                                                <div className="space-y-2">
                                                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('public.organizations.responsibilities')}
                                                    </h3>
                                                    <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-[#171712] dark:text-[#e8dfce]">
                                                        {responsibilities.map((responsibility) => (
                                                            <li key={responsibility}>{responsibility}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {outcomes.length > 0 && (
                                                <div className="space-y-2 border-t border-[#d6c9b2] pt-4 dark:border-[#27332b]">
                                                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('public.organizations.outcomes')}
                                                    </h3>
                                                    <ul className="list-inside list-disc space-y-1.5 text-sm leading-relaxed text-[#171712] dark:text-[#e8dfce]">
                                                        {outcomes.map((outcome) => (
                                                            <li key={outcome}>{outcome}</li>
                                                        ))}
                                                    </ul>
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
