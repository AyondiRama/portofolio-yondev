<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Article;
use App\Models\AuditLog;
use App\Models\Certificate;
use App\Models\Experience;
use App\Models\IntegrationSyncLog;
use App\Models\LoginHistory;
use App\Models\Project;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\AuditLogger;
use App\Support\OpaqueRouteKey;
use Database\Seeders\PortfolioContentSeeder;
use Spatie\Permission\Models\Permission;

function grantPermissionsForTest(array $permissions): User
{
    $user = User::factory()->create();

    foreach ($permissions as $permissionName) {
        $permission = Permission::firstOrCreate([
            'name' => $permissionName,
            'guard_name' => 'web',
        ]);
        $user->givePermissionTo($permission);
    }

    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    return $user;
}

it('seeds Forage job simulation experiences and certificates and exposes them publicly', function (): void {
    $admin = User::factory()->create();
    config()->set('app.admin.email', $admin->email);

    $this->seed(PortfolioContentSeeder::class);

    expect(Experience::where('experience_type', 'job_simulation')->count())->toBe(2);
    expect(Certificate::whereIn('verification_code', ['FORAGE-COMMBANK-2026', 'FORAGE-DATACOM-2026'])->count())->toBe(2);

    $workshopAchievement = Achievement::where('title', 'Pembicara Workshop Linux - Building a Powerful Server with NGINX')->first();
    expect($workshopAchievement)->not->toBeNull()
        ->and($workshopAchievement->issuer)->toBe('HIMATIKA - Universitas Muhammadiyah Sidoarjo')
        ->and($workshopAchievement->date->toDateString())->toBe('2025-04-26')
        ->and($workshopAchievement->certificate_url)->toBe('/documentation#documentation-speaker-workshop-heading');

    $profile = UserProfile::first();
    expect($profile)->not->toBeNull()
        ->and($profile->resume_path)->toBe('resumes/CV_Muhammad_Ayondi_Ramadhan_ATS.pdf')
        ->and($profile->phone)->toBe('+6281353502244');

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/Home')
            ->where('profile.resume_path', 'resumes/CV_Muhammad_Ayondi_Ramadhan_ATS.pdf')
            ->where('profile.phone', '+6281353502244')
        );

    $this->get(route('certificates.index'))->assertOk();
    $this->get(route('contact'))->assertOk();
    $this->get(route('documentation.index'))->assertOk();

    $this->get(route('experience.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/Experience/Index')
            ->has('jobSimulations', 2)
        );

    $this->get(route('about'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Public/About')
            ->has('jobSimulations', 2)
            ->where('profile.resume_path', 'resumes/CV_Muhammad_Ayondi_Ramadhan_ATS.pdf')
            ->where('profile.phone', '+6281353502244')
        );
});

it('allows storing job_simulation experiences in career CMS without employment_type', function (): void {
    $user = grantPermissionsForTest(['profile.update']);

    $this->actingAs($user)
        ->post(route('admin.career.experiences.store'), [
            'experience_type' => 'job_simulation',
            'company_name' => 'Forage Partner Lab',
            'position' => 'Cloud Architecture Simulation',
            'location' => 'Online (Forage)',
            'start_date' => '2026-12-01',
            'end_date' => '2026-12-07',
            'is_current' => false,
            'description' => 'Menyelesaikan simulasi arsitektur cloud.',
            'responsibilities' => "Mendesain topologi.\nMeninjau keamanan.",
            'outcomes' => 'Dokumen arsitektur terverifikasi.',
        ])
        ->assertRedirect(route('admin.career.index'));

    $created = Experience::where('company_name', 'Forage Partner Lab')->first();

    expect($created)->not->toBeNull()
        ->and($created->experience_type)->toBe('job_simulation')
        ->and($created->responsibilities)->toContain('Mendesain topologi.');
});

it('rejects non-http URLs on certificate and project submissions', function (): void {
    $user = grantPermissionsForTest(['certificates.create', 'projects.create']);

    $this->actingAs($user)
        ->post(route('admin.certificates.store'), [
            'title' => 'Unsafe URL Test',
            'issuer' => 'Forage',
            'credential_url' => 'javascript://comment%0aalert(1)',
            'issue_date' => '2026-12-06',
            'does_not_expire' => true,
            'status' => 'active',
        ])
        ->assertSessionHasErrors('credential_url');

    $this->actingAs($user)
        ->post(route('admin.projects.store'), [
            'title' => 'Unsafe Project URL',
            'short_description' => 'Ringkasan proyek.',
            'description' => 'Deskripsi lengkap proyek.',
            'status' => 'draft',
            'visibility' => 'private',
            'demo_url' => 'javascript://comment%0aalert(1)',
            'repository_url' => 'ftp://example.com/repo.git',
        ])
        ->assertSessionHasErrors(['demo_url', 'repository_url']);
});

it('records a login history entry after two-factor challenge verification', function (): void {
    $user = User::factory()->create([
        'two_factor_confirmed_at' => now(),
        'two_factor_recovery_codes' => json_encode(['RECOVERY-CODE-1234']),
    ]);

    $this->withSession(['two_factor_login_id' => $user->id])
        ->post(route('two-factor.verify'), [
            'recovery_code' => 'RECOVERY-CODE-1234',
        ])
        ->assertRedirect('/admin');

    expect(LoginHistory::where('user_id', $user->id)->where('status', 'successful')->exists())->toBeTrue();
});

it('enforces scope-bound opaque route keys and blocks raw ID enumeration on admin CRUD URLs', function (): void {
    $user = grantPermissionsForTest(['projects.update', 'certificates.delete']);

    $project = Project::create([
        'title' => 'Opaque Security Project',
        'slug' => 'opaque-security-project',
        'short_description' => 'Ringkasan singkat.',
        'description' => 'Deskripsi lengkap.',
        'status' => 'published',
        'visibility' => 'public',
    ]);

    $certificate = Certificate::create([
        'title' => 'Opaque Cert',
        'issuer' => 'Forage',
        'verification_code' => 'OPAQUE-CERT-1',
        'issue_date' => '2026-12-06',
        'does_not_expire' => true,
        'status' => 'active',
        'private_file_path' => '',
    ]);

    expect($project->routeKey())
        ->not->toBe((string) $project->id)
        ->and(OpaqueRouteKey::decode(Project::class, $project->routeKey()))->toBe($project->id)
        ->and(OpaqueRouteKey::decode(User::class, $project->routeKey()))->toBeNull();

    $this->actingAs($user)->get("/admin/projects/{$project->id}/edit")->assertNotFound();
    $this->actingAs($user)->get("/admin/projects/{$certificate->routeKey()}/edit")->assertNotFound();
    $this->actingAs($user)->delete("/admin/certificates/{$certificate->id}")->assertNotFound();

    $this->actingAs($user)
        ->get(route('admin.projects.edit', $project))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('project.route_key', $project->routeKey()));
});

it('prevents private user fields, heavy blobs, and audit secrets from leaking across responses', function (): void {
    $admin = grantPermissionsForTest(['dashboard.view']);
    $admin->forceFill([
        'email' => 'secret-admin-mail@ayondev.test',
        'two_factor_confirmed_at' => now(),
    ])->save();

    UserProfile::create([
        'user_id' => $admin->id,
        'headline' => 'System Architect',
        'bio_short' => 'Portfolio profile.',
        'location' => 'Surabaya',
    ]);

    $article = Article::create([
        'author_id' => $admin->id,
        'title' => 'Lean Query Article',
        'slug' => 'lean-query-article',
        'excerpt' => 'Ringkasan artikel.',
        'content' => 'SUPER_LONG_ARTICLE_BODY_MARKER',
        'status' => 'published',
        'published_at' => now(),
    ]);

    $project = Project::create([
        'title' => 'Lean Project',
        'slug' => 'lean-project',
        'short_description' => 'Ringkasan proyek.',
        'description' => 'FULL_PROJECT_DESCRIPTION_MARKER',
        'status' => 'published',
        'visibility' => 'public',
    ]);

    $this->get('/')
        ->assertOk()
        ->assertDontSee('secret-admin-mail@ayondev.test')
        ->assertDontSee('SUPER_LONG_ARTICLE_BODY_MARKER')
        ->assertDontSee('FULL_PROJECT_DESCRIPTION_MARKER');

    $this->get('/blog')
        ->assertOk()
        ->assertDontSee('SUPER_LONG_ARTICLE_BODY_MARKER');

    $this->get('/projects')
        ->assertOk()
        ->assertDontSee('FULL_PROJECT_DESCRIPTION_MARKER');

    $this->get("/blog/{$article->slug}")
        ->assertOk()
        ->assertDontSee('secret-admin-mail@ayondev.test');

    $this->get('/verify')
        ->assertOk()
        ->assertHeader('Referrer-Policy', 'no-referrer');

    $this->actingAs($admin)
        ->get('/admin')
        ->assertOk()
        ->assertHeader('Referrer-Policy', 'no-referrer');

    $audit = app(AuditLogger::class)->log(
        event: 'updated',
        auditableType: User::class,
        auditableId: $admin->id,
        newValues: [
            'name' => $admin->name,
            'password' => 'plain-secret-password',
            'private_file_path' => 'certificates/secret.pdf',
            'nested' => ['token' => 'secret-token-value'],
        ],
    );

    expect($audit->new_values['password'])->toBe('[REDACTED]')
        ->and($audit->new_values['private_file_path'])->toBe('[REDACTED]')
        ->and($audit->new_values['nested']['token'])->toBe('[REDACTED]')
        ->and($audit->new_values['name'])->toBe($admin->name);
});

it('prunes aged operational logs cleanly to protect Neon storage and respects CIDR trusted proxies', function (): void {
    $staleAudit = AuditLog::create([
        'event' => 'old_event',
        'auditable_type' => User::class,
        'auditable_id' => 1,
        'created_at' => now()->subDays(95),
    ]);
    $freshAudit = AuditLog::create([
        'event' => 'fresh_event',
        'auditable_type' => User::class,
        'auditable_id' => 1,
        'created_at' => now()->subDays(5),
    ]);

    $staleLogin = LoginHistory::create([
        'email' => 'old@ayondev.test',
        'ip_address' => '127.0.0.1',
        'status' => 'success',
        'attempted_at' => now()->subDays(95),
    ]);
    $freshLogin = LoginHistory::create([
        'email' => 'fresh@ayondev.test',
        'ip_address' => '127.0.0.1',
        'status' => 'success',
        'attempted_at' => now()->subDays(2),
    ]);

    $staleSync = IntegrationSyncLog::create([
        'service_name' => 'github',
        'status' => 'success',
        'items_synced' => 5,
        'executed_at' => now()->subDays(65),
    ]);
    $freshSync = IntegrationSyncLog::create([
        'service_name' => 'github',
        'status' => 'success',
        'items_synced' => 5,
        'executed_at' => now()->subDays(10),
    ]);

    $this->artisan('model:prune')->assertSuccessful();

    expect(AuditLog::find($staleAudit->id))->toBeNull()
        ->and(AuditLog::find($freshAudit->id))->not->toBeNull()
        ->and(LoginHistory::find($staleLogin->id))->toBeNull()
        ->and(LoginHistory::find($freshLogin->id))->not->toBeNull()
        ->and(IntegrationSyncLog::find($staleSync->id))->toBeNull()
        ->and(IntegrationSyncLog::find($freshSync->id))->not->toBeNull();

    config()->set('app.trusted_proxies', ['10.0.0.0/8']);

    $this->withServerVariables([
        'REMOTE_ADDR' => '10.0.0.4',
        'HTTP_X_FORWARDED_PROTO' => 'https',
        'HTTP_X_FORWARDED_FOR' => '203.0.113.10',
    ])->get('/up')->assertOk();
});
