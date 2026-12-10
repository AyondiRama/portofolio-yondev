<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $timestamp = now();
        $legacyBemSlug = 'youthconnect-bem-kema-telkom';
        $bemProject = DB::table('projects')->where('slug', $legacyBemSlug)->first();

        if ($bemProject !== null) {
            DB::table('projects')->where('id', $bemProject->id)->update([
                'slug' => 'bem-kema-telkom-university-community-platform',
                'title' => 'BEM KEMA Telkom University - Platform Komunitas Mahasiswa',
                'short_description' => 'Aplikasi web untuk komunikasi, informasi kegiatan, dan pengelolaan program BEM KEMA Telkom University.',
                'description' => 'Aplikasi web komunitas mahasiswa untuk mendukung komunikasi, penyampaian informasi kegiatan, dan pengelolaan program BEM KEMA Telkom University.',
                'updated_at' => $timestamp,
            ]);
        }

        DB::table('projects')
            ->where('slug', 'portal-santri-cerdas-absensi-monitoring')
            ->update([
                'repository_url' => 'https://github.com/awanmh/PortalSantriCerdas',
                'updated_at' => $timestamp,
            ]);

        DB::table('projects')
            ->where('slug', 'ayondev-portfolio-cms')
            ->update([
                'sort_order' => 8,
                'updated_at' => $timestamp,
            ]);

        $categoryId = DB::table('categories')->where('slug', 'aplikasi-web')->value('id');
        $projectRecords = [
            [
                'slug' => 'youth-connect-backend',
                'title' => 'Youth Connect Backend - Base Code API',
                'short_description' => 'Kontribusi saya pada base code backend Youth Connect berfokus pada konfigurasi Sequelize. Backend ini menggunakan Node.js, Express.js, dan PostgreSQL.',
                'description' => "Repository ini berisi base code backend untuk Youth Connect. Kontribusi yang tercantum atas nama saya adalah setup Sequelize; deskripsi ini tidak mengklaim kepemilikan atas keseluruhan backend.\n\nStack yang tercantum di repository: Node.js, Express.js, Sequelize, dan PostgreSQL. Situs aplikasi Youth Connect tersedia di https://youthconnect.weza.co.id/.",
                'role' => 'Konfigurasi Sequelize',
                'demo_url' => 'https://youthconnect.weza.co.id/',
                'repository_url' => 'https://github.com/Yuryzyn/YK-backend-test',
                'sort_order' => 6,
            ],
            [
                'slug' => 'bk-project',
                'title' => 'BK Project',
                'short_description' => 'Repository GitHub proyek BK. Detail fitur dan kontribusi belum dicantumkan pada kartu ini.',
                'description' => 'Repository GitHub proyek BK yang ditambahkan ke portofolio. Detail fitur, teknologi, dan kontribusi belum dicantumkan pada kartu ini.',
                'role' => null,
                'demo_url' => null,
                'repository_url' => 'https://github.com/tengahcang/BK_project',
                'sort_order' => 7,
            ],
        ];

        foreach ($projectRecords as $record) {
            if (DB::table('projects')->where('slug', $record['slug'])->exists()) {
                throw new RuntimeException("Project slug [{$record['slug']}] already exists.");
            }

            DB::table('projects')->insert([
                'category_id' => $categoryId,
                ...$record,
                'status' => 'published',
                'visibility' => 'public',
                'start_date' => null,
                'end_date' => null,
                'is_featured' => false,
                'cover_image_path' => null,
                'published_at' => $timestamp,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }

        $youthConnectProjectId = DB::table('projects')->where('slug', 'youth-connect-backend')->value('id');
        $youthConnectTechnologies = [
            'nodejs' => 'Node.js',
            'expressjs' => 'Express.js',
            'sequelize' => 'Sequelize',
            'postgresql' => 'PostgreSQL',
        ];

        foreach ($youthConnectTechnologies as $slug => $name) {
            $technologyId = DB::table('technologies')->where('slug', $slug)->value('id');

            if ($technologyId === null) {
                $technologyId = DB::table('technologies')->insertGetId([
                    'name' => $name,
                    'slug' => $slug,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ]);
            }

            DB::table('project_technologies')->insert([
                'project_id' => $youthConnectProjectId,
                'technology_id' => $technologyId,
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }
    }

    public function down(): void
    {
        DB::table('projects')
            ->where('repository_url', 'https://github.com/awanmh/PortalSantriCerdas')
            ->update([
                'repository_url' => null,
                'updated_at' => now(),
            ]);

        foreach (['youth-connect-backend', 'bk-project'] as $slug) {
            $projectId = DB::table('projects')->where('slug', $slug)->value('id');

            if ($projectId === null) {
                continue;
            }

            DB::table('project_technologies')->where('project_id', $projectId)->delete();
            DB::table('projects')->where('id', $projectId)->delete();
        }

        $unusedTechnologies = DB::table('technologies')
            ->whereIn('slug', ['nodejs', 'expressjs', 'sequelize', 'postgresql'])
            ->whereNotIn('id', DB::table('project_technologies')->select('technology_id'));

        $unusedTechnologies->delete();

        DB::table('projects')
            ->where('slug', 'bem-kema-telkom-university-community-platform')
            ->update([
                'slug' => 'youthconnect-bem-kema-telkom',
                'title' => 'YouthConnect BEM KEMA Telkom University',
                'short_description' => 'Aplikasi web komunitas mahasiswa untuk komunikasi, informasi kegiatan, dan pengelolaan program organisasi.',
                'description' => 'YouthConnect dikembangkan bersama tim PT Weza Punya Cerita untuk BEM KEMA Telkom University. Saya berperan sebagai full stack developer pada perancangan basis data, endpoint API, dan antarmuka pengguna.',
                'updated_at' => now(),
            ]);

        DB::table('projects')
            ->where('slug', 'ayondev-portfolio-cms')
            ->update([
                'sort_order' => 6,
                'updated_at' => now(),
            ]);
    }
};
