<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Middleware\TrustProxies as LaravelTrustProxies;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ConfigureTrustedProxies
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $trustedProxies = config('app.trusted_proxies', []);
        if (in_array('*', $trustedProxies, true) || in_array('**', $trustedProxies, true)) {
            $trustedProxies = [];
        }

        LaravelTrustProxies::at($trustedProxies);
        LaravelTrustProxies::withHeaders(
            Request::HEADER_X_FORWARDED_FOR
                | Request::HEADER_X_FORWARDED_PORT
                | Request::HEADER_X_FORWARDED_PROTO,
        );

        return $next($request);
    }
}
