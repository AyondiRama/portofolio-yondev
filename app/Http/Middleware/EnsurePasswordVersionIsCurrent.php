<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsurePasswordVersionIsCurrent
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User) {
            if (! $user->is_active) {
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()
                    ->route('login')
                    ->with('status', __('messages.account_deactivated_relogin'));
            }

            $sessionFingerprint = $request->session()->get('auth.password_fingerprint');

            if (
                ! is_string($sessionFingerprint)
                || ! hash_equals($user->passwordFingerprint(), $sessionFingerprint)
            ) {
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()
                    ->route('login')
                    ->with('status', __('messages.password_changed_relogin'));
            }
        }

        return $next($request);
    }
}
