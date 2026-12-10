<?php

use App\Models\User;
use App\Models\UserProfile;

it('renders homepage with interactive 3D identity props and authentic portrait asset', function () {
    $user = User::factory()->create([
        'name' => 'Muhammad Ayondi Ramadhan',
        'email' => 'admin@ayondev.com',
    ]);

    $profile = UserProfile::create([
        'user_id' => $user->id,
        'headline' => 'Senior Software Architect & Full-Stack Engineer',
        'bio_short' => 'Membangun arsitektur modular monolith.',
        'bio_full' => 'Deskripsi lengkap profil rekayasa sistem.',
        'location' => 'Indonesia',
        'contact_email' => 'contact@ayondev.com',
        'is_available_for_hire' => true,
        'years_of_experience' => 6,
    ]);

    $profile->socialLinks()->create([
        'platform' => 'GitHub',
        'url' => 'https://github.com/ayondev',
        'icon_name' => 'github',
        'sort_order' => 1,
        'is_visible' => true,
    ]);

    // Test HTTP 200 response
    $response = $this->get('/');
    $response->assertStatus(200);

    // Verify Inertia response delivers the profile data
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Home')
        ->has('profile')
        ->where('profile.headline', 'Senior Software Architect & Full-Stack Engineer')
        ->has('featuredProjects')
        ->has('featuredCertificates')
        ->has('latestArticles')
    );

    // Verify authoritative image asset exists
    expect(file_exists(public_path('images/ayondev.jpeg')))->toBeTrue();
});
