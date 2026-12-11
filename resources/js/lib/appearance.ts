import type {
    AppearanceArticlesContent,
    AppearanceCredentialsContent,
    AppearanceDiscipline,
    AppearanceExpertiseContent,
    AppearanceFooterContent,
    AppearanceHeroContent,
    AppearanceNavContent,
    AppearanceProjectsContent,
    HomeSectionKey,
    SiteAppearance,
    SiteContent,
} from '@/types';

/**
 * Built-in landing page text. A content field stored as an empty string means
 * "not customized", so the page falls back to the value declared here.
 */
export const DEFAULT_CONTENT: SiteContent = {
    nav: {
        sub_label: 'Full Stack Developer',
        home: 'Beranda',
        about: 'Tentang',
        projects: 'Proyek',
        certificates: 'Sertifikat',
        articles: 'Artikel',
        contact: 'Kontak',
        cta_verify: 'Verifikasi Kredensial',
        login: 'Masuk CMS',
        dashboard: 'Dashboard CMS',
        menu: 'Menu',
    },
    hero: {
        badge: 'AYONDEV',
        name: '',
        headline: '',
        bio_short: '',
        availability_text: '',
        cta_primary: 'Lihat Studi Kasus Proyek',
        cta_secondary: 'Hubungi Saya',
        cta_about: 'Profil & Riwayat',
        cta_resume: 'Unduh CV',
        social_github: 'GitHub',
        social_linkedin: 'LinkedIn',
    },
    expertise: {
        eyebrow: 'Kompetensi Teknis',
        heading: 'Pilar Kompetensi',
        description:
            'Kombinasi pengembangan aplikasi web, desain antarmuka, dukungan IT, dan infrastruktur yang saya gunakan untuk membangun solusi digital yang praktis.',
        loading_text: 'Memuat visualisasi 3D ekosistem teknologi...',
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
                title: 'Pengembangan Web Full-Stack',
                description:
                    'Membangun aplikasi Laravel dan React dengan antarmuka Tailwind CSS yang responsif, dari perancangan basis data hingga rilis.',
            },
            {
                title: 'UI/UX & Desain Produk',
                description:
                    'Riset pengguna, wireframe, dan prototipe Figma yang menghubungkan kebutuhan bisnis dengan pengalaman pengguna.',
            },
            {
                title: 'Dukungan IT & Hardware',
                description:
                    'Diagnosis dan perbaikan perangkat keras maupun perangkat lunak, instalasi sistem operasi, serta pendampingan pengguna.',
            },
            {
                title: 'Infrastruktur & Virtualisasi',
                description:
                    'Pengelolaan server Linux, virtual machine Proxmox, konfigurasi jaringan Netplan, dan load balancing.',
            },
            {
                title: 'Aplikasi Mobile & IoT',
                description:
                    'Pengembangan aplikasi Android dasar dengan MIT App Inventor serta pengenalan konsep IoT untuk kebutuhan edukasi.',
            },
            {
                title: 'Kolaborasi & Komunikasi Teknis',
                description:
                    'Mentoring, workshop, dan promosi kegiatan teknologi untuk komunitas sekolah dan kampus.',
            },
        ],
    },
    projects: {
        eyebrow: 'Karya Terpilih',
        heading: 'Proyek Pilihan & Studi Kasus',
        view_all: 'Semua Proyek',
        empty_state: 'Belum ada proyek unggulan yang dipublikasikan saat ini.',
        cta_study: 'Baca Studi Kasus',
        cta_demo: 'Buka Demo',
        cta_detail: 'Detail Proyek',
        fallback_category: 'Aplikasi Web',
        fallback_role: 'Full Stack Developer',
    },
    credentials: {
        eyebrow: 'Dokumen Sumber',
        heading: 'Sertifikat dan Dokumentasi',
        description:
            'Arsip menampilkan berkas sertifikat dan foto dokumentasi asli. Portal verifikasi memeriksa catatan yang diterbitkan di situs ini.',
        cta_verify: 'Buka Portal Verifikasi',
        cta_list: 'Lihat Semua Berkas',
        empty_state: 'Belum ada dokumen sumber yang ditambahkan.',
    },
    articles: {
        eyebrow: 'Publikasi Teknis',
        heading: 'Artikel Teknis & Catatan Proyek',
        view_all: 'Semua Artikel',
        read_label: 'Baca Artikel',
        reading_suffix: 'mnt baca',
        empty_state: 'Belum ada artikel yang dipublikasikan.',
    },
    footer: {
        description:
            'Proyek perangkat lunak, desain UI/UX, dan verifikasi kredensial publik oleh Muhammad Ayondi Ramadhan, dikenal juga sebagai Ayondi, AYONDEV, atau Yondev.',
        link_about: 'Tentang',
        link_projects: 'Proyek',
        link_certificates: 'Sertifikat',
        link_verify: 'Verifikasi',
        link_articles: 'Artikel',
        link_contact: 'Kontak',
        copyright: '',
    },
};

function emptyNav(): AppearanceNavContent {
    return {
        sub_label: '',
        home: '',
        about: '',
        projects: '',
        certificates: '',
        articles: '',
        contact: '',
        cta_verify: '',
        login: '',
        dashboard: '',
        menu: '',
    };
}

function emptyHero(): AppearanceHeroContent {
    return {
        badge: '',
        name: '',
        headline: '',
        bio_short: '',
        availability_text: '',
        cta_primary: '',
        cta_secondary: '',
        cta_about: '',
        cta_resume: '',
        social_github: '',
        social_linkedin: '',
    };
}

function emptyExpertise(): AppearanceExpertiseContent {
    return {
        eyebrow: '',
        heading: '',
        description: '',
        loading_text: '',
        tech_labels: [],
        disciplines: [],
    };
}

function emptyProjects(): AppearanceProjectsContent {
    return {
        eyebrow: '',
        heading: '',
        view_all: '',
        empty_state: '',
        cta_study: '',
        cta_demo: '',
        cta_detail: '',
        fallback_category: '',
        fallback_role: '',
    };
}

function emptyCredentials(): AppearanceCredentialsContent {
    return {
        eyebrow: '',
        heading: '',
        description: '',
        cta_verify: '',
        cta_list: '',
        empty_state: '',
    };
}

function emptyArticles(): AppearanceArticlesContent {
    return {
        eyebrow: '',
        heading: '',
        view_all: '',
        read_label: '',
        reading_suffix: '',
        empty_state: '',
    };
}

function emptyFooter(): AppearanceFooterContent {
    return {
        description: '',
        link_about: '',
        link_projects: '',
        link_certificates: '',
        link_verify: '',
        link_articles: '',
        link_contact: '',
        copyright: '',
    };
}

/**
 * A fully blank content payload, meaning "no overrides submitted".
 */
export function createEmptyContent(): SiteContent {
    return {
        nav: emptyNav(),
        hero: emptyHero(),
        expertise: emptyExpertise(),
        projects: emptyProjects(),
        credentials: emptyCredentials(),
        articles: emptyArticles(),
        footer: emptyFooter(),
    };
}

export const DEFAULT_APPEARANCE: SiteAppearance = {
    motion_intensity: 'full',
    enable_ambient_3d: true,
    enable_section_3d: true,
    hero_portrait_position: 'right',
    section_order: ['hero', 'expertise', 'projects', 'credentials', 'articles'],
    hidden_sections: [],
    content: createEmptyContent(),
};

/**
 * An editable text field within the landing page content tree.
 */
export interface ContentField {
    path: string;
    label: string;
    kind: 'text' | 'textarea' | 'list' | 'disciplines';
    max: number;
    hint?: string;
}

export interface ContentGroup {
    key: keyof SiteContent;
    title: string;
    description: string;
    fields: ContentField[];
}

/**
 * Grouped metadata driving the admin content editor. Order here is the order
 * rendered in the dashboard.
 */
export const CONTENT_GROUPS: ContentGroup[] = [
    {
        key: 'nav',
        title: 'Navigasi & Header',
        description: 'Label menu utama, sub-brand, dan tombol verifikasi di bilah navigasi.',
        fields: [
            { path: 'nav.sub_label', label: 'Sub-brand Navbar', kind: 'text', max: 60 },
            { path: 'nav.home', label: 'Menu: Beranda', kind: 'text', max: 40 },
            { path: 'nav.about', label: 'Menu: Tentang', kind: 'text', max: 40 },
            { path: 'nav.projects', label: 'Menu: Proyek', kind: 'text', max: 40 },
            { path: 'nav.certificates', label: 'Menu: Sertifikat', kind: 'text', max: 40 },
            { path: 'nav.articles', label: 'Menu: Artikel', kind: 'text', max: 40 },
            { path: 'nav.contact', label: 'Menu: Kontak', kind: 'text', max: 40 },
            { path: 'nav.cta_verify', label: 'Tombol Verifikasi Kredensial', kind: 'text', max: 60 },
            { path: 'nav.login', label: 'Tombol Masuk CMS', kind: 'text', max: 40 },
            { path: 'nav.dashboard', label: 'Tombol Dashboard CMS', kind: 'text', max: 40 },
            { path: 'nav.menu', label: 'Label Tombol Menu Seluler', kind: 'text', max: 40 },
        ],
    },
    {
        key: 'hero',
        title: 'Hero',
        description:
            'Nama, headline, dan ringkasan. Biarkan kosong untuk memakai data profil yang tersimpan di CMS.',
        fields: [
            { path: 'hero.badge', label: 'Badge Brand', kind: 'text', max: 40 },
            { path: 'hero.name', label: 'Nama Tampilan', kind: 'text', max: 120 },
            { path: 'hero.headline', label: 'Headline', kind: 'text', max: 200 },
            { path: 'hero.bio_short', label: 'Ringkasan Singkat', kind: 'textarea', max: 500 },
            { path: 'hero.availability_text', label: 'Teks Status Ketersediaan', kind: 'text', max: 200 },
            { path: 'hero.cta_primary', label: 'Tombol Utama', kind: 'text', max: 60 },
            { path: 'hero.cta_secondary', label: 'Tombol Sekunder', kind: 'text', max: 60 },
            { path: 'hero.cta_about', label: 'Tombol Profil', kind: 'text', max: 60 },
            { path: 'hero.cta_resume', label: 'Tombol Unduh CV', kind: 'text', max: 60 },
            { path: 'hero.social_github', label: 'Label Tautan GitHub', kind: 'text', max: 40 },
            { path: 'hero.social_linkedin', label: 'Label Tautan LinkedIn', kind: 'text', max: 40 },
        ],
    },
    {
        key: 'expertise',
        title: 'Pilar Rekayasa',
        description: 'Judul, deskripsi, dan teks pemuatan visualisasi 3D pada bagian kompetensi.',
        fields: [
            { path: 'expertise.eyebrow', label: 'Label Kecil', kind: 'text', max: 80 },
            { path: 'expertise.heading', label: 'Judul Bagian', kind: 'text', max: 200 },
            { path: 'expertise.description', label: 'Deskripsi Bagian', kind: 'textarea', max: 500 },
            { path: 'expertise.loading_text', label: 'Teks Pemuatan 3D', kind: 'text', max: 200 },
            {
                path: 'expertise.tech_labels',
                label: 'Label Bola Teknologi',
                kind: 'list',
                max: 40,
                hint: 'Satu nama teknologi per baris. Sepuluh baris pertama membentuk bola teknologi 3D.',
            },
            {
                path: 'expertise.disciplines',
                label: 'Pilar Rekayasa',
                kind: 'disciplines',
                max: 400,
                hint: 'Nomor urut dibuat otomatis mengikuti posisi pilar.',
            },
        ],
    },
    {
        key: 'projects',
        title: 'Proyek Unggulan',
        description: 'Judul, label tombol, dan pesan saat belum ada proyek yang tampil.',
        fields: [
            { path: 'projects.eyebrow', label: 'Label Kecil', kind: 'text', max: 80 },
            { path: 'projects.heading', label: 'Judul Bagian', kind: 'text', max: 200 },
            { path: 'projects.view_all', label: 'Tautan Semua Proyek', kind: 'text', max: 60 },
            { path: 'projects.cta_study', label: 'Tombol Baca Studi Kasus', kind: 'text', max: 60 },
            { path: 'projects.cta_demo', label: 'Tombol Buka Demo', kind: 'text', max: 60 },
            { path: 'projects.cta_detail', label: 'Tombol Detail Proyek', kind: 'text', max: 60 },
            { path: 'projects.fallback_category', label: 'Kategori Cadangan', kind: 'text', max: 80 },
            { path: 'projects.fallback_role', label: 'Peran Cadangan', kind: 'text', max: 80 },
            { path: 'projects.empty_state', label: 'Pesan Kosong', kind: 'textarea', max: 300 },
        ],
    },
    {
        key: 'credentials',
        title: 'Kredensial',
        description: 'Judul, deskripsi, label tombol, dan pesan kosong pada bagian sertifikasi.',
        fields: [
            { path: 'credentials.eyebrow', label: 'Label Kecil', kind: 'text', max: 80 },
            { path: 'credentials.heading', label: 'Judul Bagian', kind: 'text', max: 200 },
            { path: 'credentials.description', label: 'Deskripsi Bagian', kind: 'textarea', max: 500 },
            { path: 'credentials.cta_verify', label: 'Tombol Periksa Kode', kind: 'text', max: 60 },
            { path: 'credentials.cta_list', label: 'Tombol Daftar Sertifikat', kind: 'text', max: 60 },
            { path: 'credentials.empty_state', label: 'Pesan Kosong', kind: 'textarea', max: 300 },
        ],
    },
    {
        key: 'articles',
        title: 'Artikel Terbaru',
        description: 'Judul, label tombol, akhiran waktu baca, dan pesan kosong pada bagian publikasi.',
        fields: [
            { path: 'articles.eyebrow', label: 'Label Kecil', kind: 'text', max: 80 },
            { path: 'articles.heading', label: 'Judul Bagian', kind: 'text', max: 200 },
            { path: 'articles.view_all', label: 'Tautan Semua Artikel', kind: 'text', max: 60 },
            { path: 'articles.read_label', label: 'Tombol Baca Artikel', kind: 'text', max: 60 },
            { path: 'articles.reading_suffix', label: 'Akhiran Waktu Baca', kind: 'text', max: 40 },
            { path: 'articles.empty_state', label: 'Pesan Kosong', kind: 'textarea', max: 300 },
        ],
    },
    {
        key: 'footer',
        title: 'Footer',
        description: 'Deskripsi singkat dan label tautan pada bagian bawah halaman.',
        fields: [
            { path: 'footer.description', label: 'Deskripsi Footer', kind: 'textarea', max: 400 },
            { path: 'footer.link_about', label: 'Tautan Tentang', kind: 'text', max: 40 },
            { path: 'footer.link_projects', label: 'Tautan Proyek', kind: 'text', max: 40 },
            { path: 'footer.link_certificates', label: 'Tautan Sertifikat', kind: 'text', max: 40 },
            { path: 'footer.link_verify', label: 'Tautan Verifikasi', kind: 'text', max: 40 },
            { path: 'footer.link_articles', label: 'Tautan Artikel', kind: 'text', max: 40 },
            { path: 'footer.link_contact', label: 'Tautan Kontak', kind: 'text', max: 40 },
            { path: 'footer.copyright', label: 'Teks Hak Cipta', kind: 'text', max: 200 },
        ],
    },
];

export interface HomeSectionMeta {
    key: HomeSectionKey;
    label: string;
    description: string;
}

export const HOME_SECTION_META: HomeSectionMeta[] = [
    { key: 'hero', label: 'Beranda Hero', description: 'Identitas utama, potret interaktif, dan ajakan bertindak.' },
    { key: 'expertise', label: 'Pilar Rekayasa', description: 'Kompetensi teknis beserta bola teknologi 3D.' },
    { key: 'projects', label: 'Proyek Unggulan', description: 'Proyek pilihan dan studi kasus implementasi.' },
    { key: 'credentials', label: 'Kredensial', description: 'Sertifikasi publik dengan kode verifikasi.' },
    { key: 'articles', label: 'Artikel Terbaru', description: 'Publikasi teknis terkini dari blog.' },
];

const SECTION_KEYS: HomeSectionKey[] = HOME_SECTION_META.map((section) => section.key);

export function isHomeSectionKey(value: unknown): value is HomeSectionKey {
    return typeof value === 'string' && SECTION_KEYS.includes(value as HomeSectionKey);
}

export function homeSectionLabel(key: HomeSectionKey): string {
    return HOME_SECTION_META.find((section) => section.key === key)?.label ?? key;
}

/**
 * Returns the customized text when present, otherwise the provided default.
 */
export function textOr(value: string | null | undefined, fallback: string): string {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    return trimmed.length > 0 ? trimmed : fallback;
}

/**
 * Returns the customized list when it has entries, otherwise the provided default.
 */
export function listOr<T>(list: T[] | null | undefined, fallback: T[]): T[] {
    return Array.isArray(list) && list.length > 0 ? list : fallback;
}

function stringList(value: unknown): string[] {
    if (!Array.isArray(value)) {
        return [];
    }
    return value.filter((item): item is string => typeof item === 'string');
}

function disciplineList(value: unknown): AppearanceDiscipline[] {
    if (!Array.isArray(value)) {
        return [];
    }
    return value
        .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
        .map((item) => ({
            title: typeof item.title === 'string' ? item.title : '',
            description: typeof item.description === 'string' ? item.description : '',
        }));
}

function contentShape(rawContent: Partial<SiteContent> | undefined, empty: SiteContent): SiteContent {
    return {
        nav: { ...empty.nav, ...rawContent?.nav },
        hero: { ...empty.hero, ...rawContent?.hero },
        expertise: {
            ...empty.expertise,
            ...rawContent?.expertise,
            tech_labels: stringList(rawContent?.expertise?.tech_labels),
            disciplines: disciplineList(rawContent?.expertise?.disciplines),
        },
        projects: { ...empty.projects, ...rawContent?.projects },
        credentials: { ...empty.credentials, ...rawContent?.credentials },
        articles: { ...empty.articles, ...rawContent?.articles },
        footer: { ...empty.footer, ...rawContent?.footer },
    };
}

export function normalizeAppearance(raw?: Partial<SiteAppearance> | null): SiteAppearance {
    const empty = createEmptyContent();

    if (!raw) {
        return {
            ...DEFAULT_APPEARANCE,
            section_order: [...DEFAULT_APPEARANCE.section_order],
            content: empty,
            translations: { en: { content: contentShape(undefined, createEmptyContent()) } },
        };
    }

    const submittedOrder = Array.isArray(raw.section_order)
        ? raw.section_order.filter(isHomeSectionKey)
        : [];
    const sectionOrder = [...submittedOrder];
    for (const key of SECTION_KEYS) {
        if (!sectionOrder.includes(key)) {
            sectionOrder.push(key);
        }
    }

    const hiddenSections = Array.isArray(raw.hidden_sections)
        ? raw.hidden_sections.filter(isHomeSectionKey)
        : [];

    const rawContent = (raw.content ?? {}) as Partial<SiteContent>;
    const rawEnglishContent = raw.translations?.en?.content;

    return {
        motion_intensity: raw.motion_intensity ?? DEFAULT_APPEARANCE.motion_intensity,
        enable_ambient_3d: raw.enable_ambient_3d ?? DEFAULT_APPEARANCE.enable_ambient_3d,
        enable_section_3d: raw.enable_section_3d ?? DEFAULT_APPEARANCE.enable_section_3d,
        hero_portrait_position: raw.hero_portrait_position ?? DEFAULT_APPEARANCE.hero_portrait_position,
        section_order: sectionOrder,
        hidden_sections: hiddenSections,
        content: contentShape(rawContent, empty),
        translations: {
            en: {
                content: contentShape(rawEnglishContent, createEmptyContent()),
            },
        },
    };
}

export function visibleSectionOrder(appearance: SiteAppearance): HomeSectionKey[] {
    return appearance.section_order.filter((key) => !appearance.hidden_sections.includes(key));
}
