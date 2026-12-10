<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;

it('rejects authenticator codes until server-side TOTP verification exists', function () {
    $user = User::factory()->create([
        'two_factor_confirmed_at' => now(),
    ]);

    $this->withSession(['two_factor_login_id' => $user->id])
        ->post('/two-factor-challenge', ['code' => '123456'])
        ->assertSessionHasErrors('recovery_code');

    $this->assertGuest();
});

it('logs in once with a valid recovery code and consumes it', function () {
    $user = User::factory()->create([
        'two_factor_confirmed_at' => now(),
        'two_factor_recovery_codes' => json_encode(['single-use-code']),
    ]);

    $this->withSession(['two_factor_login_id' => $user->id])
        ->post('/two-factor-challenge', ['recovery_code' => 'single-use-code'])
        ->assertRedirect('/admin');

    $this->assertAuthenticatedAs($user);
    expect(json_decode((string) $user->fresh()->two_factor_recovery_codes, true))->toBe([]);
});

it('does not authenticate when a recovery code is invalid', function () {
    $user = User::factory()->create([
        'two_factor_confirmed_at' => now(),
        'two_factor_recovery_codes' => json_encode(['single-use-code']),
    ]);

    $this->withSession(['two_factor_login_id' => $user->id])
        ->post('/two-factor-challenge', ['recovery_code' => 'invalid-code'])
        ->assertSessionHasErrors('recovery_code');

    $this->assertGuest();
});

it('encrypts two-factor secrets at rest and excludes them from model serialization', function () {
    $secret = 'private-two-factor-secret';
    $recoveryCodes = json_encode(['private-recovery-code']);
    $user = User::factory()->create([
        'two_factor_secret' => $secret,
        'two_factor_recovery_codes' => $recoveryCodes,
    ]);

    $storedSecret = DB::table('users')->where('id', $user->id)->value('two_factor_secret');
    $storedRecoveryCodes = DB::table('users')->where('id', $user->id)->value('two_factor_recovery_codes');

    expect($storedSecret)
        ->not->toContain($secret)
        ->and($storedRecoveryCodes)->not->toContain('private-recovery-code')
        ->and(Crypt::decryptString($storedSecret))->toBe($secret)
        ->and(Crypt::decryptString($storedRecoveryCodes))->toBe($recoveryCodes)
        ->and($user->fresh()->two_factor_secret)->toBe($secret)
        ->and($user->toArray())->not->toHaveKey('two_factor_secret')
        ->and($user->toArray())->not->toHaveKey('two_factor_recovery_codes');
});

it('keeps account contact and authentication secrets out of shared Inertia props', function () {
    $user = User::factory()->create([
        'is_active' => true,
        'two_factor_secret' => 'private-two-factor-secret',
        'two_factor_recovery_codes' => json_encode(['private-recovery-code']),
    ]);

    $this->actingAs($user)
        ->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.name', $user->name)
            ->missing('auth.user.email')
            ->missing('auth.user.password')
            ->missing('auth.user.two_factor_secret')
            ->missing('auth.user.two_factor_recovery_codes'));
});

it('rate limits repeated login attempts for one account and client', function () {
    $credentials = ['email' => 'owner@example.test', 'password' => 'incorrect-password'];

    foreach (range(1, 10) as $attempt) {
        $this->post('/login', $credentials)->assertSessionHasErrors('email');
    }

    $this->post('/login', $credentials)->assertTooManyRequests();
});

it('changes the password fingerprint after a successful reset', function () {
    $user = User::factory()->create();
    $previousFingerprint = $user->passwordFingerprint();
    $token = Password::broker()->createToken($user);

    $this->post('/reset-password', [
        'token' => $token,
        'email' => $user->email,
        'password' => 'New-Password-12345!',
        'password_confirmation' => 'New-Password-12345!',
    ])->assertRedirect(route('login'));

    $updatedUser = $user->fresh();

    expect($updatedUser->passwordFingerprint())->not->toBe($previousFingerprint)
        ->and(Hash::check('New-Password-12345!', $updatedUser->password))->toBeTrue();
});

it('ends an existing admin session after the account password changes', function () {
    $user = User::factory()->create(['is_active' => true]);
    $sessionFingerprint = $user->passwordFingerprint();

    $user->forceFill(['password' => Hash::make('Updated-Password-12345!')])->save();

    $this->actingAs($user)
        ->withSession(['auth.password_fingerprint' => $sessionFingerprint])
        ->get('/admin')
        ->assertRedirect(route('login'))
        ->assertSessionHas('status', __('messages.password_changed_relogin'));

    $this->assertGuest();
});
