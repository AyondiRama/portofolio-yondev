<?php

declare(strict_types=1);

use App\Models\Certificate;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    Permission::firstOrCreate(['name' => 'certificates.update', 'guard_name' => 'web']);
    Storage::fake('local');
    Storage::fake('public');
});

function credentialAdministrator(): User
{
    $user = User::factory()->create();
    $user->givePermissionTo('certificates.update');
    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    return $user;
}

/**
 * @param  array<string, mixed>  $overrides
 */
function certificateForCredential(array $overrides = []): Certificate
{
    return Certificate::create(array_merge([
        'title' => 'AWS Certified Solutions Architect',
        'issuer' => 'Amazon Web Services',
        'credential_id' => 'AWS-9941-XYZ',
        'credential_url' => 'https://aws.amazon.com/verification',
        'verification_code' => 'CERT-'.strtoupper(Str::random(8)),
        'issue_date' => now()->subYear()->toDateString(),
        'does_not_expire' => true,
        'status' => 'active',
        'private_file_path' => 'certificates/original.pdf',
    ], $overrides));
}

it('generates a second-layer credential with a hashed secret and both artifacts', function () {
    Storage::disk('local')->put('certificates/original.pdf', '%PDF-1.4 certificate payload');

    $certificate = certificateForCredential();

    $this->actingAs(credentialAdministrator())
        ->post("/admin/certificates/{$certificate->routeKey()}/credential", [
            'holder_name' => 'Muhammad Ayondi Ramadhan',
            'placement' => 'both',
        ])
        ->assertRedirect()
        ->assertSessionHas('credential');

    $credential = session('credential');

    expect($credential['code'])->toMatch('/^AYONDEV\([A-Z0-9]{6}\)$/')
        ->and($credential['secret'])->toHaveLength(40)
        ->and($credential['fingerprint'])->toMatch('/^[A-F0-9]{4}(-[A-F0-9]{4}){3}$/');

    $certificate->refresh();

    expect($certificate->holder_name)->toBe('Muhammad Ayondi Ramadhan')
        ->and($certificate->app_credential_code)->toBe($credential['code'])
        ->and($certificate->app_credential_secret_hash)->not->toBe($credential['secret'])
        ->and(Hash::check($credential['secret'], $certificate->app_credential_secret_hash))->toBeTrue()
        ->and($certificate->locked_file_path)->toContain('ayondev')
        ->and($certificate->credential_thumbnail_path)->toEndWith('.svg');

    Storage::disk('local')->assertExists($certificate->locked_file_path);
    Storage::disk('public')->assertExists($certificate->credential_thumbnail_path);

    expect(Storage::disk('public')->get($certificate->credential_thumbnail_path))
        ->toContain($credential['code'])
        ->toContain('Muhammad Ayondi Ramadhan');
});

it('requires the certificates.update permission to generate a credential', function () {
    $certificate = certificateForCredential();
    $user = User::factory()->create();
    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    $this->actingAs($user)
        ->post("/admin/certificates/{$certificate->routeKey()}/credential", [
            'holder_name' => 'Tanpa Izin',
            'placement' => 'filename',
        ])
        ->assertForbidden();

    expect($certificate->fresh()->app_credential_code)->toBeNull();
});

it('only opens the locked archive with the matching secret key', function () {
    Storage::disk('local')->put('certificates/original.pdf', '%PDF-1.4 certificate payload');
    $certificate = certificateForCredential();

    $this->actingAs(credentialAdministrator())
        ->post("/admin/certificates/{$certificate->routeKey()}/credential", [
            'holder_name' => 'Muhammad Ayondi Ramadhan',
            'placement' => 'filename',
        ]);

    $secret = session('credential')['secret'];
    $url = "/verify/{$certificate->verification_code}/archive";

    $this->get($url.'?key='.urlencode($secret))->assertStatus(405);
    $this->post($url, ['key' => 'salah'])->assertForbidden();

    expect($certificate->verifications()->count())->toBe(0);

    $this->post($url, ['key' => $secret])
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');

    expect($certificate->verifications()->count())->toBe(1);
});

it('revokes the previous key when a credential is regenerated', function () {
    Storage::disk('local')->put('certificates/original.pdf', '%PDF-1.4 certificate payload');
    $certificate = certificateForCredential();
    $admin = credentialAdministrator();

    $this->actingAs($admin)->post("/admin/certificates/{$certificate->routeKey()}/credential", [
        'holder_name' => 'Muhammad Ayondi Ramadhan',
        'placement' => 'both',
    ]);
    $first = session('credential');
    $oldArchive = $certificate->fresh()->locked_file_path;

    $this->actingAs($admin)->post("/admin/certificates/{$certificate->routeKey()}/credential", [
        'holder_name' => 'Muhammad Ayondi Ramadhan',
        'placement' => 'both',
    ]);
    $second = session('credential');

    expect($second['code'])->not->toBe($first['code'])
        ->and($second['secret'])->not->toBe($first['secret']);

    Storage::disk('local')->assertMissing($oldArchive);

    $url = "/verify/{$certificate->fresh()->verification_code}/archive";

    $this->post($url, ['key' => $first['secret']])->assertForbidden();
    $this->post($url, ['key' => $second['secret']])->assertOk();
});

it('never exposes the secret hash or private file path on public pages', function () {
    Storage::disk('local')->put('certificates/original.pdf', '%PDF-1.4 certificate payload');
    $certificate = certificateForCredential();

    $this->actingAs(credentialAdministrator())
        ->post("/admin/certificates/{$certificate->routeKey()}/credential", [
            'holder_name' => 'Muhammad Ayondi Ramadhan',
            'placement' => 'both',
        ]);

    $credential = session('credential');
    $certificate->refresh();

    $this->get('/certificates')
        ->assertOk()
        ->assertSee($certificate->app_credential_code)
        ->assertDontSee($certificate->app_credential_secret_hash)
        ->assertDontSee($credential['secret'])
        ->assertDontSee('certificates/original.pdf');

    $this->get('/verify?code='.$certificate->verification_code)
        ->assertOk()
        ->assertSee($certificate->app_credential_code)
        ->assertDontSee($credential['secret'])
        ->assertDontSee($certificate->app_credential_secret_hash);
});

it('rejects an invalid placement value', function () {
    $certificate = certificateForCredential();

    $this->actingAs(credentialAdministrator())
        ->post("/admin/certificates/{$certificate->routeKey()}/credential", [
            'holder_name' => 'Muhammad Ayondi Ramadhan',
            'placement' => 'sticker',
        ])
        ->assertSessionHasErrors('placement');

    expect($certificate->fresh()->app_credential_code)->toBeNull();
});
