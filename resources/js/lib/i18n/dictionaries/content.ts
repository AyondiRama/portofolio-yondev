import type { LocaleDictionaryModule } from '../types';

/**
 * Admin-facing labels for the landing page content editor. Keys mirror the
 * content metadata declared in `@/lib/appearance` so the editor can stay free
 * of hardcoded copy.
 */
export const content: LocaleDictionaryModule = {
    id: {
        contentEditor: {
            groups: {
                nav: {
                    title: 'Navigasi & Header',
                    description:
                        'Label menu utama, sub-brand, dan tombol verifikasi di bilah navigasi.',
                },
                hero: {
                    title: 'Hero',
                    description:
                        'Nama, headline, dan ringkasan. Biarkan kosong untuk memakai data profil yang tersimpan di CMS.',
                },
                expertise: {
                    title: 'Pilar Rekayasa',
                    description:
                        'Judul, deskripsi, dan teks pemuatan visualisasi 3D pada bagian kompetensi.',
                },
                projects: {
                    title: 'Proyek Unggulan',
                    description: 'Judul, label tombol, dan pesan saat belum ada proyek yang tampil.',
                },
                credentials: {
                    title: 'Kredensial',
                    description:
                        'Judul, deskripsi, label tombol, dan pesan kosong pada bagian sertifikasi.',
                },
                articles: {
                    title: 'Artikel Terbaru',
                    description:
                        'Judul, label tombol, akhiran waktu baca, dan pesan kosong pada bagian publikasi.',
                },
                footer: {
                    title: 'Footer',
                    description: 'Deskripsi singkat dan label tautan pada bagian bawah halaman.',
                },
            },
            fields: {
                nav_sub_label: 'Sub-brand Navbar',
                nav_home: 'Menu: Beranda',
                nav_about: 'Menu: Tentang',
                nav_projects: 'Menu: Proyek',
                nav_certificates: 'Menu: Sertifikat',
                nav_articles: 'Menu: Artikel',
                nav_contact: 'Menu: Kontak',
                nav_cta_verify: 'Tombol Verifikasi Kredensial',
                nav_login: 'Tombol Masuk CMS',
                nav_dashboard: 'Tombol Dashboard CMS',
                nav_menu: 'Label Tombol Menu Seluler',
                hero_badge: 'Badge Brand',
                hero_name: 'Nama Tampilan',
                hero_headline: 'Headline',
                hero_bio_short: 'Ringkasan Singkat',
                hero_availability_text: 'Teks Status Ketersediaan',
                hero_cta_primary: 'Tombol Utama',
                hero_cta_secondary: 'Tombol Sekunder',
                hero_cta_about: 'Tombol Profil',
                hero_cta_resume: 'Tombol Unduh CV',
                hero_social_github: 'Label Tautan GitHub',
                hero_social_linkedin: 'Label Tautan LinkedIn',
                expertise_eyebrow: 'Label Kecil',
                expertise_heading: 'Judul Bagian',
                expertise_description: 'Deskripsi Bagian',
                expertise_loading_text: 'Teks Pemuatan 3D',
                expertise_tech_labels: 'Label Bola Teknologi',
                expertise_tech_labels_hint:
                    'Satu nama teknologi per baris. Sepuluh baris pertama membentuk bola teknologi 3D.',
                expertise_disciplines: 'Pilar Rekayasa',
                expertise_disciplines_hint: 'Nomor urut dibuat otomatis mengikuti posisi pilar.',
                projects_eyebrow: 'Label Kecil',
                projects_heading: 'Judul Bagian',
                projects_view_all: 'Tautan Semua Proyek',
                projects_cta_study: 'Tombol Baca Studi Kasus',
                projects_cta_demo: 'Tombol Buka Demo',
                projects_cta_detail: 'Tombol Detail Proyek',
                projects_fallback_category: 'Kategori Cadangan',
                projects_fallback_role: 'Peran Cadangan',
                projects_empty_state: 'Pesan Kosong',
                credentials_eyebrow: 'Label Kecil',
                credentials_heading: 'Judul Bagian',
                credentials_description: 'Deskripsi Bagian',
                credentials_cta_verify: 'Tombol Periksa Kode',
                credentials_cta_list: 'Tombol Daftar Sertifikat',
                credentials_empty_state: 'Pesan Kosong',
                articles_eyebrow: 'Label Kecil',
                articles_heading: 'Judul Bagian',
                articles_view_all: 'Tautan Semua Artikel',
                articles_read_label: 'Tombol Baca Artikel',
                articles_reading_suffix: 'Akhiran Waktu Baca',
                articles_empty_state: 'Pesan Kosong',
                footer_description: 'Deskripsi Footer',
                footer_link_about: 'Tautan Tentang',
                footer_link_projects: 'Tautan Proyek',
                footer_link_certificates: 'Tautan Sertifikat',
                footer_link_verify: 'Tautan Verifikasi',
                footer_link_articles: 'Tautan Artikel',
                footer_link_contact: 'Tautan Kontak',
                footer_copyright: 'Teks Hak Cipta',
            },
            sections: {
                hero: {
                    label: 'Beranda Hero',
                    description: 'Identitas utama, potret interaktif, dan ajakan bertindak.',
                },
                expertise: {
                    label: 'Pilar Rekayasa',
                    description: 'Kompetensi teknis beserta bola teknologi 3D.',
                },
                projects: {
                    label: 'Proyek Unggulan',
                    description: 'Studi kasus arsitektur dan implementasi terpilih.',
                },
                credentials: {
                    label: 'Kredensial',
                    description: 'Sertifikasi publik dengan kode verifikasi.',
                },
                articles: {
                    label: 'Artikel Terbaru',
                    description: 'Publikasi teknis terkini dari blog.',
                },
            },
        },
    },
    en: {
        contentEditor: {
            groups: {
                nav: {
                    title: 'Navigation & Header',
                    description:
                        'Main menu labels, sub-brand, and the verification button in the navigation bar.',
                },
                hero: {
                    title: 'Hero',
                    description:
                        'Name, headline, and summary. Leave blank to use the profile data stored in the CMS.',
                },
                expertise: {
                    title: 'Engineering Pillars',
                    description:
                        'Heading, description, and 3D visualization loading text for the expertise section.',
                },
                projects: {
                    title: 'Featured Projects',
                    description: 'Heading, button labels, and the message shown before projects appear.',
                },
                credentials: {
                    title: 'Credentials',
                    description:
                        'Heading, description, button labels, and empty message for the certification section.',
                },
                articles: {
                    title: 'Latest Articles',
                    description:
                        'Heading, button labels, reading-time suffix, and empty message for the publication section.',
                },
                footer: {
                    title: 'Footer',
                    description: 'Short description and link labels at the bottom of the page.',
                },
            },
            fields: {
                nav_sub_label: 'Navbar Sub-brand',
                nav_home: 'Menu: Home',
                nav_about: 'Menu: About',
                nav_projects: 'Menu: Projects',
                nav_certificates: 'Menu: Certificates',
                nav_articles: 'Menu: Articles',
                nav_contact: 'Menu: Contact',
                nav_cta_verify: 'Credential Verification Button',
                nav_login: 'CMS Login Button',
                nav_dashboard: 'CMS Dashboard Button',
                nav_menu: 'Mobile Menu Button Label',
                hero_badge: 'Brand Badge',
                hero_name: 'Display Name',
                hero_headline: 'Headline',
                hero_bio_short: 'Short Summary',
                hero_availability_text: 'Availability Status Text',
                hero_cta_primary: 'Primary Button',
                hero_cta_secondary: 'Secondary Button',
                hero_cta_about: 'Profile Button',
                hero_cta_resume: 'Download CV Button',
                hero_social_github: 'GitHub Link Label',
                hero_social_linkedin: 'LinkedIn Link Label',
                expertise_eyebrow: 'Eyebrow Label',
                expertise_heading: 'Section Heading',
                expertise_description: 'Section Description',
                expertise_loading_text: '3D Loading Text',
                expertise_tech_labels: 'Tech Sphere Labels',
                expertise_tech_labels_hint:
                    'One technology name per line. The first ten lines form the 3D tech sphere.',
                expertise_disciplines: 'Engineering Pillars',
                expertise_disciplines_hint:
                    'Sequence numbers are generated automatically from the pillar order.',
                projects_eyebrow: 'Eyebrow Label',
                projects_heading: 'Section Heading',
                projects_view_all: 'All Projects Link',
                projects_cta_study: 'Read Case Study Button',
                projects_cta_demo: 'Open Demo Button',
                projects_cta_detail: 'Project Detail Button',
                projects_fallback_category: 'Fallback Category',
                projects_fallback_role: 'Fallback Role',
                projects_empty_state: 'Empty Message',
                credentials_eyebrow: 'Eyebrow Label',
                credentials_heading: 'Section Heading',
                credentials_description: 'Section Description',
                credentials_cta_verify: 'Check Code Button',
                credentials_cta_list: 'Certificate List Button',
                credentials_empty_state: 'Empty Message',
                articles_eyebrow: 'Eyebrow Label',
                articles_heading: 'Section Heading',
                articles_view_all: 'All Articles Link',
                articles_read_label: 'Read Article Button',
                articles_reading_suffix: 'Reading Time Suffix',
                articles_empty_state: 'Empty Message',
                footer_description: 'Footer Description',
                footer_link_about: 'About Link',
                footer_link_projects: 'Projects Link',
                footer_link_certificates: 'Certificates Link',
                footer_link_verify: 'Verification Link',
                footer_link_articles: 'Articles Link',
                footer_link_contact: 'Contact Link',
                footer_copyright: 'Copyright Text',
            },
            sections: {
                hero: {
                    label: 'Hero',
                    description: 'Primary identity, interactive portrait, and calls to action.',
                },
                expertise: {
                    label: 'Engineering Pillars',
                    description: 'Technical competencies with the 3D technology sphere.',
                },
                projects: {
                    label: 'Featured Projects',
                    description: 'Selected architecture and implementation case studies.',
                },
                credentials: {
                    label: 'Credentials',
                    description: 'Public certifications with verification codes.',
                },
                articles: {
                    label: 'Latest Articles',
                    description: 'Recent technical publications from the blog.',
                },
            },
        },
    },
};
