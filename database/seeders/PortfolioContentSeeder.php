<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\Article;
use App\Models\Category;
use App\Models\Certificate;
use App\Models\Education;
use App\Models\Experience;
use App\Models\GitHubRepository;
use App\Models\Project;
use App\Models\Skill;
use App\Models\SkillCategory;
use App\Models\SocialLink;
use App\Models\Tag;
use App\Models\Technology;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Database\Seeder;

/**
 * Portfolio content for Muhammad Ayondi Ramadhan, taken from the attached CV.
 *
 * Content is written once in Indonesian; English is generated automatically by
 * the public content localizer, so no translated columns are seeded here.
 */
class PortfolioContentSeeder extends Seeder
{
    public function run(): void
    {
        $adminEmail = strtolower(trim((string) config('app.admin.email')));
        $admin = User::query()->where('email', $adminEmail)->firstOrFail();

        $this->clearPortfolioContent();

        $profile = $this->seedProfile($admin);
        $this->seedSocialLinks($profile);
        $this->seedEducations();
        $this->seedExperiences();

        $categories = $this->seedCategories();
        $technologies = $this->seedTechnologies();

        $this->seedSkills();
        $this->seedProjects($categories, $technologies);
        $this->call(SystemAnalysisProjectSeeder::class);
        $this->seedCertificates();
        $this->seedArticles($admin);
        $this->seedAchievements();
    }

    private function clearPortfolioContent(): void
    {
        Article::query()->each(fn (Article $article) => $article->tags()->detach());
        Article::query()->delete();

        Project::query()->each(fn (Project $project) => $project->technologies()->detach());
        Project::query()->delete();

        Certificate::query()->delete();
        Achievement::query()->delete();
        Experience::query()->delete();
        Education::query()->delete();

        Skill::query()->delete();
        SkillCategory::query()->delete();

        Tag::query()->delete();
        Category::query()->delete();
        Technology::query()->delete();
        GitHubRepository::query()->delete();
        SocialLink::query()->delete();
    }

    private function seedProfile(User $admin): UserProfile
    {
        return UserProfile::updateOrCreate(
            ['user_id' => $admin->id],
            [
                'headline' => 'Full Stack Developer & UI/UX Enthusiast',
                'bio_short' => 'Full Stack Developer dan UI/UX Enthusiast yang menghubungkan eksekusi teknis IT dengan solusi bisnis yang berpusat pada pengguna.',
                'bio_full' => "Saya Muhammad Ayondi Ramadhan, alumni SMK Telkom Sidoarjo yang terlibat di dunia IT sejak sekolah menengah, mulai dari pengelolaan proyek Android dengan MIT App Inventor hingga pengembangan aplikasi web full-stack.\n\nDi SMK Telkom Sidoarjo saya menekuni Teknik Jaringan Akses Telekomunikasi dan menerima rekomendasi dari YPT (Telkom Education Foundation) sebagai siswa berprestasi. Selama sekolah saya meraih Juara 1 Game Developer di Universitas Nahdlatul Ulama Sidoarjo, Juara 1 Desain Pemrograman Web di Universitas Muhammadiyah Sidoarjo, serta beberapa prestasi UI/UX dan ide bisnis lainnya.\n\nSaat ini saya menempuh studi Rekayasa Perangkat Lunak di Universitas Telkom Surabaya, aktif sebagai staf riset dan teknologi Himpunan Mahasiswa Software Engineering, dan menjadi Lead Software Engineer untuk proyek GrandPix pada ajang SEFEST 2025. Saya juga berpengalaman magang sebagai IT Support di PT Wowrack Indonesia serta menjadi mentor di Aras ITC dan Weza Group.",
                'avatar_path' => '/images/ayondev.jpeg',
                'resume_path' => 'resumes/CV_Muhammad_Ayondi_Ramadhan_ATS.pdf',
                'location' => 'Surabaya, Jawa Timur, Indonesia',
                'contact_email' => 'ayondi.kerja@gmail.com',
                'phone' => '+6281353502244',
                'is_available_for_hire' => true,
                'years_of_experience' => 5,
            ],
        );
    }

    private function seedSocialLinks(UserProfile $profile): void
    {
        SocialLink::updateOrCreate(
            ['user_profile_id' => $profile->id, 'platform' => 'GitHub'],
            [
                'url' => 'https://github.com/AyondiRama',
                'icon_name' => 'github',
                'sort_order' => 1,
                'is_visible' => true,
            ],
        );

        SocialLink::updateOrCreate(
            ['user_profile_id' => $profile->id, 'platform' => 'LinkedIn'],
            [
                'url' => 'https://www.linkedin.com/in/muhammadayondiramadhan',
                'icon_name' => 'linkedin',
                'sort_order' => 2,
                'is_visible' => true,
            ],
        );
    }

    private function seedEducations(): void
    {
        Education::create([
            'institution' => 'Universitas Telkom Surabaya',
            'degree' => 'S1',
            'field_of_study' => 'Rekayasa Perangkat Lunak',
            'grade' => null,
            'start_date' => '2024-08-01',
            'end_date' => null,
            'is_current' => true,
            'description' => 'Fokus kuliah saya adalah melakukan penelitian bersama dosen dan membangun proyek berbasis teknologi informasi. Saya juga aktif dalam beberapa organisasi kemahasiswaan, terutama di bidang riset dan pengembangan teknologi.',
            'sort_order' => 1,
        ]);

        Education::create([
            'institution' => 'SMK Telkom Sidoarjo',
            'degree' => 'SMK',
            'field_of_study' => 'Informatika',
            'grade' => null,
            'start_date' => '2021-06-01',
            'end_date' => '2024-05-01',
            'is_current' => false,
            'description' => 'Menjadi siswa berprestasi dan mendapatkan penghargaan Skomda Juara. CV mencatat rekomendasi dari YPT (Telkom Education Foundation) sebagai siswa berprestasi. Saya mempelajari Teknik Jaringan Akses Telekomunikasi di SMK Telkom Sidoarjo.',
            'sort_order' => 2,
        ]);
    }

    private function seedExperiences(): void
    {
        $experiences = [
            [
                'company_name' => 'Himpunan Mahasiswa Software Engineering Telkom University Surabaya',
                'experience_type' => 'organization',
                'position' => 'Staf Riset dan Teknologi',
                'employment_type' => 'part_time',
                'location' => 'Surabaya, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2024-12-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Berkontribusi pada bidang riset dan teknologi organisasi mahasiswa Software Engineering.',
                'responsibilities' => "Mendampingi proyek anggota.\nMenyelenggarakan kegiatan teknologi kampus.",
                'outcomes' => null,
                'sort_order' => 1,
            ],
            [
                'company_name' => 'GrandPix',
                'position' => 'Lead Software Engineer',
                'employment_type' => 'contract',
                'location' => 'Surabaya, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2025-01-01',
                'end_date' => '2025-02-28',
                'is_current' => false,
                'description' => 'Memimpin pengembangan sistem inti permainan untuk GrandPix, perusahaan pembelajaran berbasis game dari komunitas GADAS Surabaya. Bertanggung jawab atas arsitektur perangkat lunak dan pengembangan fitur untuk proyek "Game Development for Surabaya Game Developer Community" yang meraih Juara 2 Project Exhibition SEFEST 2025 dan diikuti lebih dari 500 pengunjung.',
                'sort_order' => 2,
            ],
            [
                'company_name' => 'Weza Group (PT Weza Punya Cerita)',
                'position' => 'Student Mentor - Program Digital Talent (Hipster UI/UX)',
                'employment_type' => 'part_time',
                'location' => 'Sidoarjo, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2024-08-01',
                'end_date' => '2026-10-31',
                'is_current' => false,
                'description' => 'Mendampingi siswa SMK Telkom Sidoarjo pada Program Digital Talent bidang Hipster (UI/UX), mulai dari riset pengguna, wireframe, hingga prototipe antarmuka di Figma.',
                'sort_order' => 3,
            ],
            [
                'company_name' => 'Weza Group (PT Weza Punya Cerita)',
                'position' => 'Junior Programmer',
                'employment_type' => 'internship',
                'location' => 'Sidoarjo, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2024-02-01',
                'end_date' => '2026-10-31',
                'is_current' => false,
                'description' => 'Mengembangkan proyek Cerita Acara dan YouthConnect BEM KEMA Telkom University sebagai full stack developer, mencakup perancangan basis data, API, dan antarmuka pengguna.',
                'sort_order' => 4,
            ],
            [
                'company_name' => 'Aras ITC',
                'position' => 'Student Mentor & System Administrator',
                'employment_type' => 'part_time',
                'location' => 'Sidoarjo, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2024-10-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Berawal sebagai siswa kursus, kini menjadi mentor dan administrator sistem di Aras ITC. Mengelola perangkat laboratorium, mendampingi peserta, dan menyiapkan materi praktik pemrograman serta perawatan komputer.',
                'sort_order' => 5,
            ],
            [
                'company_name' => 'Freelance Software Developer',
                'position' => 'Full Stack Developer',
                'employment_type' => 'freelance',
                'location' => 'Sidoarjo, Jawa Timur',
                'is_remote' => true,
                'start_date' => '2021-01-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Mengerjakan proyek aplikasi web dan desain antarmuka untuk kebutuhan sekolah, komunitas, dan usaha kecil, mulai dari analisis kebutuhan, desain Figma, implementasi Laravel/React, hingga pendampingan pengguna.',
                'sort_order' => 6,
            ],
            [
                'company_name' => 'BEM KEMA Telkom University Surabaya',
                'experience_type' => 'organization',
                'position' => 'Research Team Member',
                'employment_type' => 'part_time',
                'location' => 'Surabaya, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2025-09-01',
                'end_date' => '2025-09-30',
                'is_current' => false,
                'description' => 'Terlibat dalam riset teknologi dan program pengabdian masyarakat BEM Goes to Desa 2025 di Dalegan, Gresik.',
                'responsibilities' => 'Mengembangkan Portal Santri Cerdas untuk program pengabdian masyarakat.',
                'outcomes' => 'Portal Santri Cerdas menyediakan absensi dan monitoring siswa berbasis web dengan verifikasi sidik jari, pelacakan GPS, geofencing, dan laporan kehadiran.',
                'sort_order' => 7,
            ],
            [
                'company_name' => 'UKM Coder Telkom University Surabaya',
                'experience_type' => 'organization',
                'position' => 'Anggota Humas dan Promosi',
                'employment_type' => 'part_time',
                'location' => 'Surabaya, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2024-11-01',
                'end_date' => '2024-12-31',
                'is_current' => false,
                'description' => 'Mengelola promosi dan komunikasi pemangku kepentingan untuk workshop "Modern Web Mastery with Golang and React JS".',
                'responsibilities' => 'Mengelola promosi dan komunikasi pemangku kepentingan untuk workshop.',
                'outcomes' => 'Workshop dihadiri 114 peserta dari 120 pendaftar, mendapat 18.500+ impresi media sosial, dan mencatat tingkat kepuasan 94%.',
                'sort_order' => 8,
            ],
            [
                'company_name' => 'Wowrack Indonesia',
                'position' => 'IT Support Intern',
                'employment_type' => 'internship',
                'location' => 'Surabaya, Jawa Timur',
                'is_remote' => false,
                'start_date' => '2023-07-01',
                'end_date' => '2023-11-30',
                'is_current' => false,
                'description' => 'Mengerjakan proyek cloud dan DevOps: mengonfigurasi jaringan internet dengan Netplan untuk media server, membuat dan mengelola virtual machine di Proxmox, memasang load balancer, serta memberikan dukungan teknis harian dan dokumentasi konfigurasi IT.',
                'sort_order' => 9,
            ],
            [
                'company_name' => 'Teknisi Komputer & Laptop Level 1',
                'position' => 'Field IT Support & Hardware Technician',
                'employment_type' => 'freelance',
                'location' => 'Jawa Timur, Indonesia',
                'is_remote' => false,
                'start_date' => '2020-01-01',
                'end_date' => null,
                'is_current' => true,
                'description' => 'Memberikan dukungan teknis on-site dan panggilan untuk komputer serta perangkat elektronik: diagnosis perangkat keras, penggantian komponen, instalasi sistem operasi, konfigurasi perangkat lunak, dan perawatan perangkat.',
                'sort_order' => 10,
            ],
            [
                'company_name' => 'Commonwealth Bank (Forage)',
                'experience_type' => 'job_simulation',
                'position' => 'Introduction to Software Engineering Job Simulation',
                'employment_type' => 'full_time',
                'location' => 'Online (Forage)',
                'is_remote' => true,
                'start_date' => '2026-12-01',
                'end_date' => '2026-12-06',
                'is_current' => false,
                'description' => "Menyelesaikan Commonwealth Bank's Introduction to Software Engineering Job Simulation di Forage untuk Commonwealth Bank Software Engineering Program.",
                'responsibilities' => "Menyelesaikan simulasi kerja pengembangan web dan keamanan siber untuk Commonwealth Bank Software Engineering Program.\nMengembangkan kemahiran HTML dan CSS untuk membuat serta menata halaman web responsif yang mengikuti pedoman merek tertentu.\nMemperoleh pengetahuan dasar prinsip keamanan siber finansial dengan merangkum informasi kompleks menjadi saran klien yang jelas dan aplikatif.\nMengeksplorasi langkah keamanan web hosting dan menyusun proposal komprehensif mengenai praktik hosting aman guna mendukung ekspansi situs serta melindungi dari potensi ancaman siber.",
                'outcomes' => 'Menghasilkan halaman web responsif sesuai pedoman merek, saran keamanan klien, dan proposal praktik web hosting aman (Kode Enrolmen: 6b153216927347bdafea1a37).',
                'sort_order' => 11,
            ],
            [
                'company_name' => 'Datacom (Forage)',
                'experience_type' => 'job_simulation',
                'position' => 'Software Development Job Simulation',
                'employment_type' => 'full_time',
                'location' => 'Online (Forage)',
                'is_remote' => true,
                'start_date' => '2026-11-01',
                'end_date' => '2026-12-05',
                'is_current' => false,
                'description' => "Menyelesaikan Datacom's Software Development Job Simulation di Forage mengenai cara tim pengembangan perangkat lunak di Datacom bekerja.",
                'responsibilities' => "Menyelesaikan simulasi yang berfokus pada cara tim pengembangan perangkat lunak di Datacom mengerjakan proyek mereka.\nMeninjau sebuah aplikasi web dan merencanakan peningkatan di masa mendatang.\nMengidentifikasi akar penyebab bug dan mengimplementasikan perbaikan untuk menyempurnakan aplikasi.",
                'outcomes' => 'Menghasilkan tinjauan peningkatan aplikasi web dan implementasi perbaikan bug berdasarkan analisis akar penyebab (Kode Enrolmen: 6afd36d1656e401666c1b302).',
                'sort_order' => 12,
            ],
        ];

        foreach ($experiences as $experience) {
            Experience::create($experience);
        }
    }

    /**
     * @return array<string, Category>
     */
    private function seedCategories(): array
    {
        return [
            'web' => Category::create([
                'name' => 'Aplikasi Web',
                'slug' => 'aplikasi-web',
                'type' => 'project',
                'description' => 'Aplikasi web full-stack untuk kebutuhan sekolah, komunitas, dan bisnis.',
            ]),
            'uiux' => Category::create([
                'name' => 'UI/UX Design',
                'slug' => 'ui-ux-design',
                'type' => 'project',
                'description' => 'Riset pengguna, wireframe, dan prototipe antarmuka.',
            ]),
            'game' => Category::create([
                'name' => 'Game Development',
                'slug' => 'game-development',
                'type' => 'project',
                'description' => 'Pengembangan game dan pembelajaran berbasis game.',
            ]),
            'documents' => Category::create([
                'name' => 'Dokumen Proyek',
                'slug' => 'dokumen-proyek',
                'type' => 'project',
                'description' => 'Dokumen pendukung proyek seperti SKPL, test case, dan diagram UML.',
            ]),
            'hardware' => Category::create([
                'name' => 'Hardware & IoT',
                'slug' => 'hardware-iot',
                'type' => 'project',
                'description' => 'Perangkat dan source code hardware untuk proyek berbasis IoT.',
            ]),
            'publication' => Category::create([
                'name' => 'Publikasi Ilmiah',
                'slug' => 'publikasi-ilmiah',
                'type' => 'article',
                'description' => 'Publikasi dan catatan teknis dari proyek yang dikerjakan.',
            ]),
        ];
    }

    /**
     * @return array<string, Technology>
     */
    private function seedTechnologies(): array
    {
        return [
            'laravel' => Technology::create(['name' => 'Laravel', 'slug' => 'laravel']),
            'react' => Technology::create(['name' => 'React.js', 'slug' => 'reactjs']),
            'tailwind' => Technology::create(['name' => 'Tailwind CSS', 'slug' => 'tailwind-css']),
            'bootstrap' => Technology::create(['name' => 'Bootstrap 5', 'slug' => 'bootstrap-5']),
            'mysql' => Technology::create(['name' => 'MySQL / MariaDB', 'slug' => 'mysql-mariadb']),
            'php' => Technology::create(['name' => 'PHP', 'slug' => 'php']),
            'figma' => Technology::create(['name' => 'Figma', 'slug' => 'figma']),
            'threejs' => Technology::create(['name' => 'Three.js', 'slug' => 'threejs']),
            'linux' => Technology::create(['name' => 'Linux', 'slug' => 'linux']),
            'proxmox' => Technology::create(['name' => 'Proxmox VE', 'slug' => 'proxmox-ve']),
            'nodejs' => Technology::create(['name' => 'Node.js', 'slug' => 'nodejs']),
            'express' => Technology::create(['name' => 'Express.js', 'slug' => 'expressjs']),
            'sequelize' => Technology::create(['name' => 'Sequelize', 'slug' => 'sequelize']),
            'postgresql' => Technology::create(['name' => 'PostgreSQL', 'slug' => 'postgresql']),
            'nextjs' => Technology::create(['name' => 'Next.js', 'slug' => 'nextjs']),
            'typescript' => Technology::create(['name' => 'TypeScript', 'slug' => 'typescript']),
            'firebase' => Technology::create(['name' => 'Firebase', 'slug' => 'firebase']),
            'arduino' => Technology::create(['name' => 'Arduino', 'slug' => 'arduino']),
        ];
    }

    private function seedSkills(): void
    {
        $web = SkillCategory::create([
            'name' => 'Pengembangan Web & Perangkat Lunak',
            'slug' => 'pengembangan-web',
            'sort_order' => 1,
        ]);
        $this->seedSkillGroup($web, [
            ['Laravel', 90, true],
            ['React.js', 85, true],
            ['Tailwind CSS', 88, true],
            ['Bootstrap 5', 85, false],
            ['MySQL / MariaDB', 87, true],
            ['REST API', 84, false],
            ['Git & GitHub', 85, false],
        ]);

        $uiux = SkillCategory::create([
            'name' => 'UI/UX & Desain Produk',
            'slug' => 'ui-ux',
            'sort_order' => 2,
        ]);
        $this->seedSkillGroup($uiux, [
            ['Figma', 90, true],
            ['Wireframe & Prototyping', 88, true],
            ['Design System', 82, false],
            ['Riset Pengguna', 80, false],
            ['Draw.io & Pemodelan', 84, false],
        ]);

        $support = SkillCategory::create([
            'name' => 'Dukungan IT & Perangkat Keras',
            'slug' => 'dukungan-it',
            'sort_order' => 3,
        ]);
        $this->seedSkillGroup($support, [
            ['Troubleshooting Hardware & Software', 92, true],
            ['Instalasi & Konfigurasi OS', 90, true],
            ['Perawatan Komputer & Laptop', 88, false],
            ['Dukungan Pengguna On-site', 86, false],
        ]);

        $infrastructure = SkillCategory::create([
            'name' => 'Infrastruktur & Virtualisasi',
            'slug' => 'infrastruktur',
            'sort_order' => 4,
        ]);
        $this->seedSkillGroup($infrastructure, [
            ['Proxmox VE', 80, true],
            ['Netplan & Jaringan Linux', 78, false],
            ['Load Balancer', 76, false],
            ['Administrasi Server Linux', 80, false],
        ]);

        $mobile = SkillCategory::create([
            'name' => 'Mobile & IoT',
            'slug' => 'mobile-iot',
            'sort_order' => 5,
        ]);
        $this->seedSkillGroup($mobile, [
            ['MIT App Inventor', 85, true],
            ['Dasar Aplikasi Android', 78, false],
            ['Konsep Internet of Things', 75, false],
        ]);
    }

    /**
     * @param  list<array{0: string, 1: int, 2: bool}>  $skills
     */
    private function seedSkillGroup(SkillCategory $category, array $skills): void
    {
        foreach ($skills as $index => [$name, $proficiency, $featured]) {
            Skill::create([
                'category_id' => $category->id,
                'name' => $name,
                'proficiency_percent' => $proficiency,
                'is_featured' => $featured,
                'sort_order' => $index + 1,
            ]);
        }
    }

    /**
     * @param  array<string, Category>  $categories
     * @param  array<string, Technology>  $technologies
     */
    private function seedProjects(array $categories, array $technologies): void
    {
        $projects = [
            [
                'slug' => 'konselink-bimbingan-konseling-sman-1-kamal',
                'category_id' => $categories['web']->id,
                'title' => 'Konselink - Sistem Layanan Bimbingan Konseling SMA Negeri 1 Kamal',
                'short_description' => 'Aplikasi web bimbingan konseling berbasis Laravel dengan desain UI/UX Figma untuk mendigitalkan layanan konseling sekolah.',
                'description' => "Konselink adalah aplikasi bimbingan konseling sekolah yang dikembangkan untuk SMA Negeri 1 Kamal. Proyek ini menjadi studi kasus transformasi layanan konseling manual menjadi sistem digital terpadu.\n\nPeran saya:\n- Merancang alur pengguna dan antarmuka melalui Figma.\n- Membangun front-end dengan Bootstrap 5 di atas framework Laravel.\n- Menyusun diagram use case, ERD, dan dokumen kebutuhan perangkat lunak dengan Draw.io.\n\nHasil implementasi dilaporkan dalam publikasi JMM (Jurnal Masyarakat Mandiri) Vol. 9 No. 4, Agustus 2025, dengan peningkatan efisiensi dokumentasi konseling hingga 90% dan kepuasan pengguna 4,9/5,0.",
                'role' => 'Frontend Developer & UI/UX Designer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => '2025-03-01',
                'end_date' => '2025-06-30',
                'is_featured' => true,
                'sort_order' => 1,
                'demo_url' => null,
                'repository_url' => null,
                'published_at' => now(),
                'technologies' => ['laravel', 'bootstrap', 'mysql', 'figma'],
            ],
            [
                'slug' => 'portal-santri-cerdas-absensi-monitoring',
                'category_id' => $categories['web']->id,
                'title' => 'Portal Santri Cerdas - Absensi & Monitoring Siswa',
                'short_description' => 'Sistem absensi siswa berbasis web dengan verifikasi sidik jari, pelacakan GPS, geofencing, dan laporan kehadiran.',
                'description' => "Portal Santri Cerdas dikembangkan untuk program pengabdian masyarakat BEM Goes to Desa 2025 di Dalegan, Gresik. Sistem ini meningkatkan akurasi, transparansi, dan akuntabilitas kehadiran siswa.\n\nFitur utama:\n- Verifikasi absensi sidik jari yang terhubung dengan login portal web.\n- Pelacakan GPS dan geofencing lokasi sekolah.\n- Dasbor terpisah untuk siswa dan guru.\n- Notifikasi kehadiran serta laporan yang dapat diunduh.\n\nAlur komunikasi antara perangkat sidik jari dan backend dirancang menggunakan HTTP POST. Stack: Laravel untuk backend dan API, React.js dengan Tailwind CSS untuk antarmuka, serta MySQL/MariaDB sebagai basis data.",
                'role' => 'Full Stack Developer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => '2025-09-01',
                'end_date' => '2025-09-30',
                'is_featured' => true,
                'sort_order' => 2,
                'demo_url' => null,
                'repository_url' => 'https://github.com/awanmh/PortalSantriCerdas',
                'published_at' => now(),
                'technologies' => ['laravel', 'react', 'tailwind', 'mysql'],
            ],
            [
                'slug' => 'grandpix-game-development-komunitas-surabaya',
                'category_id' => $categories['game']->id,
                'title' => 'GrandPix - Game Development untuk Komunitas Game Developer Surabaya',
                'short_description' => 'Proyek game edukatif yang dipamerkan di SEFEST 2025 dan meraih Juara 2 Project Exhibition.',
                'description' => "GrandPix adalah perusahaan pembelajaran dan pengembangan berbasis game dari komunitas GADAS Surabaya, dengan dua pilar utama: Game Studio dan Game Course/Education.\n\nSebagai Lead Software Engineer, saya:\n- Merancang arsitektur perangkat lunak sistem inti game.\n- Mengembangkan fitur yang dipamerkan pada SEFEST 2025.\n- Memastikan aplikasi sesuai kebutuhan komunitas game developer lokal.\n\nProyek \"Game Development for Surabaya Game Developer Community\" dipilih karena inovasi dan dampak edukasinya, diikuti lebih dari 500 pengunjung, dan meningkatkan minat pendaftaran kursus GrandPix sebesar 45% setelah acara.",
                'role' => 'Lead Software Engineer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => '2025-01-01',
                'end_date' => '2025-02-28',
                'is_featured' => true,
                'sort_order' => 3,
                'demo_url' => null,
                'repository_url' => null,
                'published_at' => now(),
                'technologies' => ['react', 'tailwind'],
            ],
            [
                'slug' => 'cerita-acara-platform-manajemen-acara',
                'category_id' => $categories['web']->id,
                'title' => 'Cerita Acara - Platform Manajemen Acara',
                'short_description' => 'Platform pengelolaan acara untuk PT Weza Punya Cerita, mencakup publikasi acara, pendaftaran peserta, dan pengelolaan data.',
                'description' => 'Cerita Acara adalah proyek platform manajemen acara yang dikembangkan saat saya menjadi Junior Programmer di PT Weza Punya Cerita. Saya mengerjakan alur data acara, pendaftaran peserta, dan antarmuka pengelolaan dari sisi front-end hingga back-end.',
                'role' => 'Full Stack Developer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => '2024-02-01',
                'end_date' => '2024-12-31',
                'is_featured' => true,
                'sort_order' => 4,
                'demo_url' => null,
                'repository_url' => null,
                'published_at' => now(),
                'technologies' => ['laravel', 'mysql', 'bootstrap'],
            ],
            [
                'slug' => 'bem-kema-telkom-university-community-platform',
                'category_id' => $categories['web']->id,
                'title' => 'BEM KEMA Telkom University - Platform Komunitas Mahasiswa',
                'short_description' => 'Aplikasi web untuk komunikasi, informasi kegiatan, dan pengelolaan program BEM KEMA Telkom University.',
                'description' => 'Aplikasi web komunitas mahasiswa untuk mendukung komunikasi, penyampaian informasi kegiatan, dan pengelolaan program BEM KEMA Telkom University.',
                'role' => 'Full Stack Developer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => '2024-06-01',
                'end_date' => '2024-12-31',
                'is_featured' => false,
                'sort_order' => 5,
                'demo_url' => null,
                'repository_url' => null,
                'published_at' => now(),
                'technologies' => ['laravel', 'react', 'mysql', 'tailwind'],
            ],
            [
                'slug' => 'youth-connect-backend',
                'category_id' => $categories['web']->id,
                'title' => 'Youth Connect Backend - Base Code API',
                'short_description' => 'Kontribusi saya pada base code backend Youth Connect berfokus pada konfigurasi Sequelize. Backend ini menggunakan Node.js, Express.js, dan PostgreSQL.',
                'description' => "Repository ini berisi base code backend untuk Youth Connect. Kontribusi yang tercantum atas nama saya adalah setup Sequelize; deskripsi ini tidak mengklaim kepemilikan atas keseluruhan backend.\n\nStack yang tercantum di repository: Node.js, Express.js, Sequelize, dan PostgreSQL. Situs aplikasi Youth Connect tersedia di https://youthconnect.weza.co.id/.",
                'role' => 'Konfigurasi Sequelize',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => null,
                'end_date' => null,
                'is_featured' => false,
                'sort_order' => 6,
                'demo_url' => 'https://youthconnect.weza.co.id/',
                'repository_url' => 'https://github.com/Yuryzyn/YK-backend-test',
                'published_at' => now(),
                'technologies' => ['nodejs', 'express', 'sequelize', 'postgresql'],
            ],
            [
                'slug' => 'bk-project',
                'category_id' => $categories['web']->id,
                'title' => 'BK Project',
                'short_description' => 'Repository GitHub proyek BK. Detail fitur dan kontribusi belum dicantumkan pada kartu ini.',
                'description' => 'Repository GitHub proyek BK yang ditambahkan ke portofolio. Detail fitur, teknologi, dan kontribusi belum dicantumkan pada kartu ini.',
                'role' => null,
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => null,
                'end_date' => null,
                'is_featured' => false,
                'sort_order' => 7,
                'demo_url' => null,
                'repository_url' => 'https://github.com/tengahcang/BK_project',
                'published_at' => now(),
                'technologies' => [],
            ],
            [
                'slug' => 'riset-bem-goes-to-desa-2026-web-portal',
                'category_id' => $categories['web']->id,
                'title' => 'BEM Goes to Desa 2026 - Portal Riset Desa Dlemer',
                'short_description' => 'Website riset BEM Goes to Desa 2026. README repo menyebut profil Desa Dlemer dan marketplace produk lokal.',
                'description' => "Repository ini memperkenalkan website riset BEM Goes to Desa 2026 untuk Desa Dlemer. README menjelaskan fitur profil desa, marketplace produk lokal, dan CMS admin.\n\nStack yang tercantum: Next.js 16, TypeScript, Tailwind CSS, dan Firebase Firestore. Peran kontribusi pribadi tidak dijelaskan di repository, jadi halaman ini tidak menetapkan peran tertentu.",
                'role' => null,
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => null,
                'end_date' => null,
                'is_featured' => false,
                'sort_order' => 9,
                'demo_url' => 'https://risetbemgtd2026.vercel.app/',
                'repository_url' => 'https://github.com/Doni354/risetBEMGTD2026',
                'published_at' => now(),
                'technologies' => ['nextjs', 'typescript', 'tailwind', 'firebase'],
            ],
            [
                'slug' => 'riset-bem-goes-to-desa-2026-hardware',
                'category_id' => $categories['hardware']->id,
                'title' => 'BEM Goes to Desa 2026 - Source Perangkat Riset',
                'short_description' => 'Repository hardware berisi sketch Arduino. Diagram arsitektur hardware belum tersedia di repo publik.',
                'description' => 'Repository hardware BEM Goes to Desa 2026 saat ini menyediakan file sketch Arduino risetBEMGTD2026.ino. README tidak menjelaskan komponen perangkat dan repository belum menyertakan file diagram arsitektur.',
                'role' => null,
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => null,
                'end_date' => null,
                'is_featured' => false,
                'sort_order' => 10,
                'demo_url' => null,
                'repository_url' => 'https://github.com/Doni354/risetBEMGTD2026-Hardware',
                'published_at' => now(),
                'technologies' => ['arduino'],
            ],
            [
                'slug' => 'ayondev-portfolio-cms',
                'category_id' => $categories['web']->id,
                'title' => 'AYONDEV Portfolio & CMS',
                'short_description' => 'Situs portofolio dan CMS pribadi dengan Laravel, React, Inertia, Tailwind CSS, dan visualisasi 3D.',
                'description' => "Situs yang sedang Anda lihat ini dibangun sebagai portofolio sekaligus CMS untuk mengelola profil, proyek, sertifikat, artikel, dan prestasi.\n\nBagian teknis:\n- Laravel sebagai backend, basis data, dan lapisan otorisasi.\n- React dengan Inertia untuk antarmuka admin dan halaman publik.\n- Tailwind CSS untuk sistem desain yang konsisten.\n- Three.js untuk elemen visual 3D pada halaman beranda.\n- Terjemahan otomatis konten ke bahasa Inggris untuk pengunjung internasional.",
                'role' => 'Full Stack Developer & UI/UX Designer',
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => '2026-01-01',
                'end_date' => null,
                'is_featured' => false,
                'sort_order' => 8,
                'demo_url' => null,
                'repository_url' => 'https://github.com/AyondiRama',
                'published_at' => now(),
                'technologies' => ['laravel', 'react', 'tailwind', 'threejs', 'mysql'],
            ],
        ];

        foreach ($projects as $data) {
            $technologyKeys = $data['technologies'];
            unset($data['technologies']);

            $project = Project::create($data);
            $project->technologies()->sync(
                array_map(fn (string $key): int => $technologies[$key]->id, $technologyKeys),
            );
        }
    }

    private function seedCertificates(): void
    {
        $certificates = [
            [
                'verification_code' => 'WOWRACK-INTERN-2023',
                'title' => 'Program Magang IT Support',
                'issuer' => 'Wowrack Indonesia',
                'credential_id' => null,
                'credential_url' => null,
                'issue_date' => '2023-07-01',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'sort_order' => 1,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'HP-LIFE-ITB-2023',
                'title' => 'HP LIFE - IT for Business Success',
                'issuer' => 'HP LIFE',
                'credential_id' => null,
                'credential_url' => null,
                'issue_date' => '2023-02-01',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'sort_order' => 2,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'BUSINESS-IDEA-2023',
                'title' => 'Basic Structure of Business Idea',
                'issuer' => 'Program Kursus Sertifikasi',
                'credential_id' => null,
                'credential_url' => null,
                'issue_date' => '2023-01-15',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'sort_order' => 3,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'ARAS-CLUB-BASIC-2022',
                'title' => 'ARAS ITC Club - Basic Programming C++ & Basic Android',
                'issuer' => 'ARAS ITC Club',
                'credential_id' => null,
                'credential_url' => null,
                'issue_date' => '2022-06-01',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => false,
                'sort_order' => 4,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'ARAS-CLUB-INTERMEDIATE-2023',
                'title' => 'ARAS ITC Club - Programming Intermediate',
                'issuer' => 'ARAS ITC Club',
                'credential_id' => null,
                'credential_url' => null,
                'issue_date' => '2023-06-01',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => false,
                'sort_order' => 5,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'FORAGE-DATACOM-2026',
                'title' => "Datacom's Software Development Job Simulation",
                'issuer' => 'Datacom (Forage)',
                'credential_id' => '6afd36d1656e401666c1b302',
                'credential_url' => null,
                'issue_date' => '2026-12-05',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'sort_order' => 6,
                'private_file_path' => '',
            ],
            [
                'verification_code' => 'FORAGE-COMMBANK-2026',
                'title' => "Commonwealth Bank's Introduction to Software Engineering Job Simulation",
                'issuer' => 'Commonwealth Bank (Forage)',
                'credential_id' => '6b153216927347bdafea1a37',
                'credential_url' => null,
                'issue_date' => '2026-12-06',
                'expiration_date' => null,
                'does_not_expire' => true,
                'status' => 'active',
                'revoked_reason' => null,
                'is_featured' => true,
                'sort_order' => 7,
                'private_file_path' => '',
            ],
        ];

        foreach ($certificates as $certificate) {
            Certificate::create($certificate);
        }
    }

    private function seedArticles(User $admin): void
    {
        $category = Category::query()->where('slug', 'publikasi-ilmiah')->firstOrFail();

        $publication = Tag::create(['name' => 'Publikasi', 'slug' => 'publikasi']);
        $laravel = Tag::create(['name' => 'Laravel', 'slug' => 'laravel']);
        $uiux = Tag::create(['name' => 'UI/UX', 'slug' => 'ui-ux']);

        $article = Article::create([
            'author_id' => $admin->id,
            'category_id' => $category->id,
            'title' => 'Pelatihan dan Implementasi Aplikasi Konselink untuk Transformasi Digital Layanan Bimbingan Konseling',
            'slug' => 'pelatihan-implementasi-konselink-transformasi-digital-bimbingan-konseling',
            'excerpt' => 'Publikasi JMM (Jurnal Masyarakat Mandiri) Vol. 9, No. 4, Agustus 2025 tentang digitalisasi layanan bimbingan konseling di SMA Negeri 1 Kamal.',
            'content' => "Artikel ini merupakan publikasi ilmiah di JMM (Jurnal Masyarakat Mandiri) Vol. 9, No. 4, Agustus 2025 dengan DOI https://doi.org/10.31764/jmm.v9i4.32709, berlisensi Open Access CC-BY-SA.\n\nLatar belakang\nLayanan bimbingan konseling di sekolah masih banyak dikelola secara manual, sehingga dokumentasi mudah tercecer dan partisipasi siswa sulit dipantau. Penelitian ini menyusun kerangka transformasi layanan konseling konvensional menjadi sistem digital terintegrasi melalui aplikasi Konselink.\n\nPeran saya\nSaya terlibat sebagai Frontend Developer dan UI/UX Designer: merancang alur layanan, membuat prototipe di Figma, membangun antarmuka dengan Bootstrap 5, dan menyusun diagram use case serta ERD dengan Draw.io di atas framework Laravel.\n\nHasil\n- Efisiensi dokumentasi konseling meningkat hingga 90%.\n- Tingkat kepuasan pengguna mencapai 4,9 dari 5,0 di kalangan guru bimbingan konseling.\n- Partisipasi siswa meningkat melalui platform digital yang mudah diakses.\n- Literasi digital staf sekolah ikut meningkat melalui pelatihan pendampingan.\n\nPublikasi lengkap dapat diakses melalui DOI di atas.",
            'status' => 'published',
            'reading_time_minutes' => 7,
            'view_count' => 0,
            'published_at' => '2025-08-15 09:00:00',
        ]);

        $article->tags()->sync([$publication->id, $laravel->id, $uiux->id]);
    }

    private function seedAchievements(): void
    {
        $achievements = [
            [
                'title' => 'Juara 2 Project Exhibition SEFEST 2025',
                'issuer' => 'Himpunan Mahasiswa Software Engineering, Telkom University Surabaya',
                'date' => '2025-02-15',
                'description' => 'Meraih Juara 2 sebagai Lead Software Engineer GrandPix untuk proyek "Game Development for Surabaya Game Developer Community" yang diikuti lebih dari 500 pengunjung.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Juara 1 Game Developer',
                'issuer' => 'Universitas Nahdlatul Ulama Sidoarjo',
                'date' => '2024-06-01',
                'description' => 'Juara pertama kompetisi pengembangan game tingkat mahasiswa.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Juara 1 Desain Pemrograman Web',
                'issuer' => 'Universitas Muhammadiyah Sidoarjo',
                'date' => '2024-05-01',
                'description' => 'Juara pertama kompetisi desain dan pemrograman web.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Juara 2 UI/UX Mobile Apps Design',
                'issuer' => 'Universitas Ahmad Dahlan Yogyakarta',
                'date' => '2024-04-01',
                'description' => 'Juara kedua kompetisi desain aplikasi mobile pada ajang Champion.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Juara 2 Ide Bisnis',
                'issuer' => 'GameLab Indonesia',
                'date' => '2024-03-01',
                'description' => 'Juara kedua kompetisi ide bisnis berbasis game dan edukasi.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Juara 3 Desain Pemrograman Web',
                'issuer' => 'Universitas Muhammadiyah Sidoarjo',
                'date' => '2024-02-01',
                'description' => 'Juara ketiga kompetisi desain dan pemrograman web.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Top 5 Playbox Season 4 - Ide Bisnis',
                'issuer' => 'Playbox',
                'date' => '2024-01-15',
                'description' => 'Masuk lima besar ajang ide bisnis Playbox Season 4.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Top 10 Playbox Season 2 - Ide Bisnis',
                'issuer' => 'Playbox',
                'date' => '2023-10-01',
                'description' => 'Masuk sepuluh besar ajang ide bisnis Playbox Season 2.',
                'certificate_url' => null,
            ],
            [
                'title' => 'Pembicara Workshop Linux - Building a Powerful Server with NGINX',
                'issuer' => 'HIMATIKA - Universitas Muhammadiyah Sidoarjo',
                'date' => '2025-04-26',
                'description' => 'Terpilih sebagai pemateri utama Workshop Linux di Universitas Muhammadiyah Sidoarjo dengan topik "Building a Powerful Server with NGINX": praktik langsung cloud computing, DevOps, kontainerisasi Docker, orkestrasi layanan, CI/CD, infrastructure-as-code, keamanan server, manajemen jaringan, dan performance tuning menuju server NGINX siap produksi.',
                'certificate_url' => '/documentation#documentation-speaker-workshop-heading',
            ],
            [
                'title' => 'Kontributor Program Pengabdian Masyarakat',
                'issuer' => 'Telkom University - BEM Goes to Desa 2025',
                'date' => '2025-09-01',
                'description' => 'Kontributor pengabdian masyarakat di Dalegan, Gresik: edukasi teknologi, pengenalan IoT, dan pengembangan Portal Santri Cerdas.',
                'certificate_url' => null,
            ],
        ];

        foreach ($achievements as $achievement) {
            Achievement::create($achievement);
        }
    }
}
