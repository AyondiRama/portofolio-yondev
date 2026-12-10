<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Requests\Auth\TwoFactorChallengeRequest;
use App\Models\LoginHistory;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function showLogin(Request $request): Response
    {
        return Inertia::render('Auth/Login', [
            'status' => $request->session()->get('status'),
        ]);
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $user = Auth::user();
        if ($user && ! $user->is_active) {
            Auth::logout();

            return back()->withErrors([
                'email' => 'Akun Anda sedang dinonaktifkan oleh administrator.',
            ]);
        }

        if ($user && $user->two_factor_confirmed_at !== null) {
            Auth::logout();
            $request->session()->put([
                'two_factor_login_id' => $user->id,
                'two_factor_remember' => $request->boolean('remember'),
            ]);

            return redirect()->route('two-factor.login');
        }

        $request->session()->regenerate();
        if ($user instanceof User) {
            $request->session()->put('auth.password_fingerprint', $user->passwordFingerprint());
        }

        $this->recordSuccessfulLogin($request, (string) $request->input('email'));

        return redirect()->intended('/admin')->with('success', 'Selamat datang kembali di Dashboard CMS.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/')->with('success', 'Sesi Anda telah berhasil diakhiri.');
    }

    public function showForgotPassword(Request $request): Response
    {
        return Inertia::render('Auth/ForgotPassword', [
            'status' => $request->session()->get('status'),
        ]);
    }

    public function sendResetLink(ForgotPasswordRequest $request): RedirectResponse
    {
        $status = Password::sendResetLink($request->only('email'));

        $this->auditLogger->log(
            event: 'password_reset_requested',
            auditableType: User::class,
            auditableId: (int) (User::where('email', $request->string('email')->toString())->value('id') ?? 0),
            newValues: ['email' => $request->string('email')->toString(), 'status' => $status],
            request: $request,
        );

        return back()->with('status', 'Jika alamat surel tersebut terdaftar, tautan pengaturan ulang kata sandi telah dikirim sesuai konfigurasi mail server.');
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(ResetPasswordRequest $request): RedirectResponse
    {
        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return redirect()->route('login')->with('status', 'Kata sandi Anda berhasil diperbarui. Silakan masuk kembali.');
        }

        return back()->withErrors([
            'email' => __($status),
        ]);
    }

    public function showTwoFactorChallenge(Request $request): Response|RedirectResponse
    {
        if (! $request->session()->has('two_factor_login_id')) {
            return redirect()->route('login')->with('status', 'Silakan masuk menggunakan surel dan kata sandi terlebih dahulu.');
        }

        return Inertia::render('Auth/TwoFactor');
    }

    public function verifyTwoFactorChallenge(TwoFactorChallengeRequest $request): RedirectResponse
    {
        $userId = $request->session()->get('two_factor_login_id');
        if (! $userId) {
            return redirect()->route('login')->withErrors([
                'email' => 'Sesi verifikasi dua faktor telah kedaluwarsa. Silakan masuk ulang.',
            ]);
        }

        $user = User::find($userId);
        if (! $user) {
            $request->session()->forget(['two_factor_login_id', 'two_factor_remember']);

            return redirect()->route('login')->withErrors([
                'email' => 'Akun tidak ditemukan.',
            ]);
        }

        $recoveryInput = trim((string) $request->input('recovery_code', ''));
        $validRecoveryCodes = json_decode((string) ($user->two_factor_recovery_codes ?? '[]'), true) ?: [];

        if ($recoveryInput !== '' && in_array($recoveryInput, $validRecoveryCodes, true)) {
            $remainingCodes = array_values(array_diff($validRecoveryCodes, [$recoveryInput]));
            $user->forceFill(['two_factor_recovery_codes' => json_encode($remainingCodes)])->save();
        } else {
            return back()->withErrors([
                'recovery_code' => 'Kode pemulihan tidak cocok.',
            ]);
        }

        $remember = (bool) $request->session()->pull('two_factor_remember', false);
        $request->session()->forget('two_factor_login_id');

        Auth::login($user, $remember);
        $request->session()->regenerate();
        $request->session()->put('auth.password_fingerprint', $user->passwordFingerprint());
        $this->recordSuccessfulLogin($request, $user->email);

        return redirect()->intended('/admin')->with('success', 'Autentikasi dua faktor berhasil diverifikasi.');
    }

    private function recordSuccessfulLogin(Request $request, string $email): void
    {
        LoginHistory::create([
            'user_id' => Auth::id(),
            'email' => $email,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'status' => 'successful',
        ]);
    }
}
