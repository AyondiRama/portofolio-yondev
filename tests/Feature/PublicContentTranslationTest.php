<?php

use App\Models\Project;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\ContentTranslationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    Cache::flush();
    Http::preventStrayRequests();

    Http::fake(function (Request $request) {
        $payload = (string) $request['q'];
        $translated = str_replace(
            ['Halo dunia', 'Proyek contoh', 'Deskripsi singkat proyek.'],
            ['Hello world', 'Example project', 'A short project description.'],
            $payload,
        );

        return Http::response([[["{$translated}\n", $payload]]], 200);
    });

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
});

it('serves original Indonesian content to default visitors', function (): void {
    $this->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->where('profile.headline', 'Halo dunia')
            ->where('featuredProjects.0.title', 'Proyek contoh')
        );
});

it('auto translates content when the visitor selects English', function (): void {
    $this->withUnencryptedCookie('ayondev_locale', 'en')
        ->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->where('profile.headline', 'Hello world')
            ->where('featuredProjects.0.title', 'Example project')
            ->where('featuredProjects.0.short_description', 'A short project description.')
        );
});

it('keeps protected brand names intact after translation', function (): void {
    Http::fake(function (Request $request) {
        return Http::response([[(string) $request['q']]], 200);
    });

    $translated = app(ContentTranslationService::class)
        ->translate('Bekerja di Aras ITC dan Telkom University bersama Muhammad Ayondi Ramadhan.');

    expect($translated)
        ->toContain('Aras ITC')
        ->toContain('Telkom University')
        ->toContain('Muhammad Ayondi Ramadhan')
        ->not->toContain('TRM_');
});

it('caches translations so repeat visits do not call the translation endpoint again', function (): void {
    $this->withUnencryptedCookie('ayondev_locale', 'en')->get('/')->assertOk();
    $requestsAfterFirstVisit = Http::recorded()->count();

    $this->withUnencryptedCookie('ayondev_locale', 'en')->get('/')->assertOk();

    expect(Http::recorded()->count())->toBe($requestsAfterFirstVisit);
});
