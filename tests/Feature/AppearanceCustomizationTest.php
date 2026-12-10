<?php

use App\Models\SiteSetting;
use App\Models\User;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    Permission::firstOrCreate(['name' => 'settings.update', 'guard_name' => 'web']);
});

function settingsAdministrator(): User
{
    $user = User::factory()->create();
    $user->givePermissionTo('settings.update');
    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    return $user;
}

it('persists appearance customization for an authorized administrator', function () {
    $user = settingsAdministrator();

    $this->actingAs($user)
        ->post('/admin/settings/appearance', [
            'motion_intensity' => 'subtle',
            'enable_ambient_3d' => false,
            'enable_section_3d' => true,
            'hero_portrait_position' => 'left',
            'section_order' => ['projects', 'hero', 'expertise'],
            'hidden_sections' => ['articles'],
            'content' => [
                'hero' => [
                    'name' => 'Ayondi Ramadhan',
                    'headline' => 'Software Architect',
                    'bio_short' => 'Ringkasan singkat.',
                    'availability_text' => 'Terbuka untuk diskusi.',
                ],
            ],
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $stored = json_decode(SiteSetting::where('key', 'appearance')->value('value'), true);

    expect($stored['motion_intensity'])->toBe('subtle');
    expect($stored['hero_portrait_position'])->toBe('left');
    expect($stored['enable_ambient_3d'])->toBeFalse();
    expect($stored['hidden_sections'])->toBe(['articles']);
    expect($stored['section_order'][0])->toBe('projects');
    // Sections omitted from the payload are appended so none silently disappear.
    expect($stored['section_order'])->toContain('credentials', 'articles');
    expect($stored['content']['hero']['name'])->toBe('Ayondi Ramadhan');
    expect($stored['content']['nav']['home'])->toBe('');
});

it('rejects an unsupported motion intensity', function () {
    $user = settingsAdministrator();

    $this->actingAs($user)
        ->post('/admin/settings/appearance', [
            'motion_intensity' => 'extreme',
            'hero_portrait_position' => 'right',
            'section_order' => ['hero'],
        ])
        ->assertSessionHasErrors('motion_intensity');
});

it('rejects an unknown section key', function () {
    $user = settingsAdministrator();

    $this->actingAs($user)
        ->post('/admin/settings/appearance', [
            'motion_intensity' => 'full',
            'hero_portrait_position' => 'right',
            'section_order' => ['hero', 'unknown-section'],
        ])
        ->assertSessionHasErrors('section_order.1');
});

it('forbids users without the settings.update permission', function () {
    $user = User::factory()->create();
    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    $this->actingAs($user)
        ->post('/admin/settings/appearance', [
            'motion_intensity' => 'full',
            'hero_portrait_position' => 'right',
            'section_order' => ['hero'],
        ])
        ->assertForbidden();
});

it('exposes the saved appearance on the public homepage', function () {
    $user = settingsAdministrator();

    $this->actingAs($user)->post('/admin/settings/appearance', [
        'motion_intensity' => 'off',
        'enable_ambient_3d' => false,
        'enable_section_3d' => false,
        'hero_portrait_position' => 'hidden',
        'section_order' => ['hero', 'expertise', 'projects', 'credentials', 'articles'],
        'hidden_sections' => [],
        'content' => [
            'hero' => [
                'name' => '',
                'headline' => '',
                'bio_short' => '',
                'availability_text' => '',
            ],
        ],
    ]);

    $this->get('/')->assertInertia(fn ($page) => $page
        ->component('Public/Home')
        ->where('settings.appearance.motion_intensity', 'off')
        ->where('settings.appearance.hero_portrait_position', 'hidden')
        ->where('settings.appearance.enable_ambient_3d', false)
    );
});
