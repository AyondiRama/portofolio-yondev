<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    config([
        'app.admin.email' => 'admin@example.test',
        'app.admin.password' => 'test-only-admin-password',
    ]);
});

it('seeds exactly one admin role and one operator account', function () {
    $this->seed();

    expect(Role::query()->pluck('name')->all())->toBe(['admin'])
        ->and(User::count())->toBe(1);

    $admin = User::sole();

    expect($admin->email)->toBe('admin@example.test')
        ->and($admin->hasRole('admin'))->toBeTrue()
        ->and(Hash::check('test-only-admin-password', $admin->password))->toBeTrue()
        ->and($admin->getAllPermissions()->count())->toBe(Permission::count());
});

it('signs the seeded administrator in with the configured credentials', function () {
    $this->seed();

    $this->post('/login', [
        'email' => 'admin@example.test',
        'password' => 'test-only-admin-password',
    ])
        ->assertRedirect('/admin')
        ->assertSessionHas('auth.password_fingerprint', User::sole()->passwordFingerprint());

    $this->assertAuthenticated();
});

it('requires explicit bootstrap credentials before seeding', function () {
    config([
        'app.admin.email' => '',
        'app.admin.password' => '',
    ]);

    expect(fn () => $this->seed())
        ->toThrow(RuntimeException::class, 'Configure ADMIN_EMAIL and ADMIN_PASSWORD');
});

it('deactivates the legacy seeded administrator when a new email is configured', function () {
    $legacyAdmin = User::factory()->create(['email' => 'admin@ayondev.com']);
    $legacyPasswordHash = $legacyAdmin->password;

    $this->seed();

    $retiredAdmin = $legacyAdmin->fresh();

    expect($retiredAdmin->is_active)->toBeFalse()
        ->and($retiredAdmin->password)->not->toBe($legacyPasswordHash);
});
