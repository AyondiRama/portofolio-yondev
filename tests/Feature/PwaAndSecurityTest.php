<?php

declare(strict_types=1);

use App\Models\AuditLog;
use App\Models\User;

it('serves defensive security headers on public HTTP responses', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
    $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
    $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    $response->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');
    $response->assertHeader('Cross-Origin-Resource-Policy', 'same-origin');
    $response->assertHeader('X-Permitted-Cross-Domain-Policies', 'none');

    $csp = (string) $response->headers->get('Content-Security-Policy');
    expect($csp)->toContain("default-src 'self'");

    // Troika's 3D text workers rehydrate their modules with importScripts(blob:),
    // so script-src must allow blob: or every orbiting label silently disappears.
    expect(str($csp)->after('script-src ')->before(';')->toString())->toContain('blob:');

    // The Google Tag Manager container and GA endpoints must stay allow-listed, or the
    // tag loader is dropped by CSP and every page silently loses analytics coverage.
    expect($csp)->toContain('https://www.googletagmanager.com');
    expect(str($csp)->after('connect-src ')->before(';')->toString())
        ->toContain('https://www.google-analytics.com');
});

it('keeps authenticated responses out of shared and browser caches', function () {
    $guest = $this->get('/');
    expect((string) $guest->headers->get('Cache-Control'))->not->toContain('no-store');

    $user = User::factory()->create();
    $response = $this->actingAs($user)
        ->withSession(['auth.password_fingerprint' => $user->passwordFingerprint()])
        ->get('/admin');
    expect((string) $response->headers->get('Cache-Control'))->toContain('no-store');
});

it('verifies PWA manifest, service worker and offline assets are present and valid', function () {
    // 1. Manifest file
    $manifestPath = public_path('manifest.webmanifest');
    expect(file_exists($manifestPath))->toBeTrue();

    $manifestData = json_decode((string) file_get_contents($manifestPath), true);
    expect($manifestData)->toBeArray();
    expect($manifestData['short_name'])->toBe('AYONDEV');
    expect($manifestData['display'])->toBe('standalone');
    expect($manifestData['icons'])->toBeArray()->not->toBeEmpty();

    // 2. Service Worker file
    $swPath = public_path('sw.js');
    expect(file_exists($swPath))->toBeTrue();
    expect(file_get_contents($swPath))->toContain('CACHE_NAME');

    // 3. Offline HTML fallback
    $offlinePath = public_path('offline.html');
    expect(file_exists($offlinePath))->toBeTrue();
    expect(file_get_contents($offlinePath))->toContain('OFFLINE MODE ACTIVE');

    // 4. Icons
    expect(file_exists(public_path('icons/icon-192x192.png')))->toBeTrue();
    expect(file_exists(public_path('icons/icon-512x512.png')))->toBeTrue();
    expect(file_exists(public_path('icons/apple-touch-icon.png')))->toBeTrue();
});

it('enforces rate limiting on login attempts to defend against brute force', function () {
    User::factory()->create([
        'email' => 'victim@ayondev.com',
        'password' => bcrypt('CorrectPassword123!'),
    ]);

    // Send 5 failed attempts
    for ($i = 0; $i < 5; $i++) {
        $response = $this->post('/login', [
            'email' => 'victim@ayondev.com',
            'password' => 'WrongPassword',
        ]);
        $response->assertSessionHasErrors('email');
    }

    // The 6th attempt should be blocked by rate limiting
    $blocked = $this->post('/login', [
        'email' => 'victim@ayondev.com',
        'password' => 'WrongPassword',
    ]);

    $blocked->assertSessionHasErrors('email');
    $errors = session('errors')->get('email');
    expect($errors[0])->toContain('Terlalu banyak percobaan');
});

it('validates contact inquiry submissions and creates secure audit trail', function () {
    $payload = [
        'name' => 'Dr. Alexander Vance',
        'email' => 'alex.vance@enterprise.com',
        'subject' => 'Konsultasi Arsitektur Modular Monolith',
        'message' => 'Halo Muhammad Ayondi, kami ingin menjadwalkan sesi konsultasi sistem arsitektur berskala besar.',
    ];

    $response = $this->post('/contact', $payload);

    $response->assertSessionHasNoErrors();
    $response->assertSessionHas('success');

    // Verify audit record created
    expect(AuditLog::where('event', 'contact_inquiry_submitted')->exists())->toBeTrue();
});

it('permits local Vite dev origins in CSP only during local environment', function () {
    $testingCsp = (string) $this->get('/')->assertOk()->headers->get('Content-Security-Policy');
    expect($testingCsp)
        ->toContain("default-src 'self'")
        ->not->toContain('http://127.0.0.1:*');

    $hotPath = public_path('hot');
    $hadHot = is_file($hotPath);
    $previousHot = $hadHot ? file_get_contents($hotPath) : null;

    app()->detectEnvironment(fn () => 'local');

    try {
        file_put_contents($hotPath, "http://127.0.0.1:5173\n");

        $localCsp = (string) $this->get('/')->assertOk()->headers->get('Content-Security-Policy');

        expect($localCsp)
            ->toContain('http://127.0.0.1:5173')
            ->toContain('ws://127.0.0.1:5173')
            ->not->toContain('[::1]');
    } finally {
        app()->detectEnvironment(fn () => 'testing');

        if ($hadHot && is_string($previousHot)) {
            file_put_contents($hotPath, $previousHot);
        } elseif (! $hadHot && is_file($hotPath)) {
            unlink($hotPath);
        }
    }
});
