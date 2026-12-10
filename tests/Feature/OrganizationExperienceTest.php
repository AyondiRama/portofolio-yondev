<?php

declare(strict_types=1);

use App\Models\Experience;
use App\Models\User;
use Spatie\Permission\Models\Permission;

function organizationCareerEntry(array $overrides = []): Experience
{
    return Experience::create(array_merge([
        'experience_type' => 'organization',
        'company_name' => 'UKM Coder Telkom University Surabaya',
        'position' => 'Anggota Humas dan Promosi',
        'employment_type' => 'part_time',
        'location' => 'Surabaya, Jawa Timur',
        'is_remote' => false,
        'start_date' => '2024-11-01',
        'end_date' => '2024-12-31',
        'is_current' => false,
        'description' => 'Mengelola promosi dan komunikasi.',
        'responsibilities' => 'Mengelola promosi.',
        'outcomes' => '114 peserta dari 120 pendaftar.',
        'sort_order' => 1,
    ], $overrides));
}

function organizationCareerUser(bool $canUpdate = true): User
{
    $permission = Permission::firstOrCreate([
        'name' => 'profile.update',
        'guard_name' => 'web',
    ]);
    $user = User::factory()->create();

    if ($canUpdate) {
        $user->givePermissionTo($permission);
    }

    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    return $user;
}

it('shows organization experience separately from professional work', function (): void {
    $organization = organizationCareerEntry();
    organizationCareerEntry([
        'experience_type' => 'professional',
        'company_name' => 'Weza Group',
        'position' => 'Junior Programmer',
        'responsibilities' => null,
        'outcomes' => null,
    ]);

    $this->get(route('organizations.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/Organizations/Index')
            ->has('organizations', 1)
            ->where('organizations.0.id', $organization->id)
            ->where('organizations.0.responsibilities', 'Mengelola promosi.')
        );

    $this->get(route('about'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/About')
            ->has('experiences', 1)
            ->where('experiences.0.company_name', 'Weza Group')
        );
});

it('stores organization responsibilities and outcomes through the career CMS', function (): void {
    $user = organizationCareerUser();

    $this->actingAs($user)
        ->post(route('admin.career.experiences.store'), [
            'experience_type' => 'organization',
            'company_name' => 'BEM KEMA Telkom University Surabaya',
            'position' => 'Research Team Member',
            'location' => 'Surabaya, Jawa Timur',
            'start_date' => '2025-09-01',
            'end_date' => '2025-09-30',
            'is_current' => false,
            'description' => 'Terlibat dalam riset teknologi.',
            'responsibilities' => 'Mengembangkan Portal Santri Cerdas.',
            'outcomes' => 'Portal absensi dan monitoring siswa.',
        ])
        ->assertRedirect(route('admin.career.index'));

    $this->assertDatabaseHas('experiences', [
        'experience_type' => 'organization',
        'company_name' => 'BEM KEMA Telkom University Surabaya',
        'responsibilities' => 'Mengembangkan Portal Santri Cerdas.',
        'outcomes' => 'Portal absensi dan monitoring siswa.',
    ]);
});

it('rejects an unsupported experience type without creating a record', function (): void {
    $user = organizationCareerUser();

    $this->actingAs($user)
        ->post(route('admin.career.experiences.store'), [
            'experience_type' => 'volunteer',
            'company_name' => 'Community Group',
            'position' => 'Volunteer',
            'employment_type' => 'part_time',
            'start_date' => '2025-01-01',
            'is_current' => false,
        ])
        ->assertSessionHasErrors('experience_type');

    $this->assertDatabaseCount('experiences', 0);
});

it('forbids users without profile update permission from adding organization experience', function (): void {
    $user = organizationCareerUser(canUpdate: false);

    $this->actingAs($user)
        ->post(route('admin.career.experiences.store'), [
            'experience_type' => 'organization',
            'company_name' => 'Community Group',
            'position' => 'Volunteer',
            'start_date' => '2025-01-01',
            'is_current' => false,
        ])
        ->assertForbidden();

    $this->assertDatabaseCount('experiences', 0);
});
