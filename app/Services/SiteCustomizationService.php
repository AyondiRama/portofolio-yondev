<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\PageCustomization;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Manages persisted layout order, section variants, 3D/motion parameters,
 * accent tokens, and editable copywriting across every public page.
 */
class SiteCustomizationService
{
    private const CACHE_KEY = 'ayondev.page_customizations.v2';

    /**
     * @var list<string>
     */
    public const PAGE_KEYS = [
        'global',
        'home',
        'about',
        'projects',
        'certificates',
        'verify',
        'blog',
        'contact',
    ];

    /**
     * Authoritative schema of available layout variants and column constraints per page section.
     *
     * @return array<string, array<string, array{
     *     layouts: array<string, array{id: string, en: string}>,
     *     columns: list<int>,
     *     supports_3d: bool
     * }>>
     */
    public function sectionSchemas(): array
    {
        return [
            'home' => [
                'hero' => [
                    'layouts' => [
                        'split-right-3d' => ['id' => 'Split Kanan Potret 3D', 'en' => 'Split Right 3D Portrait'],
                        'split-left-3d' => ['id' => 'Split Kiri Potret 3D', 'en' => 'Split Left 3D Portrait'],
                        'centered-3d' => ['id' => 'Terpusat dengan Stage 3D', 'en' => 'Centered 3D Stage'],
                        'minimal-editorial' => ['id' => 'Editorial Minimal (Tanpa Potret)', 'en' => 'Minimal Editorial (No Portrait)'],
                    ],
                    'columns' => [2, 1],
                    'supports_3d' => true,
                ],
                'expertise' => [
                    'layouts' => [
                        'sticky-3d-list' => ['id' => 'Sticky TechSphere 3D + Daftar Pilar', 'en' => 'Sticky 3D TechSphere + Pillar List'],
                        'grid-cards-3d' => ['id' => 'TechSphere Atas + Kartu Pilar', 'en' => 'Top TechSphere + Pillar Grid'],
                        'compact-list' => ['id' => 'Daftar Pilar Ringkas', 'en' => 'Compact Pillar List'],
                    ],
                    'columns' => [2, 3, 1],
                    'supports_3d' => true,
                ],
                'projects' => [
                    'layouts' => [
                        'editorial-spotlight' => ['id' => 'Sorotan Utama + Kartu Sekunder', 'en' => 'Editorial Spotlight + Grid'],
                        'cards-3d' => ['id' => 'Grid Kartu Interaktif 3D', 'en' => '3D Tilt Cards Grid'],
                        'cards-grid' => ['id' => 'Grid Kartu Standar', 'en' => 'Standard Cards Grid'],
                    ],
                    'columns' => [3, 2, 1],
                    'supports_3d' => true,
                ],
                'credentials' => [
                    'layouts' => [
                        'split-card' => ['id' => 'Kartu Split Verifikasi & Kisi 3D', 'en' => 'Split Verification Card + 3D Lattice'],
                        'centered-showcase' => ['id' => 'Banner Terpusat', 'en' => 'Centered Showcase Banner'],
                    ],
                    'columns' => [2, 1],
                    'supports_3d' => false,
                ],
                'articles' => [
                    'layouts' => [
                        'cards-grid' => ['id' => 'Grid Kartu Artikel', 'en' => 'Articles Card Grid'],
                        'featured-list' => ['id' => 'Daftar Editorial Berbaris', 'en' => 'Editorial Row List'],
                    ],
                    'columns' => [3, 2, 1],
                    'supports_3d' => false,
                ],
            ],
            'about' => [
                'profile_header' => [
                    'layouts' => [
                        'horizontal-split' => ['id' => 'Header Profil Horizontal', 'en' => 'Horizontal Profile Header'],
                        'centered-card' => ['id' => 'Kartu Profil Terpusat', 'en' => 'Centered Profile Card'],
                    ],
                    'columns' => [2, 1],
                    'supports_3d' => false,
                ],
                'skills' => [
                    'layouts' => [
                        'grid-cards' => ['id' => 'Grid Kartu Kemahiran', 'en' => 'Skill Category Cards'],
                        'compact-bars' => ['id' => 'Daftar Bar Kemahiran Ringkas', 'en' => 'Compact Skill Bars'],
                    ],
                    'columns' => [3, 2, 1],
                    'supports_3d' => false,
                ],
                'career' => [
                    'layouts' => [
                        'tabbed-timeline' => ['id' => 'Tab Pengalaman & Edukasi', 'en' => 'Tabbed Timeline'],
                        'split-columns' => ['id' => 'Dua Kolom Paralel', 'en' => 'Side-by-Side Columns'],
                    ],
                    'columns' => [1, 2],
                    'supports_3d' => false,
                ],
                'achievements' => [
                    'layouts' => [
                        'grid-cards' => ['id' => 'Grid Kartu Prestasi', 'en' => 'Achievements Grid'],
                        'list-rows' => ['id' => 'Daftar Baris Prestasi', 'en' => 'Achievements List'],
                    ],
                    'columns' => [2, 3, 1],
                    'supports_3d' => false,
                ],
            ],
            'projects' => [
                'header' => [
                    'layouts' => [
                        'left-aligned' => ['id' => 'Rata Kiri Editorial', 'en' => 'Left-Aligned Editorial'],
                        'centered' => ['id' => 'Rata Tengah Terpusat', 'en' => 'Centered Header'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'filters' => [
                    'layouts' => [
                        'bar' => ['id' => 'Bilah Pencarian & Filter', 'en' => 'Inline Search & Filter Bar'],
                        'stacked' => ['id' => 'Pencarian & Filter Bertumpuk', 'en' => 'Stacked Search & Chips'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'grid' => [
                    'layouts' => [
                        'cards-3d' => ['id' => 'Grid Kartu 3D Interaktif', 'en' => 'Interactive 3D Tilt Grid'],
                        'cards-grid' => ['id' => 'Grid Kartu Bersih', 'en' => 'Clean Cards Grid'],
                        'spotlight-rows' => ['id' => 'Daftar Baris Studi Kasus', 'en' => 'Case Study Row List'],
                    ],
                    'columns' => [3, 2, 1],
                    'supports_3d' => true,
                ],
            ],
            'certificates' => [
                'header' => [
                    'layouts' => [
                        'left-aligned' => ['id' => 'Rata Kiri Editorial', 'en' => 'Left-Aligned Editorial'],
                        'centered' => ['id' => 'Rata Tengah Terpusat', 'en' => 'Centered Header'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'grid' => [
                    'layouts' => [
                        'cards-grid' => ['id' => 'Grid Kartu Sertifikat', 'en' => 'Certificate Cards Grid'],
                        'cards-3d' => ['id' => 'Grid Kartu Sentuh 3D', 'en' => 'Interactive 3D Cards Grid'],
                        'compact-list' => ['id' => 'Daftar Sertifikat Ringkas', 'en' => 'Compact Certificate List'],
                    ],
                    'columns' => [3, 2, 1],
                    'supports_3d' => true,
                ],
            ],
            'verify' => [
                'header' => [
                    'layouts' => [
                        'centered' => ['id' => 'Rata Tengah Fokus', 'en' => 'Centered Header'],
                        'left-aligned' => ['id' => 'Rata Kiri Editorial', 'en' => 'Left-Aligned Header'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'lookup' => [
                    'layouts' => [
                        'focused-card' => ['id' => 'Kartu Verifikasi Terpusat', 'en' => 'Focused Verification Card'],
                        'split-guide' => ['id' => 'Split Formulir & Kode Sampel', 'en' => 'Split Form & Sample Sidebar'],
                    ],
                    'columns' => [1, 2],
                    'supports_3d' => false,
                ],
            ],
            'blog' => [
                'header' => [
                    'layouts' => [
                        'left-aligned' => ['id' => 'Rata Kiri Editorial', 'en' => 'Left-Aligned Editorial'],
                        'centered' => ['id' => 'Rata Tengah Terpusat', 'en' => 'Centered Header'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'filters' => [
                    'layouts' => [
                        'bar' => ['id' => 'Panel Pencarian & Topik', 'en' => 'Unified Filter Panel'],
                        'stacked' => ['id' => 'Pencarian & Topik Bertumpuk', 'en' => 'Stacked Filter Controls'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'grid' => [
                    'layouts' => [
                        'cards-grid' => ['id' => 'Grid Kartu Artikel', 'en' => 'Article Cards Grid'],
                        'cards-3d' => ['id' => 'Grid Kartu 3D Interaktif', 'en' => 'Interactive 3D Article Cards'],
                        'editorial-rows' => ['id' => 'Daftar Artikel Berbaris', 'en' => 'Editorial List Rows'],
                    ],
                    'columns' => [3, 2, 1],
                    'supports_3d' => true,
                ],
            ],
            'contact' => [
                'header' => [
                    'layouts' => [
                        'left-aligned' => ['id' => 'Rata Kiri Editorial', 'en' => 'Left-Aligned Editorial'],
                        'centered' => ['id' => 'Rata Tengah Terpusat', 'en' => 'Centered Header'],
                    ],
                    'columns' => [1],
                    'supports_3d' => false,
                ],
                'contact_split' => [
                    'layouts' => [
                        'split-left-info' => ['id' => 'Info Kiri + Formulir Kanan', 'en' => 'Left Details + Right Form'],
                        'split-right-info' => ['id' => 'Formulir Kiri + Info Kanan', 'en' => 'Left Form + Right Details'],
                        'stacked' => ['id' => 'Bertumpuk Vertikal', 'en' => 'Stacked Vertical Layout'],
                    ],
                    'columns' => [2, 1],
                    'supports_3d' => false,
                ],
            ],
        ];
    }

    /**
     * Default configuration for global chrome, 3D/motion behavior, layouts, and copy.
     *
     * @return array<string, array{
     *     is_customized: bool,
     *     sections: array<int, array<string, mixed>>,
     *     content: array<string, mixed>,
     *     theme_config: array<string, mixed>
     * }>
     */
    public function defaults(): array
    {
        return [
            'global' => [
                'is_customized' => false,
                'sections' => [],
                'theme_config' => [
                    'accent_preset' => 'cobalt',
                    'enable_3d' => true,
                    'enable_3d_mobile' => true,
                    'bloom_intensity' => 0.85,
                    'motion_level' => 'cinematic',
                    'smooth_scroll' => true,
                    'border_radius' => 'studio',
                ],
                'content' => [
                    'brand_name' => 'AYONDEV',
                    'brand_subtitle' => 'Full Stack Developer',
                    'header_cta_label' => 'Verifikasi Kredensial',
                    'login_cta_label' => 'Masuk CMS',
                    'dashboard_cta_label' => 'Dashboard CMS',
                    'menu_label' => 'Menu',
                    'footer_title' => 'AYONDEV Portofolio',
                    'footer_tagline' => 'Proyek perangkat lunak, desain UI/UX, dan verifikasi kredensial publik oleh Muhammad Ayondi Ramadhan.',
                    'footer_copyright' => 'AYONDEV',
                    'nav_items' => [
                        ['id' => 'home', 'label' => 'Beranda', 'label_en' => 'Home', 'href' => '/', 'visible' => true],
                        ['id' => 'about', 'label' => 'Tentang', 'label_en' => 'About', 'href' => '/about', 'visible' => true],
                        ['id' => 'projects', 'label' => 'Proyek', 'label_en' => 'Projects', 'href' => '/projects', 'visible' => true],
                        ['id' => 'certificates', 'label' => 'Sertifikat', 'label_en' => 'Certificates', 'href' => '/certificates', 'visible' => true],
                        ['id' => 'blog', 'label' => 'Artikel', 'label_en' => 'Articles', 'href' => '/blog', 'visible' => true],
                        ['id' => 'contact', 'label' => 'Kontak', 'label_en' => 'Contact', 'href' => '/contact', 'visible' => true],
                    ],
                    'en' => [
                        'brand_name' => 'AYONDEV',
                        'brand_subtitle' => 'Full Stack Developer',
                        'header_cta_label' => 'Verify Credentials',
                        'login_cta_label' => 'CMS Login',
                        'dashboard_cta_label' => 'CMS Dashboard',
                        'menu_label' => 'Menu',
                        'footer_title' => 'AYONDEV Portfolio',
                        'footer_tagline' => 'Software engineering works, system architecture case studies, and public credential verification by Muhammad Ayondi Ramadhan.',
                        'footer_copyright' => 'AYONDEV',
                    ],
                ],
            ],
            'home' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    [
                        'id' => 'hero',
                        'label' => 'Hero Identitas & Potret 3D',
                        'layout' => 'split-right-3d',
                        'columns' => 2,
                        'visible' => true,
                    ],
                    [
                        'id' => 'expertise',
                        'label' => 'Pilar Rekayasa & TechSphere 3D',
                        'layout' => 'sticky-3d-list',
                        'columns' => 2,
                        'visible' => true,
                    ],
                    [
                        'id' => 'projects',
                        'label' => 'Studi Kasus Proyek Terpilih',
                        'layout' => 'editorial-spotlight',
                        'columns' => 3,
                        'visible' => true,
                    ],
                    [
                        'id' => 'credentials',
                        'label' => 'Sertifikat dan Dokumentasi',
                        'layout' => 'split-card',
                        'columns' => 2,
                        'visible' => true,
                    ],
                    [
                        'id' => 'articles',
                        'label' => 'Artikel Teknis & Catatan Proyek',
                        'layout' => 'cards-grid',
                        'columns' => 3,
                        'visible' => true,
                    ],
                ],
                'content' => [
                    'hero_status_open' => 'Terbuka untuk kolaborasi pengembangan aplikasi dan desain UI/UX',
                    'hero_status_busy' => 'Sedang fokus pada proyek dan studi yang sedang berjalan',
                    'hero_kicker' => 'Full Stack Developer & UI/UX Enthusiast',
                    'hero_title' => 'Muhammad Ayondi',
                    'hero_title_highlight' => 'Ramadhan',
                    'hero_bio' => 'Full Stack Developer dan UI/UX Enthusiast yang menghubungkan eksekusi teknis IT dengan solusi bisnis yang berpusat pada pengguna.',
                    'hero_primary_cta' => 'Lihat Studi Kasus Proyek',
                    'hero_secondary_cta' => 'Hubungi Saya',
                    'hero_profile_cta' => 'Profil & Riwayat',
                    'hero_resume_cta' => 'Unduh CV',
                    'hero_3d_hint' => 'Geser kursor atau sentuh potret untuk perspektif 3D. Ketuk untuk detail identitas.',
                    'expertise_kicker' => 'Kompetensi Teknis',
                    'expertise_title' => 'Pilar Kompetensi',
                    'expertise_subtitle' => 'Kombinasi pengembangan aplikasi web, desain antarmuka, dukungan IT, dan infrastruktur untuk membangun solusi digital yang praktis.',
                    'tech_labels' => [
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
                    'disciplines' => [
                        [
                            'code' => '01',
                            'title' => 'Pengembangan Web Full-Stack',
                            'description' => 'Membangun aplikasi Laravel dan React dengan antarmuka Tailwind CSS yang responsif, dari perancangan basis data hingga rilis.',
                        ],
                        [
                            'code' => '02',
                            'title' => 'UI/UX & Desain Produk',
                            'description' => 'Riset pengguna, wireframe, dan prototipe Figma yang menghubungkan kebutuhan bisnis dengan pengalaman pengguna.',
                        ],
                        [
                            'code' => '03',
                            'title' => 'Dukungan IT & Hardware',
                            'description' => 'Diagnosis dan perbaikan perangkat keras maupun perangkat lunak, instalasi sistem operasi, serta pendampingan pengguna.',
                        ],
                        [
                            'code' => '04',
                            'title' => 'Infrastruktur & Virtualisasi',
                            'description' => 'Pengelolaan server Linux, virtual machine Proxmox, konfigurasi jaringan Netplan, dan load balancing.',
                        ],
                        [
                            'code' => '05',
                            'title' => 'Aplikasi Mobile & IoT',
                            'description' => 'Pengembangan aplikasi Android dasar dengan MIT App Inventor serta pengenalan konsep IoT untuk kebutuhan edukasi.',
                        ],
                        [
                            'code' => '06',
                            'title' => 'Kolaborasi & Komunikasi Teknis',
                            'description' => 'Mentoring, workshop, dan promosi kegiatan teknologi untuk komunitas sekolah dan kampus.',
                        ],
                    ],
                    'projects_kicker' => 'Karya Terpilih',
                    'projects_title' => 'Proyek Pilihan & Studi Kasus',
                    'projects_link_label' => 'Semua Proyek',
                    'projects_empty_text' => 'Belum ada proyek unggulan yang dipublikasikan saat ini.',
                    'credentials_kicker' => 'Dokumen Sumber',
                    'credentials_title' => 'Sertifikat dan Dokumentasi',
                    'credentials_subtitle' => 'Arsip menampilkan berkas sertifikat dan foto dokumentasi asli. Portal verifikasi memeriksa catatan yang diterbitkan di situs ini.',
                    'credentials_primary_cta' => 'Buka Portal Verifikasi',
                    'credentials_secondary_cta' => 'Lihat Semua Berkas',
                    'articles_kicker' => 'Publikasi Teknis',
                    'articles_title' => 'Artikel Teknis & Catatan Proyek',
                    'articles_link_label' => 'Semua Artikel',
                    'articles_empty_text' => 'Belum ada artikel yang dipublikasikan.',
                    'en' => [
                        'hero_status_open' => 'Open to app development and UI/UX design collaboration',
                        'hero_status_busy' => 'Currently focused on ongoing projects and studies',
                        'hero_kicker' => 'Full Stack Developer & UI/UX Enthusiast',
                        'hero_title' => 'Muhammad Ayondi',
                        'hero_title_highlight' => 'Ramadhan',
                        'hero_bio' => 'Full Stack Developer and UI/UX enthusiast connecting technical IT execution with user-centered business solutions.',
                        'hero_primary_cta' => 'View Project Case Studies',
                        'hero_secondary_cta' => 'Contact Me',
                        'hero_profile_cta' => 'Profile & Background',
                        'hero_resume_cta' => 'Download CV',
                        'hero_3d_hint' => 'Move pointer or touch portrait for 3D perspective. Tap for identity details.',
                        'expertise_kicker' => 'Technical Competencies',
                        'expertise_title' => 'System Engineering Pillars',
                        'expertise_subtitle' => 'A mix of web development, interface design, IT support, and infrastructure skills for practical digital solutions.',
                        'projects_kicker' => 'Selected Work',
                        'projects_title' => 'Selected Projects & Case Studies',
                        'projects_link_label' => 'All Projects',
                        'projects_empty_text' => 'No featured projects have been published yet.',
                        'credentials_kicker' => 'Source Documents',
                        'credentials_title' => 'Certificates and Documentation',
                        'credentials_subtitle' => 'The archive shows original certificate files and documentation photos. The verification portal checks records published on this site.',
                        'credentials_primary_cta' => 'Open Verification Portal',
                        'credentials_secondary_cta' => 'View All Files',
                        'articles_kicker' => 'Technical Publications',
                        'articles_title' => 'Technical Articles & Project Notes',
                        'articles_link_label' => 'All Articles',
                        'articles_empty_text' => 'No articles have been published yet.',
                    ],
                ],
            ],
            'about' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    ['id' => 'profile_header', 'label' => 'Header Profil & Ringkasan', 'layout' => 'horizontal-split', 'columns' => 2, 'visible' => true],
                    ['id' => 'skills', 'label' => 'Keahlian & Teknologi', 'layout' => 'grid-cards', 'columns' => 3, 'visible' => true],
                    ['id' => 'career', 'label' => 'Perjalanan Karier & Edukasi', 'layout' => 'tabbed-timeline', 'columns' => 1, 'visible' => true],
                    ['id' => 'achievements', 'label' => 'Prestasi & Kontribusi', 'layout' => 'grid-cards', 'columns' => 2, 'visible' => true],
                ],
                'content' => [
                    'brand_badge' => 'AYONDEV',
                    'available_badge' => 'Tersedia untuk Konsultasi',
                    'cv_button_label' => 'Unduh Curriculum Vitae (PDF)',
                    'skills_title' => 'Keahlian & Teknologi',
                    'skills_subtitle' => 'Daftar teknologi dan keahlian yang tercatat pada pengalaman dan proyek.',
                    'career_title' => 'Perjalanan Karier & Edukasi',
                    'career_subtitle' => 'Rekam jejak pengalaman profesional dan latar belakang akademis.',
                    'experience_tab_label' => 'Pengalaman Kerja',
                    'education_tab_label' => 'Pendidikan',
                    'achievements_kicker' => 'Pencapaian & Rekognisi',
                    'achievements_title' => 'Prestasi & Kontribusi',
                    'achievements_subtitle' => 'Kompetisi, kegiatan kampus, dan kontribusi yang tercatat dalam riwayat.',
                    'en' => [
                        'brand_badge' => 'AYONDEV',
                        'available_badge' => 'Available for Consulting',
                        'cv_button_label' => 'Download Curriculum Vitae (PDF)',
                        'skills_title' => 'Skills & Technologies',
                        'skills_subtitle' => 'Technologies and skills listed in the experience and project records.',
                        'career_title' => 'Career & Education Journey',
                        'career_subtitle' => 'Professional experience timeline and academic background.',
                        'experience_tab_label' => 'Work Experience',
                        'education_tab_label' => 'Education',
                        'achievements_kicker' => 'Awards & Recognition',
                        'achievements_title' => 'Achievements & Contributions',
                        'achievements_subtitle' => 'Competitions, campus activities, and contributions listed in the history.',
                    ],
                ],
            ],
            'projects' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    ['id' => 'header', 'label' => 'Tajuk Katalog Proyek', 'layout' => 'left-aligned', 'columns' => 1, 'visible' => true],
                    ['id' => 'filters', 'label' => 'Pencarian & Filter Kategori', 'layout' => 'bar', 'columns' => 1, 'visible' => true],
                    ['id' => 'grid', 'label' => 'Daftar Proyek & Studi Kasus', 'layout' => 'cards-3d', 'columns' => 3, 'visible' => true],
                ],
                'content' => [
                    'kicker' => 'Katalog Perangkat Lunak',
                    'title' => 'Proyek Rekayasa & Studi Kasus',
                    'subtitle' => 'Aplikasi web full-stack, desain UI/UX, dan sistem informasi untuk kebutuhan sekolah, komunitas, dan bisnis.',
                    'search_placeholder' => 'Cari proyek atau teknologi...',
                    'all_filter_label' => 'Semua',
                    'cta_label' => 'Lihat Studi Kasus',
                    'en' => [
                        'kicker' => 'Software Catalog',
                        'title' => 'Engineering Projects & Case Studies',
                        'subtitle' => 'Full-stack web applications, UI/UX design, and information systems for schools, communities, and businesses.',
                        'search_placeholder' => 'Search projects or technologies...',
                        'all_filter_label' => 'All',
                        'cta_label' => 'View Case Study',
                    ],
                ],
            ],
            'certificates' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    ['id' => 'header', 'label' => 'Arsip Sertifikat dan Dokumentasi', 'layout' => 'left-aligned', 'columns' => 1, 'visible' => true],
                    ['id' => 'grid', 'label' => 'Berkas Asli Portofolio', 'layout' => 'cards-grid', 'columns' => 3, 'visible' => true],
                ],
                'content' => [
                    'kicker' => 'Arsip Berkas Asli',
                    'title' => 'Sertifikat dan Dokumentasi',
                    'subtitle' => 'Arsip ini memuat semua sertifikat dan foto yang tersedia di folder sumber portofolio. Judul dan keterangan disesuaikan dengan isi dokumen dan CV.',
                    'verify_button_label' => 'Verifikasi',
                    'qr_button_label' => 'Kode & Tautan',
                    'en' => [
                        'kicker' => 'Original File Archive',
                        'title' => 'Certificates and Documentation',
                        'subtitle' => 'This archive contains all certificates and photos in the portfolio source folder. Titles and descriptions follow the documents and CV.',
                        'verify_button_label' => 'Verify',
                        'qr_button_label' => 'Code & Link',
                    ],
                ],
            ],
            'verify' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    ['id' => 'header', 'label' => 'Tajuk Portal Verifikasi', 'layout' => 'centered', 'columns' => 1, 'visible' => true],
                    ['id' => 'lookup', 'label' => 'Formulir Pencarian Kode', 'layout' => 'focused-card', 'columns' => 1, 'visible' => true],
                ],
                'content' => [
                    'kicker' => 'Portal Verifikasi Kredensial Publik',
                    'title' => 'Periksa Keaslian Sertifikat',
                    'subtitle' => 'Masukkan kode verifikasi yang tertera pada dokumen sertifikat atau hasil pemindaian QR Code.',
                    'input_label' => 'Kode Verifikasi Sertifikat',
                    'input_placeholder' => 'Contoh: CERT-AWS-2026-001',
                    'submit_label' => 'Verifikasi Sekarang',
                    'en' => [
                        'kicker' => 'Public Verification Portal',
                        'title' => 'Verify Certificate Authenticity',
                        'subtitle' => 'Enter the verification code printed on a credential or scanned from its QR code.',
                        'input_label' => 'Certificate Verification Code',
                        'input_placeholder' => 'Example: CERT-AWS-2026-001',
                        'submit_label' => 'Verify Now',
                    ],
                ],
            ],
            'blog' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    ['id' => 'header', 'label' => 'Tajuk Publikasi Teknis', 'layout' => 'left-aligned', 'columns' => 1, 'visible' => true],
                    ['id' => 'filters', 'label' => 'Pencarian, Kategori & Topik', 'layout' => 'bar', 'columns' => 1, 'visible' => true],
                    ['id' => 'grid', 'label' => 'Daftar Artikel Teknis', 'layout' => 'cards-grid', 'columns' => 3, 'visible' => true],
                ],
                'content' => [
                    'kicker' => 'Publikasi & Analisis',
                    'title' => 'Artikel & Catatan Teknis',
                    'subtitle' => 'Catatan pengembangan web Laravel, desain UI/UX, dukungan IT, dan pembelajaran berbasis proyek.',
                    'search_placeholder' => 'Cari artikel...',
                    'all_filter_label' => 'Semua',
                    'cta_label' => 'Baca Artikel',
                    'en' => [
                        'kicker' => 'Publications & Notes',
                        'title' => 'Technical Articles & Project Notes',
                        'subtitle' => 'Notes on Laravel web development, UI/UX design, IT support, and project-based learning.',
                        'search_placeholder' => 'Search articles...',
                        'all_filter_label' => 'All',
                        'cta_label' => 'Read Article',
                    ],
                ],
            ],
            'contact' => [
                'is_customized' => false,
                'theme_config' => [],
                'sections' => [
                    ['id' => 'header', 'label' => 'Tajuk Halaman Kontak', 'layout' => 'left-aligned', 'columns' => 1, 'visible' => true],
                    ['id' => 'contact_split', 'label' => 'Info Kontak & Formulir Pesan', 'layout' => 'split-left-info', 'columns' => 2, 'visible' => true],
                ],
                'content' => [
                    'kicker' => 'Kanal Komunikasi',
                    'title' => 'Hubungi Saya',
                    'subtitle' => 'Ingin mendiskusikan pengembangan aplikasi, desain UI/UX, atau dukungan IT? Kirimkan pesan melalui formulir berikut.',
                    'timezone_title' => 'Indonesia (WIB / UTC+7)',
                    'timezone_desc' => 'Terbuka untuk kolaborasi jarak jauh lintas zona waktu.',
                    'service_title' => 'Pengembangan Web & UI/UX',
                    'service_desc' => 'Aplikasi Laravel & React, desain antarmuka Figma, dan dukungan IT.',
                    'security_title' => 'Proteksi Formulir',
                    'security_desc' => 'Pengiriman pesan dilindungi token CSRF serta pembatasan laju permintaan di server untuk mencegah spam.',
                    'submit_label' => 'Kirim Pesan',
                    'en' => [
                        'kicker' => 'Communication Channel',
                        'title' => 'Get in Touch',
                        'subtitle' => 'Looking to discuss system architecture, code audits, or full-stack collaboration? Send a message via the form below.',
                        'timezone_title' => 'Indonesia (WIB / UTC+7)',
                        'timezone_desc' => 'Open to remote collaboration across time zones.',
                        'service_title' => 'Web Development & UI/UX',
                        'service_desc' => 'Laravel & React applications, Figma interface design, and IT support.',
                        'security_title' => 'Form Protection',
                        'security_desc' => 'Messages are protected by server-side CSRF verification and request rate limiting.',
                        'submit_label' => 'Send Message',
                    ],
                ],
            ],
        ];
    }

    /**
     * Resolve all customizations merged with authoritative defaults.
     *
     * @return array<string, array{
     *     is_customized: bool,
     *     sections: array<int, array<string, mixed>>,
     *     content: array<string, mixed>,
     *     theme_config: array<string, mixed>
     * }>
     */
    public function all(): array
    {
        return Cache::remember(self::CACHE_KEY, 3600, function (): array {
            $defaults = $this->defaults();

            if (! Schema::hasTable('page_customizations')) {
                return $defaults;
            }

            $rows = PageCustomization::query()->get()->keyBy('page_key');

            foreach (self::PAGE_KEYS as $key) {
                $row = $rows->get($key);
                if (! $row) {
                    continue;
                }

                $defaults[$key]['is_customized'] = true;

                if (is_array($row->sections) && $row->sections !== []) {
                    $defaults[$key]['sections'] = $this->mergeSections(
                        $defaults[$key]['sections'],
                        $row->sections,
                        $key
                    );
                }

                if (is_array($row->content) && $row->content !== []) {
                    $defaults[$key]['content'] = $this->mergeContent(
                        $defaults[$key]['content'],
                        $row->content
                    );
                }

                if (is_array($row->theme_config) && $row->theme_config !== []) {
                    $defaults[$key]['theme_config'] = array_merge(
                        $defaults[$key]['theme_config'],
                        $row->theme_config
                    );
                }
            }

            return $defaults;
        });
    }

    /**
     * Save updates for one or more page keys inside an atomic transaction.
     *
     * @param  array<string, array{
     *     sections?: array<int, array<string, mixed>>,
     *     content?: array<string, mixed>,
     *     theme_config?: array<string, mixed>
     * }>  $pages
     */
    public function updatePages(array $pages, ?int $userId = null): void
    {
        $defaults = $this->defaults();

        DB::transaction(function () use ($pages, $defaults, $userId): void {
            foreach ($pages as $pageKey => $payload) {
                if (! array_key_exists($pageKey, $defaults)) {
                    continue;
                }

                $existing = PageCustomization::query()->where('page_key', $pageKey)->first();

                $sections = array_key_exists('sections', $payload) && is_array($payload['sections'])
                    ? $this->mergeSections($defaults[$pageKey]['sections'], $payload['sections'], (string) $pageKey)
                    : ($existing?->sections ?? $defaults[$pageKey]['sections']);

                $content = array_key_exists('content', $payload) && is_array($payload['content'])
                    ? $this->mergeContent($existing?->content ?? $defaults[$pageKey]['content'], $payload['content'], $defaults[$pageKey]['content'])
                    : ($existing?->content ?? $defaults[$pageKey]['content']);

                $themeConfig = array_key_exists('theme_config', $payload) && is_array($payload['theme_config'])
                    ? array_merge($defaults[$pageKey]['theme_config'], $existing?->theme_config ?? [], $payload['theme_config'])
                    : ($existing?->theme_config ?? $defaults[$pageKey]['theme_config']);

                PageCustomization::updateOrCreate(
                    ['page_key' => $pageKey],
                    [
                        'sections' => $sections,
                        'content' => $content,
                        'theme_config' => $themeConfig,
                        'updated_by' => $userId,
                    ]
                );
            }
        });

        $this->flush();
    }

    /**
     * Reset a specific page key or all pages back to defaults.
     */
    public function reset(?string $pageKey = null): void
    {
        if ($pageKey !== null && in_array($pageKey, self::PAGE_KEYS, true)) {
            PageCustomization::query()->where('page_key', $pageKey)->delete();
        } else {
            PageCustomization::query()->delete();
        }

        $this->flush();
    }

    public function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * Preserve section order from submitted payload while validating against known schemas.
     *
     * @param  array<int, array<string, mixed>>  $defaultSections
     * @param  array<int, array<string, mixed>>  $storedSections
     * @return array<int, array<string, mixed>>
     */
    private function mergeSections(array $defaultSections, array $storedSections, string $pageKey): array
    {
        $schemas = $this->sectionSchemas()[$pageKey] ?? [];
        $byId = [];
        foreach ($defaultSections as $section) {
            $byId[(string) $section['id']] = $section;
        }

        $merged = [];
        $seen = [];

        foreach ($storedSections as $item) {
            if (! is_array($item) || ! isset($item['id'])) {
                continue;
            }

            $id = (string) $item['id'];
            if (! isset($byId[$id]) || isset($seen[$id])) {
                continue;
            }

            $seen[$id] = true;
            $base = $byId[$id];
            $allowedLayouts = isset($schemas[$id]['layouts']) ? array_keys($schemas[$id]['layouts']) : null;
            $rawLayout = is_string($item['layout'] ?? null) ? $item['layout'] : (string) $base['layout'];
            $layout = ($allowedLayouts === null || in_array($rawLayout, $allowedLayouts, true))
                ? $rawLayout
                : (string) $base['layout'];

            $allowedColumns = $schemas[$id]['columns'] ?? [1, 2, 3];
            $rawColumns = isset($item['columns']) ? (int) $item['columns'] : (int) ($base['columns'] ?? 1);
            $columns = in_array($rawColumns, $allowedColumns, true) ? $rawColumns : (int) ($base['columns'] ?? 1);

            $merged[] = [
                'id' => $id,
                'label' => is_string($item['label'] ?? null) && $item['label'] !== '' ? $item['label'] : $base['label'],
                'layout' => $layout,
                'columns' => $columns,
                'visible' => array_key_exists('visible', $item) ? (bool) $item['visible'] : (bool) ($base['visible'] ?? true),
            ];
        }

        foreach ($defaultSections as $section) {
            $id = (string) $section['id'];
            if (! isset($seen[$id])) {
                $merged[] = $section;
            }
        }

        return $merged;
    }

    /**
     * Merge content strings, indexed arrays, and associative EN overrides against defaults.
     *
     * @param  array<string, mixed>  $baseContent
     * @param  array<string, mixed>  $storedContent
     * @param  array<string, mixed>|null  $schemaDefaults
     * @return array<string, mixed>
     */
    private function mergeContent(array $baseContent, array $storedContent, ?array $schemaDefaults = null): array
    {
        $schema = $schemaDefaults ?? $baseContent;
        $result = $baseContent;

        foreach ($storedContent as $key => $value) {
            if (! array_key_exists($key, $schema)) {
                continue;
            }

            if ($key === 'en' && is_array($value) && is_array($schema['en'] ?? null)) {
                $existingEn = is_array($baseContent['en'] ?? null) ? $baseContent['en'] : $schema['en'];
                $mergedEn = $existingEn;
                foreach ($value as $enKey => $enValue) {
                    if (array_key_exists($enKey, $schema['en']) && is_string($enValue)) {
                        $mergedEn[$enKey] = $enValue;
                    }
                }
                $result['en'] = $mergedEn;

                continue;
            }

            if (is_array($schema[$key]) && is_array($value)) {
                $result[$key] = $value !== [] ? array_values($value) : $schema[$key];
            } elseif (is_string($value)) {
                $result[$key] = $value;
            }
        }

        return $result;
    }
}
