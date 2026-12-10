<?php

use App\Models\Project;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('falls back to Indonesian content when translation is unavailable', function (): void {
    Cache::flush();
    Http::fake(['*' => Http::response('', 503)]);

    $user = User::factory()->create();

    UserProfile::create([
        'user_id' => $user->id,
        'headline' => 'Halo dunia',
        'bio_short' => 'Profil pengembang.',
        'is_available_for_hire' => true,
        'years_of_experience' => 5,
    ]);

    Project::create([
        'title' => 'Proyek contoh',
        'slug' => 'proyek-contoh',
        'short_description' => 'Deskripsi singkat proyek.',
        'description' => 'Penjelasan lengkap proyek.',
        'status' => 'published',
        'visibility' => 'public',
        'is_featured' => true,
        'sort_order' => 1,
        'published_at' => now(),
    ]);

    $this->withUnencryptedCookie('ayondev_locale', 'en')
        ->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->where('profile.headline', 'Halo dunia')
            ->where('featuredProjects.0.title', 'Proyek contoh')
        );
});
