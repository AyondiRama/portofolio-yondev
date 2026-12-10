<?php

declare(strict_types=1);

use App\Models\Category;
use App\Models\Experience;
use App\Models\Project;
use App\Models\Technology;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

beforeEach(function (): void {
    Cache::flush();
    Http::preventStrayRequests();

    Http::fake(function (Request $request) {
        $payload = (string) $request['q'];

        return Http::response([[
            str_replace(
                [
                    'Arsitektur',
                    'Teknologi Uji',
                    'Proyek Uji',
                    'Ringkasan Indonesia.',
                    'Deskripsi Indonesia.',
                    'Arsitek Utama',
                    'Ringkasan organisasi.',
                    'Mendampingi proyek anggota.',
                    'Portal hasil kegiatan.',
                ],
                [
                    'Architecture',
                    'Test Technology',
                    'Test Project',
                    'Indonesian summary.',
                    'English description.',
                    'Lead Architect',
                    'Organization summary.',
                    'Mentor member projects.',
                    'Activity portal outcome.',
                ],
                $payload,
            ),
        ]], 200);
    });
});

it('auto translates project content and loaded relations for English visitors', function (): void {
    $category = Category::create([
        'name' => 'Arsitektur',
        'slug' => 'arsitektur',
        'type' => 'project',
    ]);

    $technology = Technology::create([
        'name' => 'Teknologi Uji',
        'slug' => 'teknologi-uji',
    ]);

    $project = Project::create([
        'category_id' => $category->id,
        'title' => 'Proyek Uji',
        'slug' => 'proyek-uji',
        'short_description' => 'Ringkasan Indonesia.',
        'description' => 'Deskripsi Indonesia.',
        'role' => 'Arsitek Utama',
        'status' => 'published',
        'visibility' => 'public',
    ]);
    $project->technologies()->attach($technology);

    $this->withUnencryptedCookie('ayondev_locale', 'en')
        ->get(route('projects.show', $project->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/Projects/Show')
            ->where('locale', 'en')
            ->where('project.title', 'Test Project')
            ->where('project.short_description', 'Indonesian summary.')
            ->where('project.description', 'English description.')
            ->where('project.role', 'Lead Architect')
            ->where('project.category.name', 'Architecture')
            ->where('project.technologies.0.name', 'Test Technology')
        );
});

it('auto translates organization responsibilities and outcomes for English visitors', function (): void {
    Experience::create([
        'experience_type' => 'organization',
        'company_name' => 'UKM Coder',
        'position' => 'Anggota Humas',
        'employment_type' => 'part_time',
        'location' => 'Surabaya',
        'is_remote' => false,
        'start_date' => '2024-11-01',
        'end_date' => '2024-12-31',
        'is_current' => false,
        'description' => 'Ringkasan organisasi.',
        'responsibilities' => 'Mendampingi proyek anggota.',
        'outcomes' => 'Portal hasil kegiatan.',
        'sort_order' => 1,
    ]);

    $this->withUnencryptedCookie('ayondev_locale', 'en')
        ->get(route('organizations.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/Organizations/Index')
            ->where('organizations.0.description', 'Organization summary.')
            ->where('organizations.0.responsibilities', 'Mentor member projects.')
            ->where('organizations.0.outcomes', 'Activity portal outcome.')
        );
});

it('uses Indonesian when the saved locale cookie is unsupported', function (): void {
    $this->withUnencryptedCookie('ayondev_locale', 'fr')
        ->get(route('projects.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/Projects/Index')
            ->where('locale', 'id')
        );
});
