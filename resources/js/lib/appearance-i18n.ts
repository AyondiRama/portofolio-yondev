import { useMemo } from 'react';
import type { SiteContent } from '@/types';
import { DEFAULT_CONTENT, CONTENT_GROUPS, HOME_SECTION_META } from '@/lib/appearance';
import type { ContentGroup, HomeSectionMeta } from '@/lib/appearance';
import { useI18n } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import type { HomeSectionKey, SiteAppearance } from '@/types';

/**
 * English mirror of the built-in landing page copy. Used whenever a content
 * field has not been customized from the CMS, so an uncustomized site still
 * reads naturally in both languages while customized copy stays untouched.
 */
export const DEFAULT_CONTENT_EN: SiteContent = {
    nav: {
        sub_label: 'Full Stack Developer',
        home: 'Home',
        about: 'About',
        projects: 'Projects',
        certificates: 'Certificates',
        articles: 'Articles',
        contact: 'Contact',
        cta_verify: 'Verify Credentials',
        login: 'CMS Login',
        dashboard: 'CMS Dashboard',
        menu: 'Menu',
    },
    hero: {
        badge: 'AYONDEV',
        name: '',
        headline: '',
        bio_short: '',
        availability_text: '',
        cta_primary: 'View Project Case Studies',
        cta_secondary: 'Contact Me',
        cta_about: 'Profile & Background',
        cta_resume: 'Download CV',
        social_github: 'GitHub',
        social_linkedin: 'LinkedIn',
    },
    expertise: {
        eyebrow: 'Technical Competencies',
        heading: 'Competency Pillars',
        description:
            'A mix of web development, interface design, IT support, and infrastructure skills I use to build practical digital solutions.',
        loading_text: 'Loading the 3D technology ecosystem visualization...',
        tech_labels: [
            'Laravel',
            'React.js',
            'Tailwind CSS',
            'Bootstrap 5',
            'MySQL',
            'PHP',
            'Figma',
            'Linux',
            'Proxmox',
            'Three.js',
        ],
        disciplines: [
            {
                title: 'Full-Stack Web Development',
                description:
                    'Building Laravel and React applications with responsive Tailwind CSS interfaces, from database design to release.',
            },
            {
                title: 'UI/UX & Product Design',
                description:
                    'User research, wireframes, and Figma prototypes that connect business needs with the user experience.',
            },
            {
                title: 'IT Support & Hardware',
                description:
                    'Diagnosing and repairing hardware and software, installing operating systems, and supporting end users.',
            },
            {
                title: 'Infrastructure & Virtualization',
                description:
                    'Managing Linux servers, Proxmox virtual machines, Netplan networking, and load balancing.',
            },
            {
                title: 'Mobile Apps & IoT',
                description:
                    'Building basic Android apps with MIT App Inventor and introducing IoT concepts for education.',
            },
            {
                title: 'Collaboration & Technical Communication',
                description:
                    'Mentoring, workshops, and technology event promotion for school and campus communities.',
            },
        ],
    },
    projects: {
        eyebrow: 'Selected Work',
        heading: 'Selected Projects & Case Studies',
        view_all: 'All Projects',
        empty_state: 'No featured projects have been published yet.',
        cta_study: 'Read Case Study',
        cta_demo: 'Open Demo',
        cta_detail: 'Project Detail',
        fallback_category: 'Web Application',
        fallback_role: 'Full Stack Developer',
    },
    credentials: {
        eyebrow: 'Source Documents',
        heading: 'Certificates and Documentation',
        description:
            'The archive shows original certificate files and documentation photos. The verification portal checks records published on this site.',
        cta_verify: 'Open Verification Portal',
        cta_list: 'View All Files',
        empty_state: 'No source documents have been added yet.',
    },
    articles: {
        eyebrow: 'Technical Publications',
        heading: 'Technical Articles & Project Notes',
        view_all: 'All Articles',
        read_label: 'Read Article',
        reading_suffix: 'min read',
        empty_state: 'No articles have been published yet.',
    },
    footer: {
        description:
            'Software projects, UI/UX design, and public credential verification by Muhammad Ayondi Ramadhan, also known as Ayondi, AYONDEV, or Yondev.',
        link_about: 'About',
        link_projects: 'Projects',
        link_certificates: 'Certificates',
        link_verify: 'Verify',
        link_articles: 'Articles',
        link_contact: 'Contact',
        copyright: '',
    },
};

export function defaultContentFor(locale: Locale): SiteContent {
    return locale === 'en' ? DEFAULT_CONTENT_EN : DEFAULT_CONTENT;
}

function localizeDefaultFields<T extends object>(content: T, source: T, localized: T): T {
    const result = { ...content };

    for (const key of Object.keys(source) as Array<keyof T>) {
        if (
            typeof source[key] === 'string' &&
            content[key] === source[key] &&
            typeof localized[key] === 'string'
        ) {
            Object.assign(result, { [key]: localized[key] });
        }
    }

    return result;
}

function applyTextOverrides<T extends object>(base: T, overrides?: Partial<T>): T {
    const result = { ...base };

    if (!overrides) {
        return result;
    }

    for (const key of Object.keys(overrides) as Array<keyof T>) {
        const value = overrides[key];
        if (typeof value === 'string' && value.trim().length > 0) {
            Object.assign(result, { [key]: value });
        }
    }

    return result;
}

/**
 * Translates built-in Indonesian text that older saved appearance records may
 * contain, while leaving any CMS-authored text unchanged.
 */
export function localizeAppearanceDefaults(
    appearance: SiteAppearance,
    locale: Locale,
): SiteAppearance {
    if (locale !== 'en') {
        return appearance;
    }

    const content = appearance.content;
    const english = appearance.translations?.en?.content;
    const disciplines = content.expertise.disciplines.map((discipline, index) => {
        const source = DEFAULT_CONTENT.expertise.disciplines[index];
        const localized = DEFAULT_CONTENT_EN.expertise.disciplines[index];

        return source && localized
            ? localizeDefaultFields(discipline, source, localized)
            : discipline;
    });

    const localizedNav = localizeDefaultFields(content.nav, DEFAULT_CONTENT.nav, DEFAULT_CONTENT_EN.nav);
    const localizedHero = localizeDefaultFields(content.hero, DEFAULT_CONTENT.hero, DEFAULT_CONTENT_EN.hero);
    const localizedExpertise = localizeDefaultFields(
        content.expertise,
        DEFAULT_CONTENT.expertise,
        DEFAULT_CONTENT_EN.expertise,
    );
    const englishLabels = english?.expertise?.tech_labels ?? [];
    const englishDisciplines = english?.expertise?.disciplines ?? [];
    const labelCount = Math.max(localizedExpertise.tech_labels.length, englishLabels.length);
    const disciplineCount = Math.max(disciplines.length, englishDisciplines.length);

    return {
        ...appearance,
        content: {
            nav: applyTextOverrides(localizedNav, english?.nav),
            hero: applyTextOverrides(localizedHero, english?.hero),
            expertise: {
                ...applyTextOverrides(localizedExpertise, english?.expertise),
                tech_labels: Array.from({ length: labelCount }, (_, index) => {
                    const translated = englishLabels[index];
                    return typeof translated === 'string' && translated.trim().length > 0
                        ? translated
                        : localizedExpertise.tech_labels[index] ?? '';
                }),
                disciplines: Array.from({ length: disciplineCount }, (_, index) => {
                    const base = disciplines[index] ?? { title: '', description: '' };
                    const translated = englishDisciplines[index];

                    return {
                        title:
                            typeof translated?.title === 'string' && translated.title.trim().length > 0
                                ? translated.title
                                : base.title,
                        description:
                            typeof translated?.description === 'string' && translated.description.trim().length > 0
                                ? translated.description
                                : base.description,
                    };
                }),
            },
            projects: applyTextOverrides(localizeDefaultFields(
                content.projects,
                DEFAULT_CONTENT.projects,
                DEFAULT_CONTENT_EN.projects,
            ), english?.projects),
            credentials: applyTextOverrides(localizeDefaultFields(
                content.credentials,
                DEFAULT_CONTENT.credentials,
                DEFAULT_CONTENT_EN.credentials,
            ), english?.credentials),
            articles: applyTextOverrides(localizeDefaultFields(
                content.articles,
                DEFAULT_CONTENT.articles,
                DEFAULT_CONTENT_EN.articles,
            ), english?.articles),
            footer: applyTextOverrides(localizeDefaultFields(
                content.footer,
                DEFAULT_CONTENT.footer,
                DEFAULT_CONTENT_EN.footer,
            ), english?.footer),
        },
    };
}

/**
 * Built-in landing page copy resolved against the active locale.
 */
export function useDefaultContent(): SiteContent {
    const { locale } = useI18n();

    return useMemo(() => defaultContentFor(locale), [locale]);
}

/**
 * Landing page content editor metadata with translated group, field, and hint
 * labels.
 */
export function useContentGroups(): ContentGroup[] {
    const { t } = useI18n();

    return useMemo(
        () =>
            CONTENT_GROUPS.map((group) => ({
                ...group,
                title: t(`contentEditor.groups.${group.key}.title`),
                description: t(`contentEditor.groups.${group.key}.description`),
                fields: group.fields.map((field) => {
                    const slug = field.path.replace(/\./g, '_');
                    return {
                        ...field,
                        label: t(`contentEditor.fields.${slug}`),
                        hint: field.hint ? t(`contentEditor.fields.${slug}_hint`) : undefined,
                    };
                }),
            })),
        [t],
    );
}

export function useHomeSectionMeta(): HomeSectionMeta[] {
    const { t } = useI18n();

    return useMemo(
        () =>
            HOME_SECTION_META.map((section) => ({
                ...section,
                label: t(`contentEditor.sections.${section.key}.label`),
                description: t(`contentEditor.sections.${section.key}.description`),
            })),
        [t],
    );
}

export function useHomeSectionLabel(key: HomeSectionKey): string {
    const { t } = useI18n();

    return t(`contentEditor.sections.${key}.label`);
}
