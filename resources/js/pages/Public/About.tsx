import React, { useState, useMemo } from 'react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { UserProfile, Education, Experience, SkillCategory, Achievement } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal, Card3D } from '@/components/motion';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { gridColumnsClass } from '@/lib/customizations';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import {
    Download, Briefcase, GraduationCap, Award, MapPin,
    Mail, ChevronRight, Terminal, Laptop, MessageCircle, ExternalLink,
} from 'lucide-react';
import { buildWhatsAppUrl, formatMonthYear } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface AboutProps {
    profile?: UserProfile;
    educations?: Education[];
    experiences?: Experience[];
    jobSimulations?: Experience[];
    skillCategories?: SkillCategory[];
    achievements?: Achievement[];
    seo?: SeoMetadata;
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

export default function About({
    profile,
    educations = [],
    experiences = [],
    jobSimulations = [],
    skillCategories = [],
    achievements = [],
    seo,
}: AboutProps) {
    const { t, locale } = useI18n();
    const { sections, theme, isEditMode, text } = usePageCustomization('about');
    const { isMobile } = useDeviceCapability();
    const [activeTab, setActiveTab] = useState<'experience' | 'job_simulation' | 'education'>('experience');

    const fullName = profile?.user?.name?.replace(/ \(.*\)/, '') || 'Muhammad Ayondi Ramadhan';
    const avatarSrc = resolveStorageUrl(profile?.avatar_path) || '/images/ayondev.jpeg';
    const resumeHref = resolveStorageUrl(profile?.resume_path);
    const use3DCards = isMobile ? theme.enable_3d && theme.enable_3d_mobile : theme.enable_3d;

    const orderedSections = useMemo(() => {
        if (sections.length > 0) return sections;
        return [
            { id: 'profile_header', label: 'Header Profil & Ringkasan', layout: 'horizontal-split', columns: 2, visible: true },
            { id: 'skills', label: 'Keahlian & Teknologi', layout: 'grid-cards', columns: 3, visible: true },
            { id: 'career', label: 'Perjalanan Karier & Edukasi', layout: 'tabbed-timeline', columns: 1, visible: true },
            { id: 'achievements', label: 'Prestasi & Kontribusi', layout: 'grid-cards', columns: 2, visible: true },
        ];
    }, [sections]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        profile_header: [
            { value: 'horizontal-split', label: locale === 'en' ? 'Horizontal Split' : 'Header Profil Horizontal' },
            { value: 'centered-card', label: locale === 'en' ? 'Centered Card' : 'Kartu Profil Terpusat' },
        ],
        skills: [
            { value: 'grid-cards', label: locale === 'en' ? 'Skill Cards' : 'Grid Kartu Kemahiran' },
            { value: 'compact-bars', label: locale === 'en' ? 'Compact List' : 'Daftar Ringkas' },
        ],
        career: [
            { value: 'tabbed-timeline', label: locale === 'en' ? 'Tabbed Timeline' : 'Tab Pengalaman & Edukasi' },
            { value: 'split-columns', label: locale === 'en' ? 'Split Columns' : 'Dua Kolom Paralel' },
        ],
        achievements: [
            { value: 'grid-cards', label: locale === 'en' ? 'Grid Cards' : 'Grid Kartu Prestasi' },
            { value: 'list-rows', label: locale === 'en' ? 'List Rows' : 'Daftar Baris Prestasi' },
        ],
    };

    const columnChoices: Record<string, number[]> = {
        profile_header: [2, 1],
        skills: [3, 2, 1],
        career: [1, 2],
        achievements: [2, 3, 1],
    };

    const renderSection = (sectionId: string, layout: string, columns: number) => {
        switch (sectionId) {
            case 'profile_header': {
                const isCentered = layout === 'centered-card';
                return (
                    <ScrollReveal>
                        <div className="studio-surface rounded-[var(--radius-xl,16px)] p-6 sm:p-10">
                            <div
                                className={`flex flex-col ${
                                    isCentered ? 'items-center text-center' : 'md:flex-row items-center md:items-start'
                                } gap-8`}
                            >
                                <div className="h-32 w-32 rounded-2xl overflow-hidden border-2 border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf] dark:bg-[#18211b] shrink-0">
                                    {avatarSrc ? (
                                        <img
                                            src={avatarSrc}
                                            alt={t('public.about.avatarAlt', { name: fullName })}
                                            width={128}
                                            height={128}
                                            className="w-full h-full object-cover object-top"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Terminal className="h-12 w-12 accent-text" aria-hidden="true" />
                                        </div>
                                    )}
                                </div>

                                <div className={`space-y-4 flex-1 ${isCentered ? 'text-center' : 'text-center md:text-left'}`}>
                                    <div className="space-y-1.5">
                                        <div className={`flex flex-wrap items-center ${isCentered ? 'justify-center' : 'justify-center md:justify-start'} gap-2.5`}>
                                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171712] dark:text-white tracking-tight">
                                                {fullName}
                                            </h1>
                                            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-[#eae1cf] text-[#171712] border border-[#d6c9b2] dark:bg-[#18211b] dark:text-[#f3ecdd] dark:border-[#27332b]">
                                                <EditableText pageKey="about" field="brand_badge" value={text('brand_badge', 'AYONDEV')} />
                                            </span>
                                            {profile?.is_available_for_hire && (
                                                <Badge variant="success" size="sm">
                                                    <EditableText
                                                        pageKey="about"
                                                        field="available_badge"
                                                        value={text('available_badge', t('public.about.availableBadge'))}
                                                    />
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-base accent-text font-semibold">
                                            {profile?.headline || 'Full Stack Developer & UI/UX Enthusiast'}
                                        </p>
                                    </div>

                                    <p className="text-sm sm:text-base text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed max-w-3xl mx-auto md:mx-0">
                                        {profile?.bio_full || t('public.about.bioFallback')}
                                    </p>

                                    <div className={`flex flex-wrap items-center ${isCentered ? 'justify-center' : 'justify-center md:justify-start'} gap-4 text-xs font-mono text-[#5c574b] dark:text-[#a79e8b] pt-1`}>
                                        <span className="flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                            <span>{profile?.location || 'Indonesia'}</span>
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Mail className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                            <span>{profile?.contact_email || 'contact@ayondev.com'}</span>
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Briefcase className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                                            <span>{t('public.about.yearsExperience', { years: profile?.years_of_experience ?? 5 })}</span>
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-2">
                                        {resumeHref && (
                                            <a href={resumeHref} target="_blank" rel="noreferrer" download>
                                                <Button size="sm" variant="secondary" leftIcon={<Download className="h-4 w-4" />}>
                                                    <EditableText
                                                        pageKey="about"
                                                        field="cv_button_label"
                                                        value={text('cv_button_label', t('public.about.downloadResume'))}
                                                    />
                                                </Button>
                                            </a>
                                        )}

                                        <a
                                            href={buildWhatsAppUrl(profile?.phone)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={t('public.about.whatsappAria')}
                                            className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#8a6a2f]/60 bg-[#1E3327] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F3ECDD] transition-colors hover:bg-[#294436] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] focus-visible:ring-offset-2"
                                        >
                                            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>{t('public.about.whatsappCta')}</span>
                                            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </ScrollReveal>
                );
            }

            case 'skills': {
                const isCompactList = layout === 'compact-bars';
                return (
                    <ScrollReveal>
                        <section aria-labelledby="skills-heading" className="space-y-6">
                            <div>
                                <h2 id="skills-heading" className="text-xl sm:text-2xl font-bold text-[#171712] dark:text-white">
                                    <EditableText pageKey="about" field="skills_title" value={text('skills_title', t('public.about.skills.heading'))} />
                                </h2>
                                <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] mt-1">
                                    <EditableText pageKey="about" field="skills_subtitle" value={text('skills_subtitle', t('public.about.skills.description'))} multiline />
                                </p>
                            </div>

                            {skillCategories.length > 0 ? (
                                <div className={`grid ${gridColumnsClass(columns)} gap-6`}>
                                    {skillCategories.map((cat) => {
                                        const cardBody = (
                                            <Card key={cat.id} className={isCompactList ? 'space-y-2.5 p-4' : 'space-y-4 h-full'}>
                                                <h3 className="text-xs font-bold accent-text uppercase tracking-wider font-mono">
                                                    {cat.name}
                                                </h3>
                                                <div className={isCompactList ? 'space-y-2' : 'flex flex-wrap gap-2'}>
                                                    {cat.skills?.map((skill) => (
                                                        <span
                                                            key={skill.id}
                                                            className={isCompactList
                                                                ? 'block rounded-md border border-[#d6c9b2] px-3 py-2 text-xs font-medium text-[#171712] dark:border-[#27332b] dark:text-[#e8dfce]'
                                                                : 'rounded-md border border-[#d6c9b2] bg-[#eae1cf] px-3 py-2 text-xs font-medium text-[#171712] dark:border-[#27332b] dark:bg-[#18211b] dark:text-[#e8dfce]'}
                                                        >
                                                            {skill.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </Card>
                                        );

                                        return use3DCards && !isCompactList ? (
                                            <Card3D key={cat.id} maxTilt={6}>{cardBody}</Card3D>
                                        ) : (
                                            <React.Fragment key={cat.id}>{cardBody}</React.Fragment>
                                        );
                                    })}
                                </div>
                            ) : (
                                <EmptyState
                                    title={t('public.about.skills.emptyTitle')}
                                    description={t('public.about.skills.emptyDescription')}
                                />
                            )}
                        </section>
                    </ScrollReveal>
                );
            }

            case 'career': {
                const isSplitColumns = layout === 'split-columns';
                const renderExperienceList = (items: Experience[], emptyTitle: string, emptyDescription: string) =>
                    items.length > 0 ? (
                        items.map((exp) => (
                            <Card key={exp.id} className="space-y-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-base font-bold text-[#171712] dark:text-white">{exp.position}</h3>
                                    <span className="text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true">/</span>
                                    <span className="text-sm font-semibold accent-text">{exp.company_name}</span>
                                    {exp.is_current && <Badge variant="success" size="sm">{t('public.about.career.currentBadge')}</Badge>}
                                </div>
                                <p className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                    {formatMonthYear(exp.start_date)} {t('public.shared.dateRangeSeparator')}{' '}
                                    {exp.is_current ? t('public.shared.present') : formatMonthYear(exp.end_date)}
                                    {exp.location && ` (${exp.location})`}
                                </p>
                                {exp.description && (
                                    <p className="text-sm text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed pt-1 max-w-4xl">
                                        {exp.description}
                                    </p>
                                )}
                                {exp.responsibilities && (
                                    <ul className="list-inside list-disc space-y-1 text-sm text-[#5c574b] dark:text-[#d8cfbe] pt-1 max-w-4xl">
                                        {exp.responsibilities
                                            .split(/\r?\n/)
                                            .map((line) => line.trim())
                                            .filter(Boolean)
                                            .map((line, index) => (
                                                <li key={`${exp.id}-resp-${index}`}>{line.replace(/^[-•*]\s*/, '')}</li>
                                            ))}
                                    </ul>
                                )}
                            </Card>
                        ))
                    ) : (
                        <EmptyState title={emptyTitle} description={emptyDescription} />
                    );

                const expCards = renderExperienceList(
                    experiences,
                    t('public.about.career.experienceEmptyTitle'),
                    t('public.about.career.experienceEmptyDescription'),
                );
                const jobSimulationCards = renderExperienceList(
                    jobSimulations,
                    t('public.about.career.jobSimulationEmptyTitle'),
                    t('public.about.career.jobSimulationEmptyDescription'),
                );

                const eduCards = educations.length > 0 ? (
                    educations.map((edu) => (
                        <Card key={edu.id} className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-[#171712] dark:text-white">{edu.institution}</h3>
                                <span className="text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true">/</span>
                                <span className="text-sm font-semibold accent-text">{edu.degree} ({edu.field_of_study})</span>
                            </div>
                            <p className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                {formatMonthYear(edu.start_date)} {t('public.shared.dateRangeSeparator')}{' '}
                                {edu.is_current ? t('public.shared.present') : formatMonthYear(edu.end_date)}
                                {edu.grade && ` | ${t('public.about.career.gpa', { grade: edu.grade })}`}
                            </p>
                            {edu.description && (
                                <p className="text-sm text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed pt-1 max-w-4xl">
                                    {edu.description}
                                </p>
                            )}
                        </Card>
                    ))
                ) : (
                    <EmptyState
                        title={t('public.about.career.educationEmptyTitle')}
                        description={t('public.about.career.educationEmptyDescription')}
                    />
                );

                return (
                    <ScrollReveal>
                        <section aria-labelledby="career-heading" className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h2 id="career-heading" className="text-xl sm:text-2xl font-bold text-[#171712] dark:text-white">
                                        <EditableText pageKey="about" field="career_title" value={text('career_title', t('public.about.career.heading'))} />
                                    </h2>
                                    <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] mt-1">
                                        <EditableText pageKey="about" field="career_subtitle" value={text('career_subtitle', t('public.about.career.description'))} multiline />
                                    </p>
                                </div>

                                {!isSplitColumns && (
                                    <div
                                        role="tablist"
                                        aria-label={t('public.about.career.tabsAria')}
                                        className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#eae1cf] dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] self-start sm:self-auto"
                                    >
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={activeTab === 'experience'}
                                            onClick={() => setActiveTab('experience')}
                                            className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                                activeTab === 'experience'
                                                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                                    : 'text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white'
                                            }`}
                                        >
                                            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                                            <EditableText pageKey="about" field="experience_tab_label" value={text('experience_tab_label', t('public.about.career.tabExperience'))} />
                                        </button>
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={activeTab === 'job_simulation'}
                                            onClick={() => setActiveTab('job_simulation')}
                                            className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                                activeTab === 'job_simulation'
                                                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                                    : 'text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white'
                                            }`}
                                        >
                                            <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>{t('public.about.career.tabJobSimulation')}</span>
                                        </button>
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={activeTab === 'education'}
                                            onClick={() => setActiveTab('education')}
                                            className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                                activeTab === 'education'
                                                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                                    : 'text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white'
                                            }`}
                                        >
                                            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                                            <EditableText pageKey="about" field="education_tab_label" value={text('education_tab_label', t('public.about.career.tabEducation'))} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {isSplitColumns ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="space-y-6">
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-mono font-bold accent-text flex items-center gap-2">
                                                <Briefcase className="h-4 w-4" aria-hidden="true" />
                                                <span>{text('experience_tab_label', t('public.about.career.tabExperience'))}</span>
                                            </h3>
                                            <div className="space-y-4">{expCards}</div>
                                        </div>
                                        {jobSimulations.length > 0 && (
                                            <div className="space-y-4">
                                                <h3 className="text-sm font-mono font-bold accent-text flex items-center gap-2">
                                                    <Laptop className="h-4 w-4" aria-hidden="true" />
                                                    <span>{t('public.about.career.tabJobSimulation')}</span>
                                                </h3>
                                                <div className="space-y-4">{jobSimulationCards}</div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-4">
                                        <h3 className="text-sm font-mono font-bold accent-text flex items-center gap-2">
                                            <GraduationCap className="h-4 w-4" aria-hidden="true" />
                                            <span>{text('education_tab_label', t('public.about.career.tabEducation'))}</span>
                                        </h3>
                                        <div className="space-y-4">{eduCards}</div>
                                    </div>
                                </div>
                            ) : (
                                <div role="tabpanel" className="space-y-4">
                                    {activeTab === 'experience'
                                        ? expCards
                                        : activeTab === 'job_simulation'
                                            ? jobSimulationCards
                                            : eduCards}
                                </div>
                            )}
                        </section>
                    </ScrollReveal>
                );
            }

            case 'achievements': {
                if (achievements.length === 0 && !isEditMode) return null;
                const isListRows = layout === 'list-rows';
                return (
                    <ScrollReveal>
                        <section aria-labelledby="achievements-heading" className="space-y-6 pt-6 border-t border-[#d6c9b2] dark:border-[#27332b]">
                            <div>
                                <div className="flex items-center gap-2 accent-text text-xs font-mono font-semibold mb-1">
                                    <Award className="h-4 w-4" aria-hidden="true" />
                                    <EditableText pageKey="about" field="achievements_kicker" value={text('achievements_kicker', t('public.about.achievements.eyebrow'))} />
                                </div>
                                <h2 id="achievements-heading" className="text-xl sm:text-2xl font-bold text-[#171712] dark:text-white">
                                    <EditableText pageKey="about" field="achievements_title" value={text('achievements_title', t('public.about.achievements.heading'))} />
                                </h2>
                                <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] mt-1">
                                    <EditableText pageKey="about" field="achievements_subtitle" value={text('achievements_subtitle', t('public.about.achievements.description'))} multiline />
                                </p>
                            </div>

                            {achievements.length > 0 && (
                                <div className={isListRows ? 'space-y-3' : `grid ${gridColumnsClass(columns)} gap-4`}>
                                    {[...achievements]
                                        .sort((left, right) => left.title.localeCompare(right.title, locale))
                                        .map((ach) => (
                                        <Card key={ach.id} className="space-y-3">
                                            <div className="space-y-1">
                                                <h3 className="text-sm font-bold text-[#171712] dark:text-white">{ach.title}</h3>
                                                <p className="text-xs accent-text font-semibold">{ach.issuer}</p>
                                            </div>
                                            {ach.description && (
                                                <p className="text-xs sm:text-sm text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed">
                                                    {ach.description}
                                                </p>
                                            )}
                                            {ach.certificate_url && (
                                                <div className="pt-1">
                                                    <a
                                                        href={ach.certificate_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="min-h-[44px] inline-flex items-center gap-1.5 text-xs accent-text font-semibold hover:underline"
                                                    >
                                                        <span>{t('public.about.achievements.viewEvidence')}</span>
                                                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                                    </a>
                                                </div>
                                            )}
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </section>
                    </ScrollReveal>
                );
            }

            default:
                return null;
        }
    };

    return (
        <PublicLayout>
            <SeoHead seo={seo} title={t('public.about.metaTitle')} />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14 sm:space-y-16">
                {orderedSections.map((section, idx) => {
                    if (!section.visible && !isEditMode) return null;
                    const body = renderSection(section.id, section.layout, section.columns);
                    if (!body && !isEditMode) return null;

                    return (
                        <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                            <SectionCustomizerBar
                                pageKey="about"
                                section={section}
                                index={idx}
                                total={orderedSections.length}
                                layoutOptions={schemaLayouts[section.id]}
                                columnOptions={columnChoices[section.id]}
                            />
                            {body}
                        </div>
                    );
                })}
            </div>
        </PublicLayout>
    );
}
