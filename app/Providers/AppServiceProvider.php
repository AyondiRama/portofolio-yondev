<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Model::preventLazyLoading(! app()->isProduction());

        RateLimiter::for('web', fn (Request $request) => Limit::perMinute(240)
            ->by('web:'.$request->ip()));

        RateLimiter::for('api', fn (Request $request) => [
            Limit::perMinute(60)->by('api-user:'.($request->user()?->getAuthIdentifier() ?? 'guest').':'.$request->ip()),
            Limit::perMinute(120)->by('api-ip:'.$request->ip()),
        ]);

        RateLimiter::for('login', fn (Request $request) => [
            Limit::perMinute(10)->by('login-account:'.Str::lower($request->string('email')->toString()).':'.$request->ip()),
            Limit::perMinute(30)->by('login-ip:'.$request->ip()),
        ]);

        RateLimiter::for('admin', fn (Request $request) => [
            Limit::perMinute(120)->by('admin-user:'.($request->user()?->getAuthIdentifier() ?? 'guest').':'.$request->ip()),
            Limit::perMinute(300)->by('admin-ip:'.$request->ip()),
        ]);

        RateLimiter::for('write', fn (Request $request) => [
            Limit::perMinute(30)->by('write-user:'.($request->user()?->getAuthIdentifier() ?? 'guest').':'.$request->ip()),
            Limit::perMinute(60)->by('write-ip:'.$request->ip()),
        ]);

        RateLimiter::for('upload', fn (Request $request) => [
            Limit::perMinute(6)->by('upload-user:'.($request->user()?->getAuthIdentifier() ?? 'guest').':'.$request->ip()),
            Limit::perMinute(20)->by('upload-ip:'.$request->ip()),
        ]);

        RateLimiter::for('verification', fn (Request $request) => Limit::perMinute(30)
            ->by('verification:'.$request->ip()));

        RateLimiter::for('credential-download', fn (Request $request) => Limit::perMinute(10)
            ->by('credential-download:'.$request->ip()));

        RateLimiter::for('password-reset', fn (Request $request) => [
            Limit::perMinute(5)->by('password-reset:'.Str::lower($request->string('email')->toString()).':'.$request->ip()),
            Limit::perMinute(20)->by('password-reset-ip:'.$request->ip()),
        ]);

        RateLimiter::for('two-factor', fn (Request $request) => Limit::perMinute(6)
            ->by('two-factor:'.($request->session()->get('two_factor_login_id') ?? 'guest').':'.$request->ip()));

        RateLimiter::for('credential-issue', fn (Request $request) => Limit::perMinute(5)
            ->by('credential-issue:'.($request->user()?->getAuthIdentifier() ?? 'guest').':'.$request->ip()));

        RateLimiter::for('integration-sync', fn (Request $request) => Limit::perMinute(5)
            ->by('integration-sync:'.($request->user()?->getAuthIdentifier() ?? 'guest').':'.$request->ip()));

        Gate::before(function ($user, string $ability): ?bool {
            if ($user->relationLoaded('roles')) {
                return $user->roles->contains('name', 'admin') ? true : null;
            }

            return $user->hasRole('admin') ? true : null;
        });
    }
}
