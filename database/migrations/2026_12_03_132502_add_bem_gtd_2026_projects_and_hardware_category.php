<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $webCategoryId = $this->ensureCategory(
            'aplikasi-web',
            'Aplikasi Web',
            'Aplikasi web untuk riset, informasi, dan layanan digital.',
        );
        $hardwareCategoryId = $this->ensureCategory(
            'hardware-iot',
            'Hardware & IoT',
            'Perangkat dan source code hardware untuk proyek berbasis IoT.',
        );

        $projectRecords = [
            [
                'slug' => 'riset-bem-goes-to-desa-2026-web-portal',
                'category_id' => $webCategoryId,
                'title' => 'BEM Goes to Desa 2026 - Portal Riset Desa Dlemer',
                'short_description' => 'Website riset BEM Goes to Desa 2026. README repo menyebut profil Desa Dlemer dan marketplace produk lokal.',
                'description' => "Repository ini memperkenalkan website riset BEM Goes to Desa 2026 untuk Desa Dlemer. README menjelaskan fitur profil desa, marketplace produk lokal, dan CMS admin.\n\nStack yang tercantum: Next.js 16, TypeScript, Tailwind CSS, dan Firebase Firestore. Peran kontribusi pribadi tidak dijelaskan di repository, jadi halaman ini tidak menetapkan peran tertentu.",
                'role' => null,
                'demo_url' => 'https://risetbemgtd2026.vercel.app/',
                'repository_url' => 'https://github.com/Doni354/risetBEMGTD2026',
                'technologies' => ['nextjs' => 'Next.js', 'typescript' => 'TypeScript', 'tailwind-css' => 'Tailwind CSS', 'firebase' => 'Firebase'],
            ],
            [
                'slug' => 'riset-bem-goes-to-desa-2026-hardware',
                'category_id' => $hardwareCategoryId,
                'title' => 'BEM Goes to Desa 2026 - Source Perangkat Riset',
                'short_description' => 'Repository hardware berisi sketch Arduino. Diagram arsitektur hardware belum tersedia di repo publik.',
                'description' => 'Repository hardware BEM Goes to Desa 2026 saat ini menyediakan file sketch Arduino risetBEMGTD2026.ino. README tidak menjelaskan komponen perangkat dan repository belum menyertakan file diagram arsitektur.',
                'role' => null,
                'demo_url' => null,
                'repository_url' => 'https://github.com/Doni354/risetBEMGTD2026-Hardware',
                'technologies' => ['arduino' => 'Arduino'],
            ],
        ];

        $timestamp = now();

        foreach ($projectRecords as $record) {
            $technologyRecords = $record['technologies'];
            unset($record['technologies']);

            $projectId = DB::table('projects')->where('slug', $record['slug'])->value('id');

            if ($projectId === null) {
                $sortOrder = (int) (DB::table('projects')->max('sort_order') ?? 0) + 1;

                $projectId = DB::table('projects')->insertGetId([
                    ...$record,
                    'status' => 'published',
                    'visibility' => 'public',
                    'start_date' => null,
                    'end_date' => null,
                    'is_featured' => false,
                    'sort_order' => $sortOrder,
                    'cover_image_path' => null,
                    'published_at' => $timestamp,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ]);
            }

            foreach ($technologyRecords as $slug => $name) {
                $technologyId = DB::table('technologies')->where('slug', $slug)->value('id');

                if ($technologyId === null) {
                    $technologyId = DB::table('technologies')->insertGetId([
                        'name' => $name,
                        'slug' => $slug,
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ]);
                }

                $pivotExists = DB::table('project_technologies')
                    ->where('project_id', $projectId)
                    ->where('technology_id', $technologyId)
                    ->exists();

                if (! $pivotExists) {
                    DB::table('project_technologies')->insert([
                        'project_id' => $projectId,
                        'technology_id' => $technologyId,
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        $slugs = [
            'riset-bem-goes-to-desa-2026-web-portal',
            'riset-bem-goes-to-desa-2026-hardware',
        ];
        $projectIds = DB::table('projects')->whereIn('slug', $slugs)->pluck('id');

        DB::table('project_technologies')->whereIn('project_id', $projectIds)->delete();
        DB::table('projects')->whereIn('id', $projectIds)->delete();

        DB::table('technologies')
            ->whereIn('slug', ['nextjs', 'typescript', 'tailwind-css', 'firebase', 'arduino'])
            ->whereNotIn('id', DB::table('project_technologies')->select('technology_id'))
            ->delete();

        $hardwareCategoryId = DB::table('categories')->where('slug', 'hardware-iot')->value('id');

        if ($hardwareCategoryId !== null && ! DB::table('projects')->where('category_id', $hardwareCategoryId)->exists()) {
            DB::table('categories')->where('id', $hardwareCategoryId)->delete();
        }
    }

    private function ensureCategory(string $slug, string $name, string $description): int
    {
        $categoryId = DB::table('categories')->where('slug', $slug)->value('id');

        if ($categoryId !== null) {
            return (int) $categoryId;
        }

        return (int) DB::table('categories')->insertGetId([
            'name' => $name,
            'slug' => $slug,
            'type' => 'project',
            'description' => $description,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
};
