<?php

declare(strict_types=1);

use App\Models\User;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    Permission::firstOrCreate(['name' => 'settings.view', 'guard_name' => 'web']);
    Permission::firstOrCreate(['name' => 'settings.update', 'guard_name' => 'web']);
});

function customizerAdmin(): User
{
    $user = User::factory()->create();
    $user->givePermissionTo('settings.view', 'settings.update');
    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    return $user;
}

it('renders the visual customizer page for authorized administrators', function () {
    $user = customizerAdmin();

    $this->actingAs($user)
        ->get('/admin/customizer')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Customizer/Index')
            ->has('customizations.global')
            ->has('customizations.home')
            ->has('defaultCustomizations.global')
            ->has('sectionSchemas.home')
        );
});

it('persists section reordering and theme config for the home page', function () {
    $user = customizerAdmin();

    $this->actingAs($user)
        ->post('/admin/customizer', [
            'pages' => [
                'global' => [
                    'theme_config' => [
                        'accent_preset' => 'emerald',
                        'bloom_intensity' => 0.6,
                        'motion_level' => 'standard',
                        'border_radius' => 'soft',
                        'enable_3d' => true,
                        'enable_3d_mobile' => false,
                    ],
                ],
                'home' => [
                    'sections' => [
                        ['id' => 'projects', 'label' => 'Studi Kasus Proyek Terpilih', 'layout' => 'cards-3d', 'columns' => 2, 'visible' => true],
                        ['id' => 'hero', 'label' => 'Hero Identitas & Potret 3D', 'layout' => 'centered-3d', 'columns' => 1, 'visible' => true],
                        ['id' => 'expertise', 'label' => 'Pilar Rekayasa & TechSphere 3D', 'layout' => 'sticky-3d-list', 'columns' => 2, 'visible' => false],
                    ],
                    'content' => [
                        'hero_title' => 'Custom Title',
                    ],
                ],
            ],
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->actingAs($user)
        ->get('/admin/customizer')
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Customizer/Index')
            ->where('customizations.global.theme_config.accent_preset', 'emerald')
            ->where('customizations.global.theme_config.bloom_intensity', 0.6)
            ->where('customizations.global.theme_config.border_radius', 'soft')
            ->where('customizations.home.sections.0.id', 'projects')
            ->where('customizations.home.sections.0.layout', 'cards-3d')
            ->where('customizations.home.sections.1.id', 'hero')
            ->where('customizations.home.sections.1.layout', 'centered-3d')
            ->where('customizations.home.sections.2.visible', false)
            ->where('customizations.home.content.hero_title', 'Custom Title')
        );
});

it('rejects an invalid accent preset', function () {
    $user = customizerAdmin();

    $this->actingAs($user)
        ->post('/admin/customizer', [
            'pages' => [
                'global' => [
                    'theme_config' => [
                        'accent_preset' => 'neon-pink',
                    ],
                ],
            ],
        ])
        ->assertSessionHasErrors('pages.global.theme_config.accent_preset');
});

it('rejects an unrecognized page key', function () {
    $user = customizerAdmin();

    $this->actingAs($user)
        ->post('/admin/customizer', [
            'pages' => [
                'unknown-page' => [
                    'sections' => [],
                ],
            ],
        ])
        ->assertSessionHasErrors('pages');
});

it('forbids users without settings.update permission', function () {
    $user = User::factory()->create();
    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    $this->actingAs($user)
        ->post('/admin/customizer', [
            'pages' => [
                'global' => ['theme_config' => ['accent_preset' => 'cobalt']],
            ],
        ])
        ->assertForbidden();
});

it('resets a specific page customization back to defaults', function () {
    $user = customizerAdmin();

    $this->actingAs($user)->post('/admin/customizer', [
        'pages' => [
            'home' => [
                'content' => ['hero_title' => 'Modified Title'],
            ],
        ],
    ]);

    $this->actingAs($user)
        ->post('/admin/customizer/reset', ['page_key' => 'home'])
        ->assertRedirect()
        ->assertSessionHas('success');

    $this->actingAs($user)
        ->get('/admin/customizer')
        ->assertInertia(fn ($page) => $page
            ->where('customizations.home.is_customized', false)
        );
});

it('shares customizations and canCustomize flag on public pages', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('customizations.global')
            ->where('canCustomize', false)
        );

    $user = customizerAdmin();

    $this->actingAs($user)->post('/admin/customizer', [
        'pages' => [
            'global' => ['theme_config' => ['accent_preset' => 'teal']],
        ],
    ]);

    $this->actingAs($user)
        ->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('customizations.global')
            ->where('customizations.global.theme_config.accent_preset', 'teal')
            ->where('canCustomize', true)
        );
});

it('validates section layout against allowed schemas', function () {
    $user = customizerAdmin();

    $this->actingAs($user)
        ->post('/admin/customizer', [
            'pages' => [
                'home' => [
                    'sections' => [
                        ['id' => 'hero', 'label' => 'Test', 'layout' => 'invalid-layout-xyz', 'columns' => 2, 'visible' => true],
                    ],
                ],
            ],
        ])
        ->assertSessionHasErrors();
});
