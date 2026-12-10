import React, { lazy, Suspense, useMemo } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomeSectionKey, PageProps, Project, Article, UserProfile } from '@/types';
import { IdentityProfileData } from '@/types/identity';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DigitalIdentityCard, InteractivePortrait } from '@/components/identity';
import { MagneticButton, Card3D, ScrollReveal } from '@/components/motion';
import { EditableText } from '@/components/customizer/EditableText';
import { SectionCustomizerBar } from '@/components/customizer/SectionCustomizerBar';
import { usePageCustomization } from '@/components/customizer/CustomizationProvider';
import { useAppearance } from '@/hooks/useAppearance';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';
import { listOr, textOr, visibleSectionOrder } from '@/lib/appearance';
import { gridColumnsClass } from '@/lib/customizations';
import { useDefaultContent } from '@/lib/appearance-i18n';
import { certificateOriginals } from '@/lib/portfolio-originals';
import {
    ArrowRight, ShieldCheck, ExternalLink, Calendar,
    FolderGit2, FileText, Mail, Download, UserCheck, MessageCircle,
} from 'lucide-react';
import { buildWhatsAppUrl, formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

const BackgroundParticles = lazy(() =>
    import('@/components/3d/BackgroundParticles').then((m) => ({
        default: m.BackgroundParticles,
    })),
);
const TechSphere = lazy(() =>
    import('@/components/3d/TechSphere').then((m) => ({
        default: m.TechSphere,
    })),
);
const AnimatedGrid = lazy(() =>
    import('@/components/3d/AnimatedGrid').then((m) => ({
        default: m.AnimatedGrid,
    })),
);
const FloatingCubes = lazy(() =>
    import('@/components/3d/FloatingCubes').then((m) => ({
        default: m.FloatingCubes,
    })),
);
const CredentialLattice = lazy(() =>
    import('@/components/3d/CredentialLattice').then((m) => ({
        default: m.CredentialLattice,
    })),
);

interface HomeProps {
    profile?: UserProfile;
    featuredProjects?: Project[];
    latestArticles?: Article[];
    seo?: SeoMetadata;
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

interface HomeProjectThumbnailProps {
    project: Project;
    locale: string;
    className?: string;
}

const projectThumbnailThemes: Record<string, { base: string; accent: string; glow: string }> = {
    'aplikasi-web': { base: '#1A241D', accent: '#C0A05E', glow: '#3B4A3A' },
    'game-development': { base: '#241E16', accent: '#D6BC80', glow: '#4D3D24' },
    'ui-ux-design': { base: '#2A2020', accent: '#C99A7A', glow: '#4A3230' },
};

function projectDocumentType(title: string, locale: string): string {
    const normalizedTitle = title.toLocaleLowerCase();

    if (normalizedTitle.includes('srs')) return 'SRS';
    if (normalizedTitle.includes('skpl')) return 'SKPL';
    if (normalizedTitle.includes('test case')) return 'TEST CASE';
    if (normalizedTitle.includes('uml')) return 'UML';

    return locale === 'en' ? 'DOCUMENT' : 'DOKUMEN';
}

function HomeProjectThumbnail({ project, locale, className = '' }: HomeProjectThumbnailProps) {
    const imageUrl = resolveStorageUrl(project.cover_image_path);
    const isDocument = project.category?.slug === 'dokumen-proyek';
    const documentType = projectDocumentType(project.title, locale);
    const theme = projectThumbnailThemes[project.category?.slug ?? ''] ?? {
        base: '#1A241D',
        accent: '#C0A05E',
        glow: '#3B4A3A',
    };

    if (imageUrl) {
        return (
            <div className={`relative aspect-video w-full overflow-hidden bg-[#eae1cf] dark:bg-[#18211b] ${className}`}>
                <img
                    src={imageUrl}
                    alt={`${project.title} thumbnail`}
                    width={640}
                    height={360}
                    loading="lazy"
                    className="h-full w-full object-cover"
                />
            </div>
        );
    }

    if (isDocument) {
        return (
            <div
                role="img"
                aria-label={`${project.title} ${locale === 'en' ? 'document thumbnail' : 'thumbnail dokumen'}`}
                className={`relative isolate flex aspect-video w-full items-center justify-center overflow-hidden bg-[#ece4d4] p-4 dark:bg-[#232b24] sm:p-5 ${className}`}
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
                            {project.title}
                        </p>
                        <div className="space-y-1.5" aria-hidden="true">
                            <span className="block h-1 w-full rounded-full bg-[#d6c9b2]" />
                            <span className="block h-1 w-[82%] rounded-full bg-[#d6c9b2]" />
                            <span className="block h-1 w-[64%] rounded-full bg-[#d6c9b2]" />
                        </div>
                    </div>
                    <div className="border-t border-[#d6c9b2] pt-2 text-[8px] text-[#7a7467] sm:text-[9px]">
                        {project.category?.name}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            role="img"
            aria-label={`${project.title} ${locale === 'en' ? 'project thumbnail' : 'thumbnail proyek'}`}
            className={`relative isolate aspect-video w-full overflow-hidden p-4 sm:p-5 ${className}`}
            style={{
                background: `radial-gradient(circle at 78% 18%, ${theme.glow} 0, transparent 40%), linear-gradient(135deg, ${theme.base}, #0C1410)`,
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
            <div className="relative flex h-full flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex min-w-0 items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/70 sm:text-[10px]">
                        <FolderGit2 className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accent }} aria-hidden="true" />
                        <span className="truncate">{project.category?.name || (locale === 'en' ? 'PROJECT' : 'PROYEK')}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[9px] tracking-[0.18em] text-white/65">AYONDEV</span>
                </div>

                <div className="flex min-w-0 items-end justify-between gap-3">
                    <div className="max-w-[76%] space-y-2">
                        <p className="line-clamp-2 text-lg font-bold leading-tight text-white sm:text-xl">
                            {project.title}
                        </p>
                        {project.technologies && project.technologies.length > 0 && (
                            <p className="line-clamp-1 text-[10px] text-white/65 sm:text-xs">
                                {project.technologies.slice(0, 3).map((technology) => technology.name).join(' · ')}
                            </p>
                        )}
                    </div>

                    <div aria-hidden="true" className="relative mb-1 mr-1 h-14 w-14 shrink-0 sm:h-[4.5rem] sm:w-[4.5rem]">
                        <div className="absolute inset-0 rotate-12 rounded-2xl border" style={{ borderColor: `${theme.accent}80` }} />
                        <div className="absolute inset-2 -rotate-6 rounded-xl border bg-white/[0.04]" style={{ borderColor: `${theme.accent}55` }} />
                        <span className="absolute bottom-2 left-2 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                    </div>
                </div>
            </div>
        </div>
    );
}

const DISCIPLINE_KEYS = [
    'modularMonolith',
    'database',
    'fullstack',
    'web3d',
    'security',
    'delivery',
] as const;

export default function Home({
    profile,
    featuredProjects = [],
    latestArticles = [],
    seo,
}: HomeProps) {
    const { customizations } = usePage<PageProps>().props;
    const appearance = useAppearance();
    const homeCustom = usePageCustomization('home');
    const { hasWebGL, isMobile, quality } = useDeviceCapability();
    const { t, locale } = useI18n();
    const defaultContent = useDefaultContent();
    const rawSocials = profile?.social_links || profile?.socialLinks || [];
    const resumeDownloadUrl = resolveStorageUrl(profile?.resume_path);

    const homeIsCustomized = Boolean(customizations?.home?.is_customized || homeCustom.isEditMode);
    const allow3dDevice = isMobile
        ? homeCustom.theme.enable_3d && homeCustom.theme.enable_3d_mobile
        : homeCustom.theme.enable_3d;

    const enableAmbient3d = allow3dDevice && appearance.enable_ambient_3d;
    const enableSection3d =
        allow3dDevice && appearance.enable_section_3d && hasWebGL && quality !== 'low';

    const activeProfile: IdentityProfileData = {
        name: profile?.user?.name?.replace(/ \(.*\)/, '') || t('public.home.profileFallback.name'),
        brand: 'AYONDEV',
        title: profile?.headline || t('public.home.profileFallback.title'),
        headline: profile?.headline || t('public.home.profileFallback.headline'),
        bioShort: profile?.bio_short || profile?.bio_full || t('public.home.profileFallback.bioShort'),
        imageSrc: resolveStorageUrl(profile?.avatar_path) || '/images/ayondev.jpeg',
        location: profile?.location || 'Indonesia',
        contactEmail: profile?.contact_email || 'ayondi.kerja@gmail.com',
        yearsOfExperience: profile?.years_of_experience ?? 5,
        isAvailableForHire: profile?.is_available_for_hire ?? true,
        resumeUrl: resumeDownloadUrl,
        socialLinks: rawSocials
            .filter((s) => s.is_visible)
            .map((s) => ({
                platform: s.platform,
                url: s.url,
                iconName: s.icon_name,
            })),
    };

    const content = appearance.content;
    const hero = content.hero;

    // Resolve hero name & text seamlessly between Customizer/LiveEdit and Settings.appearance
    const appearanceName = textOr(hero.name, activeProfile.name);
    const nameTokens = appearanceName.split(/\s+/).filter(Boolean);
    const accentToken = nameTokens.length > 1 ? nameTokens[nameTokens.length - 1] : null;
    const leadingName = accentToken ? nameTokens.slice(0, -1).join(' ') : appearanceName;

    const heroFirst = homeIsCustomized
        ? homeCustom.text('hero_title', leadingName)
        : leadingName;
    const heroHighlight = homeIsCustomized
        ? homeCustom.text('hero_title_highlight', accentToken ?? '')
        : (accentToken ?? '');

    const displayHeadline = homeIsCustomized
        ? homeCustom.text('hero_kicker', textOr(hero.headline, activeProfile.headline))
        : textOr(hero.headline, activeProfile.headline);
    const displayBio = homeIsCustomized
        ? homeCustom.text('hero_bio', textOr(hero.bio_short, activeProfile.bioShort))
        : textOr(hero.bio_short, activeProfile.bioShort);

    const defaultAvailabilityText = activeProfile.isAvailableForHire
        ? t('public.home.availability.open')
        : t('public.home.availability.focused');
    const availabilityField = activeProfile.isAvailableForHire ? 'hero_status_open' : 'hero_status_busy';
    const availabilityText = homeIsCustomized
        ? homeCustom.text(availabilityField, textOr(hero.availability_text, defaultAvailabilityText))
        : textOr(hero.availability_text, defaultAvailabilityText);

    const disciplines = useMemo(() => {
        if (homeIsCustomized && Array.isArray(homeCustom.content.disciplines)) {
            const raw = homeCustom.content.disciplines as Array<{ code?: string; title?: string; description?: string }>;
            if (raw.length > 0 && locale === 'id') {
                return raw.map((item, idx) => ({
                    code: item.code || String(idx + 1).padStart(2, '0'),
                    title: item.title || '',
                    description: item.description || '',
                }));
            }
        }

        return listOr(
            content.expertise.disciplines,
            defaultContent.expertise.disciplines,
        ).map((item, index) => {
            const disciplineKey = DISCIPLINE_KEYS[index];
            return {
                code: String(index + 1).padStart(2, '0'),
                title: textOr(
                    item.title,
                    disciplineKey ? t(`public.home.expertise.disciplines.${disciplineKey}.title`) : '',
                ),
                description: textOr(
                    item.description,
                    disciplineKey
                        ? t(`public.home.expertise.disciplines.${disciplineKey}.description`)
                        : '',
                ),
            };
        });
    }, [homeIsCustomized, homeCustom.content.disciplines, locale, content.expertise.disciplines, defaultContent.expertise.disciplines, t]);

    const techLabels = useMemo(() => {
        if (homeIsCustomized && Array.isArray(homeCustom.content.tech_labels)) {
            const customList = (homeCustom.content.tech_labels as string[])
                .map((s) => String(s).trim())
                .filter(Boolean);
            if (customList.length > 0) return customList;
        }

        const customTechLabels = listOr(
            content.expertise.tech_labels,
            defaultContent.expertise.tech_labels,
        )
            .map((label) => label.trim())
            .filter((label) => label.length > 0);
        return customTechLabels.length > 0 ? customTechLabels : defaultContent.expertise.tech_labels;
    }, [homeIsCustomized, homeCustom.content.tech_labels, content.expertise.tech_labels, defaultContent.expertise.tech_labels]);

    // Section layouts & ordering
    const orderedSections = useMemo(() => {
        if (homeIsCustomized && homeCustom.sections.length > 0) {
            return homeCustom.sections;
        }
        const appearanceHeroLayout =
            appearance.hero_portrait_position === 'left'
                ? 'split-left-3d'
                : appearance.hero_portrait_position === 'hidden'
                ? 'minimal-editorial'
                : 'split-right-3d';

        const defaultMeta: Record<HomeSectionKey, { label: string; layout: string; columns: number }> = {
            hero: { label: 'Hero Identitas & Potret 3D', layout: appearanceHeroLayout, columns: 2 },
            expertise: { label: 'Pilar Rekayasa & TechSphere 3D', layout: 'sticky-3d-list', columns: 2 },
            projects: { label: 'Studi Kasus Proyek Terpilih', layout: 'editorial-spotlight', columns: 3 },
            credentials: { label: 'Sorotan Kredensial & Verifikasi', layout: 'split-card', columns: 2 },
            articles: { label: 'Catatan Arsitektur & Artikel Terbaru', layout: 'cards-grid', columns: 3 },
        };

        return visibleSectionOrder(appearance).map((key) => ({
            id: key,
            label: defaultMeta[key].label,
            layout: defaultMeta[key].layout,
            columns: defaultMeta[key].columns,
            visible: true,
        }));
    }, [homeIsCustomized, homeCustom.sections, appearance]);

    const schemaLayouts: Record<string, { value: string; label: string }[]> = {
        hero: [
            { value: 'split-right-3d', label: locale === 'en' ? 'Split Right 3D Portrait' : 'Split Kanan Potret 3D' },
            { value: 'split-left-3d', label: locale === 'en' ? 'Split Left 3D Portrait' : 'Split Kiri Potret 3D' },
            { value: 'centered-3d', label: locale === 'en' ? 'Centered 3D Stage' : 'Terpusat dengan Stage 3D' },
            { value: 'minimal-editorial', label: locale === 'en' ? 'Minimal Editorial' : 'Editorial Minimal' },
        ],
        expertise: [
            { value: 'sticky-3d-list', label: locale === 'en' ? 'Sticky TechSphere + List' : 'Sticky TechSphere + Daftar' },
            { value: 'grid-cards-3d', label: locale === 'en' ? 'Top TechSphere + Card Grid' : 'TechSphere Atas + Grid Kartu' },
            { value: 'compact-list', label: locale === 'en' ? 'Compact Pillar List' : 'Daftar Ringkas' },
        ],
        projects: [
            { value: 'editorial-spotlight', label: locale === 'en' ? 'Editorial Spotlight' : 'Sorotan Utama + Grid' },
            { value: 'cards-3d', label: locale === 'en' ? '3D Tilt Cards' : 'Grid Kartu 3D' },
            { value: 'cards-grid', label: locale === 'en' ? 'Clean Cards Grid' : 'Grid Kartu Bersih' },
        ],
        credentials: [
            { value: 'split-card', label: locale === 'en' ? 'Split Card + 3D Lattice' : 'Kartu Split + Kisi 3D' },
            { value: 'centered-showcase', label: locale === 'en' ? 'Centered Showcase' : 'Banner Terpusat' },
        ],
        articles: [
            { value: 'cards-grid', label: locale === 'en' ? 'Cards Grid' : 'Grid Kartu Artikel' },
            { value: 'featured-list', label: locale === 'en' ? 'Editorial List' : 'Daftar Editorial Berbaris' },
        ],
    };

    const columnChoices: Record<string, number[]> = {
        hero: [2, 1],
        expertise: [2, 3, 1],
        projects: [3, 2, 1],
        credentials: [2, 1],
        articles: [3, 2, 1],
    };

    const leadProject = featuredProjects[0];
    const supportingProjects = featuredProjects.slice(1);

    const renderSection = (sectionId: string, layout: string, columns: number): React.ReactNode => {
        switch (sectionId) {
            case 'hero': {
                const showPortrait = layout !== 'minimal-editorial';
                const isCentered = layout === 'centered-3d';
                const isLeftPortrait = layout === 'split-left-3d';

                const textColumnClass = !showPortrait
                    ? 'lg:col-span-12'
                    : isCentered
                    ? 'lg:col-span-12 text-center'
                    : `lg:col-span-7 ${isLeftPortrait ? 'lg:order-2' : ''}`;
                const portraitColumnClass = isCentered
                    ? 'lg:col-span-12 flex justify-center items-center'
                    : `lg:col-span-5 flex justify-center items-center ${isLeftPortrait ? 'lg:order-1' : ''}`;

                return (
                    <section
                        id="hero"
                        className="relative overflow-hidden border-b border-[#d6c9b2] bg-[var(--bg-canvas)] py-14 sm:py-20 lg:py-28 dark:border-[#27332b]"
                    >
                        {enableAmbient3d && (
                            <Suspense fallback={null}>
                                <BackgroundParticles particleCount={38} showGrid={false} />
                            </Suspense>
                        )}

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                                <div className={`${textColumnClass} min-w-0 space-y-6 ${isCentered ? 'text-center' : 'text-center lg:text-left'}`}>
                                    <ScrollReveal direction="left" delay={0.05}>
                                        <div className="hero-status classic-label text-[#5c574b] dark:text-[#a79e8b]">
                                            <span
                                                className={`hero-status__dot ${
                                                    activeProfile.isAvailableForHire
                                                        ? 'bg-[#4F6B52] dark:bg-[#8FA98C]'
                                                        : 'bg-[#D97706] dark:bg-[#FBBF24]'
                                                }`}
                                                aria-hidden="true"
                                            />
                                            <EditableText pageKey="home" field={availabilityField} value={availabilityText} />
                                        </div>
                                    </ScrollReveal>

                                    <ScrollReveal direction="left" delay={0.12}>
                                        <div className="space-y-3">
                                            <p className="classic-label text-[10px] text-[#7a5d29] dark:text-[#d6bc80]">
                                                <EditableText pageKey="home" field="hero_kicker" value={displayHeadline} />
                                            </p>
                                            <h1 className="font-display text-4xl font-medium leading-[0.95] tracking-[-0.02em] text-[#171712] sm:text-6xl lg:text-7xl dark:text-[#f3ecdd]">
                                                <EditableText pageKey="home" field="hero_title" value={heroFirst} />
                                                {heroHighlight ? (
                                                    <>
                                                        {' '}
                                                        <EditableText
                                                            pageKey="home"
                                                            field="hero_title_highlight"
                                                            value={heroHighlight}
                                                            className="italic text-[#7a5d29] dark:text-[#d6bc80]"
                                                        />
                                                    </>
                                                ) : null}
                                            </h1>
                                            <div className={isCentered ? 'hero-meta hero-meta--center' : 'hero-meta'}>
                                                <span className="hero-meta__badge classic-label">
                                                    {textOr(hero.badge, defaultContent.hero.badge)}
                                                </span>
                                                <span className="hero-meta__location">
                                                    {activeProfile.location}
                                                </span>
                                            </div>
                                        </div>
                                    </ScrollReveal>

                                    <ScrollReveal direction="left" delay={0.18}>
                                        <p className={`text-base sm:text-lg text-[#5c574b] dark:text-[#d8cfbe] leading-relaxed max-w-2xl ${isCentered ? 'mx-auto' : 'mx-auto lg:mx-0'}`}>
                                            <EditableText pageKey="home" field="hero_bio" value={displayBio} multiline />
                                        </p>
                                    </ScrollReveal>

                                    <ScrollReveal direction="up" delay={0.24}>
                                        <div className={isCentered ? 'hero-actions hero-actions--center' : 'hero-actions'}>
                                            <MagneticButton strength={0.2}>
                                                <Link href="/projects">
                                                    <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                                                        <EditableText
                                                            pageKey="home"
                                                            field="hero_primary_cta"
                                                            value={homeIsCustomized ? homeCustom.text('hero_primary_cta', t('public.home.hero.ctaPrimary')) : textOr(hero.cta_primary, t('public.home.hero.ctaPrimary'))}
                                                        />
                                                    </Button>
                                                </Link>
                                            </MagneticButton>

                                            <MagneticButton strength={0.2}>
                                                <Link href="/contact">
                                                    <Button variant="secondary" size="lg" leftIcon={<Mail className="h-4 w-4" />}>
                                                        <EditableText
                                                            pageKey="home"
                                                            field="hero_secondary_cta"
                                                            value={homeIsCustomized ? homeCustom.text('hero_secondary_cta', t('public.home.hero.ctaSecondary')) : textOr(hero.cta_secondary, t('public.home.hero.ctaSecondary'))}
                                                        />
                                                    </Button>
                                                </Link>
                                            </MagneticButton>

                                            <Link href="/about">
                                                <Button variant="outline" size="lg">
                                                    <EditableText
                                                        pageKey="home"
                                                        field="hero_profile_cta"
                                                        value={homeIsCustomized ? homeCustom.text('hero_profile_cta', t('public.home.hero.ctaAbout')) : textOr(hero.cta_about, t('public.home.hero.ctaAbout'))}
                                                    />
                                                </Button>
                                            </Link>

                                            {resumeDownloadUrl ? (
                                                <a href={resumeDownloadUrl} target="_blank" rel="noreferrer" download>
                                                    <Button variant="ghost" size="lg" leftIcon={<Download className="h-4 w-4" />}>
                                                        <EditableText
                                                            pageKey="home"
                                                            field="hero_resume_cta"
                                                            value={homeIsCustomized ? homeCustom.text('hero_resume_cta', t('public.home.hero.ctaResume')) : textOr(hero.cta_resume, t('public.home.hero.ctaResume'))}
                                                        />
                                                    </Button>
                                                </a>
                                            ) : null}
                                        </div>
                                    </ScrollReveal>

                                    <ScrollReveal direction="up" delay={0.3}>
                                        <div className={isCentered ? 'hero-links hero-links--center' : 'hero-links'}>
                                            <a
                                                href={
                                                    activeProfile.socialLinks?.find((s) =>
                                                        s.platform.toLowerCase().includes('github'),
                                                    )?.url || 'https://github.com/AyondiRama'
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                className="hero-link"
                                            >
                                                <FolderGit2 className="h-4 w-4 accent-text" aria-hidden="true" />
                                                <span>{textOr(hero.social_github, defaultContent.hero.social_github)}</span>
                                                <ExternalLink className="h-3.5 w-3.5 text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true" />
                                            </a>

                                            <a
                                                href={
                                                    activeProfile.socialLinks?.find((s) =>
                                                        s.platform.toLowerCase().includes('linkedin'),
                                                    )?.url || 'https://www.linkedin.com/in/muhammadayondiramadhan'
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                className="hero-link"
                                            >
                                                <UserCheck className="h-4 w-4 accent-text" aria-hidden="true" />
                                                <span>{textOr(hero.social_linkedin, defaultContent.hero.social_linkedin)}</span>
                                                <ExternalLink className="h-3.5 w-3.5 text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true" />
                                            </a>

                                            <a
                                                href={`mailto:${activeProfile.contactEmail}`}
                                                className="hero-link"
                                            >
                                                <Mail className="h-4 w-4 accent-text" aria-hidden="true" />
                                                <span>{activeProfile.contactEmail}</span>
                                            </a>

                                            <a
                                                href={buildWhatsAppUrl(profile?.phone)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={t('public.home.hero.whatsappAria')}
                                                className="hero-link hero-link--accent"
                                            >
                                                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                <span>{t('public.home.hero.whatsappLabel')}</span>
                                                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
                                            </a>
                                        </div>
                                    </ScrollReveal>
                                </div>

                                {showPortrait && (
                                    <div className={`${portraitColumnClass} min-w-0`}>
                                        <ScrollReveal direction="right" delay={0.18}>
                                            <div className="classic-portrait relative w-full max-w-sm overflow-hidden sm:max-w-md">
                                                <div className="portrait-frame portrait-frame--inner" aria-hidden="true" />
                                                <div className="portrait-frame portrait-frame--outer" aria-hidden="true" />
                                                <InteractivePortrait
                                                    imageSrc="/images/ayondev.jpeg"
                                                    altText={t('public.home.portraitAlt', { name: appearanceName })}
                                                    profileData={activeProfile}
                                                    className="w-full"
                                                />
                                            </div>
                                        </ScrollReveal>
                                    </div>
                                )}
                            </div>

                            <ScrollReveal direction="up" delay={0.22}>
                                <div className="identity-band mt-14 sm:mt-20">
                                    <div className="identity-band__grid">
                                        <div className="identity-band__copy">
                                            <p className="classic-label text-[#C0A05E]">
                                                {t('public.home.identityCard.eyebrow')}
                                            </p>
                                            <h2 className="identity-band__heading">
                                                {t('public.home.identityCard.heading')}
                                            </h2>
                                            <p className="identity-band__body">
                                                {t('public.home.identityCard.description')}
                                            </p>
                                            <Link
                                                href="/about"
                                                className="identity-band__cta classic-label"
                                            >
                                                {t('public.home.identityCard.cta')}
                                            </Link>
                                            <a
                                                href={`mailto:${activeProfile.contactEmail}`}
                                                className="identity-band__mail"
                                            >
                                                {activeProfile.contactEmail}
                                            </a>
                                        </div>

                                        <div className="identity-band__stage">
                                            <DigitalIdentityCard
                                                profile={activeProfile}
                                                className="mx-auto w-full max-w-[25rem]"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </ScrollReveal>
                        </div>
                    </section>
                );
            }

            case 'expertise': {
                const isGridCards = layout === 'grid-cards-3d';
                const isCompactList = layout === 'compact-list';
                const sphereNode = enableSection3d && !isCompactList && (
                    <ScrollReveal direction="up" delay={0.1}>
                        <div className="studio-surface rounded-[var(--radius-xl,16px)] p-4">
                            <Suspense
                                fallback={
                                    <div className="h-[320px] sm:h-[400px] flex items-center justify-center text-[#5c574b] dark:text-[#a79e8b] text-sm font-mono">
                                        {textOr(content.expertise.loading_text, t('public.home.expertise.loadingText'))}
                                    </div>
                                }
                            >
                                <TechSphere labels={techLabels} />
                            </Suspense>
                        </div>
                    </ScrollReveal>
                );

                return (
                    <section
                        id="expertise"
                        className="relative py-14 sm:py-24 border-b border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/50 dark:bg-[#111a15]/50 overflow-hidden"
                    >
                        {enableAmbient3d && (
                            <div className="absolute inset-x-0 bottom-0 pointer-events-none">
                                <Suspense fallback={null}>
                                    <AnimatedGrid />
                                </Suspense>
                            </div>
                        )}

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
                            {isGridCards ? (
                                <>
                                    <div className="max-w-2xl space-y-2">
                                        <p className="text-xs font-mono font-semibold accent-text">
                                            <EditableText
                                                pageKey="home"
                                                field="expertise_kicker"
                                                value={homeIsCustomized ? homeCustom.text('expertise_kicker', t('public.home.expertise.eyebrow')) : textOr(content.expertise.eyebrow, t('public.home.expertise.eyebrow'))}
                                            />
                                        </p>
                                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171712] dark:text-white">
                                            <EditableText
                                                pageKey="home"
                                                field="expertise_title"
                                                value={homeIsCustomized ? homeCustom.text('expertise_title', t('public.home.expertise.heading')) : textOr(content.expertise.heading, t('public.home.expertise.heading'))}
                                            />
                                        </h2>
                                        <p className="text-sm sm:text-base text-[#5c574b] dark:text-[#a79e8b] leading-relaxed">
                                            <EditableText
                                                pageKey="home"
                                                field="expertise_subtitle"
                                                value={homeIsCustomized ? homeCustom.text('expertise_subtitle', t('public.home.expertise.description')) : textOr(content.expertise.description, t('public.home.expertise.description'))}
                                                multiline
                                            />
                                        </p>
                                    </div>
                                    {sphereNode}
                                    <div className={`grid ${gridColumnsClass(columns)} gap-5`}>
                                        {disciplines.map((item) => (
                                            <div key={item.code} className="studio-card p-5 space-y-2">
                                                <span className="font-mono text-xs font-bold accent-text">{item.code}</span>
                                                <h3 className="text-base font-bold text-[#171712] dark:text-white">{item.title}</h3>
                                                <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] leading-relaxed">{item.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                                    <div className={`${isCompactList ? 'lg:col-span-5' : 'lg:col-span-5 lg:sticky lg:top-24'} space-y-6`}>
                                        <ScrollReveal direction="left">
                                            <div className="space-y-2">
                                                <p className="text-xs font-mono font-semibold accent-text">
                                                    <EditableText
                                                        pageKey="home"
                                                        field="expertise_kicker"
                                                        value={homeIsCustomized ? homeCustom.text('expertise_kicker', t('public.home.expertise.eyebrow')) : textOr(content.expertise.eyebrow, t('public.home.expertise.eyebrow'))}
                                                    />
                                                </p>
                                                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171712] dark:text-white">
                                                    <EditableText
                                                        pageKey="home"
                                                        field="expertise_title"
                                                        value={homeIsCustomized ? homeCustom.text('expertise_title', t('public.home.expertise.heading')) : textOr(content.expertise.heading, t('public.home.expertise.heading'))}
                                                    />
                                                </h2>
                                                <p className="text-sm sm:text-base text-[#5c574b] dark:text-[#a79e8b] leading-relaxed">
                                                    <EditableText
                                                        pageKey="home"
                                                        field="expertise_subtitle"
                                                        value={homeIsCustomized ? homeCustom.text('expertise_subtitle', t('public.home.expertise.description')) : textOr(content.expertise.description, t('public.home.expertise.description'))}
                                                        multiline
                                                    />
                                                </p>
                                            </div>
                                        </ScrollReveal>
                                        {sphereNode}
                                    </div>

                                    <div className="lg:col-span-7 divide-y divide-[#d6c9b2] dark:divide-[#27332b] border-y border-[#d6c9b2] dark:border-[#27332b] bg-white/80 dark:bg-[#111a15]/80 rounded-[var(--radius-xl,12px)] px-5 sm:px-8">
                                        {disciplines.map((item, index) => (
                                            <ScrollReveal key={item.code} direction="right" delay={0.04 * index}>
                                                <div className="py-6 flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-6">
                                                    <span className="font-mono text-sm font-bold accent-text shrink-0">
                                                        {item.code}
                                                    </span>
                                                    <div className="space-y-1.5">
                                                        <h3 className="text-base font-bold text-[#171712] dark:text-white">{item.title}</h3>
                                                        <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] leading-relaxed">{item.description}</p>
                                                    </div>
                                                </div>
                                            </ScrollReveal>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                );
            }

            case 'projects': {
                const useTilt = layout !== 'cards-grid' && allow3dDevice;
                const isEditorialSpotlight = layout === 'editorial-spotlight';

                const renderSupportingCard = (project: Project, index: number) => {
                    const body = (
                        <div className="p-5 h-full flex flex-col justify-between space-y-4">
                            <div className="space-y-4">
                                <HomeProjectThumbnail
                                    project={project}
                                    locale={locale}
                                    className="rounded-lg border border-[#d6c9b2] dark:border-[#27332b]"
                                />

                                <div>
                                    <h3 className="text-base font-bold text-[#171712] dark:text-white">{project.title}</h3>
                                    <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] mt-1.5 line-clamp-2">{project.short_description}</p>
                                </div>

                                {project.technologies && project.technologies.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {project.technologies.slice(0, 3).map((tech) => (
                                            <span key={tech.id} className="px-2 py-0.5 rounded text-xs font-mono bg-[#eae1cf] text-[#171712] dark:bg-[#18211b] dark:text-[#d8cfbe]">
                                                {tech.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-between">
                                <Link href={`/projects/${project.slug}`} className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold accent-text hover:underline">
                                    <span>{textOr(content.projects.cta_detail, t('public.home.projects.ctaDetail'))}</span>
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                                {project.demo_url && (
                                    <a
                                        href={project.demo_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={t('public.home.demoAria', { title: project.title })}
                                        className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]"
                                    >
                                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                    </a>
                                )}
                            </div>
                        </div>
                    );

                    return (
                        <ScrollReveal key={project.id} direction="up" delay={0.08 * index}>
                            {useTilt ? (
                                <Card3D maxTilt={8}>{body}</Card3D>
                            ) : (
                                <div className="studio-card h-full">{body}</div>
                            )}
                        </ScrollReveal>
                    );
                };

                return (
                    <section
                        id="projects"
                        className="relative py-14 sm:py-24 border-b border-[#d6c9b2] dark:border-[#27332b] overflow-hidden"
                    >
                        {enableAmbient3d && (
                            <Suspense fallback={null}>
                                <BackgroundParticles particleCount={24} showGrid={true} />
                            </Suspense>
                        )}

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
                            <ScrollReveal direction="up">
                                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                                    <div className="space-y-2 max-w-2xl">
                                        <p className="text-xs font-mono font-semibold accent-text">
                                            <EditableText
                                                pageKey="home"
                                                field="projects_kicker"
                                                value={homeIsCustomized ? homeCustom.text('projects_kicker', t('public.home.projects.eyebrow')) : textOr(content.projects.eyebrow, t('public.home.projects.eyebrow'))}
                                            />
                                        </p>
                                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171712] dark:text-white">
                                            <EditableText
                                                pageKey="home"
                                                field="projects_title"
                                                value={homeIsCustomized ? homeCustom.text('projects_title', t('public.home.projects.heading')) : textOr(content.projects.heading, t('public.home.projects.heading'))}
                                            />
                                        </h2>
                                    </div>
                                    <Link href="/projects" className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline shrink-0">
                                        <EditableText
                                            pageKey="home"
                                            field="projects_link_label"
                                            value={homeIsCustomized ? homeCustom.text('projects_link_label', t('public.home.projects.viewAll')) : textOr(content.projects.view_all, t('public.home.projects.viewAll'))}
                                        />
                                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                    </Link>
                                </div>
                            </ScrollReveal>

                            {featuredProjects.length > 0 ? (
                                isEditorialSpotlight && leadProject ? (
                                    <div className="space-y-6">
                                        <ScrollReveal direction="up">
                                            <Card3D maxTilt={useTilt ? 6 : 0}>
                                                <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                                                    <HomeProjectThumbnail
                                                        project={leadProject}
                                                        locale={locale}
                                                        className="lg:col-span-5 lg:aspect-[4/3] rounded-lg border border-[#d6c9b2] dark:border-[#27332b]"
                                                    />

                                                    <div className="lg:col-span-7 space-y-4">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {leadProject.category && <Badge variant="info" size="sm">{leadProject.category.name}</Badge>}
                                                            {leadProject.role && <Badge variant="default" size="sm">{leadProject.role}</Badge>}
                                                        </div>

                                                        <h3 className="text-xl sm:text-2xl font-bold text-[#171712] dark:text-white">{leadProject.title}</h3>
                                                        <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] leading-relaxed">{leadProject.short_description}</p>

                                                        {leadProject.technologies && leadProject.technologies.length > 0 && (
                                                            <div className="flex flex-wrap gap-2">
                                                                {leadProject.technologies.map((tech) => (
                                                                    <span key={tech.id} className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#eae1cf] text-[#171712] dark:bg-[#18211b] dark:text-[#e8dfce]">
                                                                        {tech.name}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div className="pt-2 flex flex-wrap items-center gap-4">
                                                            <Link href={`/projects/${leadProject.slug}`}>
                                                                <Button size="sm">{textOr(content.projects.cta_study, t('public.home.projects.ctaStudy'))}</Button>
                                                            </Link>
                                                            {leadProject.demo_url && (
                                                                <a href={leadProject.demo_url} target="_blank" rel="noreferrer" className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold accent-text hover:underline">
                                                                    <span>{textOr(content.projects.cta_demo, t('public.home.projects.ctaDemo'))}</span>
                                                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </Card3D>
                                        </ScrollReveal>

                                        {supportingProjects.length > 0 && (
                                            <div className={`grid ${gridColumnsClass(columns)} gap-6`}>
                                                {supportingProjects.map((project, idx) => renderSupportingCard(project, idx))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className={`grid ${gridColumnsClass(columns)} gap-6`}>
                                        {featuredProjects.map((project, idx) => renderSupportingCard(project, idx))}
                                    </div>
                                )
                            ) : (
                                <div className="studio-surface rounded-xl p-10 text-center text-sm text-[#5c574b] dark:text-[#a79e8b]">
                                    <EditableText
                                        pageKey="home"
                                        field="projects_empty_text"
                                        value={homeIsCustomized ? homeCustom.text('projects_empty_text', t('public.home.projects.emptyState')) : textOr(content.projects.empty_state, t('public.home.projects.emptyState'))}
                                    />
                                </div>
                            )}
                        </div>
                    </section>
                );
            }

            case 'credentials': {
                const isCenteredShowcase = layout === 'centered-showcase';
                return (
                    <section
                        id="credentials"
                        className="relative overflow-hidden py-14 sm:py-20 bg-[#eae1cf]/50 dark:bg-[#111a15]/50 border-b border-[#d6c9b2] dark:border-[#27332b]"
                    >
                        {enableSection3d && (
                            <Suspense fallback={null}>
                                <CredentialLattice />
                            </Suspense>
                        )}

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                            <ScrollReveal direction="up">
                                <div
                                    className={`studio-surface rounded-[var(--radius-xl,16px)] p-6 sm:p-10 ${
                                        isCenteredShowcase ? 'text-center space-y-6 max-w-3xl mx-auto' : 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center'
                                    }`}
                                >
                                    <div className={`${isCenteredShowcase ? 'space-y-4' : 'lg:col-span-7 space-y-4'}`}>
                                        <div className={`inline-flex items-center gap-2 accent-text text-xs font-mono font-semibold ${isCenteredShowcase ? 'justify-center' : ''}`}>
                                            <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                                            <EditableText
                                                pageKey="home"
                                                field="credentials_kicker"
                                                value={homeIsCustomized ? homeCustom.text('credentials_kicker', t('public.home.credentials.eyebrow')) : textOr(content.credentials.eyebrow, t('public.home.credentials.eyebrow'))}
                                            />
                                        </div>
                                        <h2 className="text-2xl sm:text-3xl font-bold text-[#171712] dark:text-white">
                                            <EditableText
                                                pageKey="home"
                                                field="credentials_title"
                                                value={homeIsCustomized ? homeCustom.text('credentials_title', t('public.home.credentials.heading')) : textOr(content.credentials.heading, t('public.home.credentials.heading'))}
                                            />
                                        </h2>
                                        <p className={`text-sm text-[#5c574b] dark:text-[#a79e8b] leading-relaxed ${isCenteredShowcase ? 'max-w-2xl mx-auto' : 'max-w-2xl'}`}>
                                            <EditableText
                                                pageKey="home"
                                                field="credentials_subtitle"
                                                value={homeIsCustomized ? homeCustom.text('credentials_subtitle', t('public.home.credentials.description')) : textOr(content.credentials.description, t('public.home.credentials.description'))}
                                                multiline
                                            />
                                        </p>

                                        <div className={`flex flex-wrap gap-3 pt-2 ${isCenteredShowcase ? 'justify-center' : ''}`}>
                                            <Link href="/verify">
                                                <Button size="md" leftIcon={<ShieldCheck className="h-4 w-4" />}>
                                                    <EditableText
                                                        pageKey="home"
                                                        field="credentials_primary_cta"
                                                        value={homeIsCustomized ? homeCustom.text('credentials_primary_cta', t('public.home.credentials.ctaVerify')) : textOr(content.credentials.cta_verify, t('public.home.credentials.ctaVerify'))}
                                                    />
                                                </Button>
                                            </Link>
                                            <Link href="/certificates">
                                                <Button variant="secondary" size="md">
                                                    <EditableText
                                                        pageKey="home"
                                                        field="credentials_secondary_cta"
                                                        value={homeIsCustomized ? homeCustom.text('credentials_secondary_cta', t('public.home.credentials.ctaList')) : textOr(content.credentials.cta_list, t('public.home.credentials.ctaList'))}
                                                    />
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>

                                    <div className={`${isCenteredShowcase ? 'grid grid-cols-1 sm:grid-cols-3 gap-3 text-left' : 'lg:col-span-5 space-y-2.5'}`}>
                                        {certificateOriginals.slice(0, 3).map((asset) => (
                                                <Link
                                                    key={asset.filename}
                                                    href="/certificates"
                                                    className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-[#d6c9b2] bg-[#f3ecdd] p-3.5 transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a6a2f] dark:border-[#27332b] dark:bg-[#0c1410] dark:focus-visible:ring-[#d6bc80]"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="line-clamp-2 text-xs font-bold leading-snug text-[#171712] dark:text-white">{asset.title[locale]}</p>
                                                        <p className="truncate text-xs text-[#5c574b] dark:text-[#a79e8b]">{asset.issuer ?? (locale === 'en' ? 'Original certificate' : 'Sertifikat asli')}</p>
                                                    </div>
                                                    <span className="shrink-0 font-mono text-xs accent-text">{asset.format.toUpperCase()}</span>
                                                </Link>
                                        ))}
                                    </div>
                                </div>
                            </ScrollReveal>
                        </div>
                    </section>
                );
            }

            case 'articles': {
                const isFeaturedList = layout === 'featured-list';
                return (
                    <section id="articles" className="relative py-14 sm:py-24 overflow-hidden">
                        {enableSection3d && (
                            <Suspense fallback={null}>
                                <FloatingCubes />
                            </Suspense>
                        )}

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
                            <ScrollReveal direction="up">
                                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                                    <div className="space-y-2">
                                        <p className="text-xs font-mono font-semibold accent-text">
                                            <EditableText
                                                pageKey="home"
                                                field="articles_kicker"
                                                value={homeIsCustomized ? homeCustom.text('articles_kicker', t('public.home.articles.eyebrow')) : textOr(content.articles.eyebrow, t('public.home.articles.eyebrow'))}
                                            />
                                        </p>
                                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171712] dark:text-white">
                                            <EditableText
                                                pageKey="home"
                                                field="articles_title"
                                                value={homeIsCustomized ? homeCustom.text('articles_title', t('public.home.articles.heading')) : textOr(content.articles.heading, t('public.home.articles.heading'))}
                                            />
                                        </h2>
                                    </div>
                                    <Link href="/blog" className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold accent-text hover:underline shrink-0">
                                        <EditableText
                                            pageKey="home"
                                            field="articles_link_label"
                                            value={homeIsCustomized ? homeCustom.text('articles_link_label', t('public.home.articles.viewAll')) : textOr(content.articles.view_all, t('public.home.articles.viewAll'))}
                                        />
                                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                    </Link>
                                </div>
                            </ScrollReveal>

                            {latestArticles.length > 0 ? (
                                <div className={isFeaturedList ? 'space-y-4' : `grid ${gridColumnsClass(columns)} gap-6`}>
                                    {latestArticles.slice(0, 3).map((article, index) => (
                                        <ScrollReveal key={article.id} direction="up" delay={0.08 * index}>
                                            <Link
                                                href={`/blog/${article.slug}`}
                                                className="studio-card p-6 h-full flex flex-col justify-between group block"
                                            >
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-2 text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>{formatDate(article.published_at || article.created_at)}</span>
                                                        <span aria-hidden="true">/</span>
                                                        <span>{article.reading_time_minutes} {textOr(content.articles.reading_suffix, t('public.home.articles.readingSuffix'))}</span>
                                                    </div>
                                                    <h3 className="text-base font-bold text-[#171712] dark:text-white group-hover:text-[var(--accent)] transition-colors leading-snug">
                                                        {article.title}
                                                    </h3>
                                                    <p className="text-sm text-[#5c574b] dark:text-[#a79e8b] line-clamp-2 leading-relaxed">
                                                        {article.excerpt}
                                                    </p>
                                                </div>

                                                <div className="pt-4 mt-6 border-t border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-between text-xs font-semibold accent-text">
                                                    <span>{textOr(content.articles.read_label, t('public.home.articles.readLabel'))}</span>
                                                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                                                </div>
                                            </Link>
                                        </ScrollReveal>
                                    ))}
                                </div>
                            ) : (
                                <div className="studio-surface rounded-xl p-10 text-center text-sm text-[#5c574b] dark:text-[#a79e8b]">
                                    <EditableText
                                        pageKey="home"
                                        field="articles_empty_text"
                                        value={homeIsCustomized ? homeCustom.text('articles_empty_text', t('public.home.articles.emptyState')) : textOr(content.articles.empty_state, t('public.home.articles.emptyState'))}
                                    />
                                </div>
                            )}
                        </div>
                    </section>
                );
            }

            default:
                return null;
        }
    };

    return (
        <PublicLayout>
            <SeoHead seo={seo} />

            {orderedSections.map((section, idx) => {
                if (!section.visible && !homeCustom.isEditMode) return null;
                return (
                    <div key={section.id} className={!section.visible ? 'opacity-50' : ''}>
                        {homeCustom.isEditMode && (
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                                <SectionCustomizerBar
                                    pageKey="home"
                                    section={section}
                                    index={idx}
                                    total={orderedSections.length}
                                    layoutOptions={schemaLayouts[section.id]}
                                    columnOptions={columnChoices[section.id]}
                                />
                            </div>
                        )}
                        {renderSection(section.id, section.layout, section.columns)}
                    </div>
                );
            })}
        </PublicLayout>
    );
}
