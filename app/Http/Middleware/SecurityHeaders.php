<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * SecurityHeaders middleware enforces defensive HTTP response headers
 * to protect against clickjacking, MIME sniffing, XSS, and unauthorized framing.
 */
class SecurityHeaders
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = Vite::useCspNonce();

        /** @var Response $response */
        $response = $next($request);

        // Prevent MIME-type sniffing
        $response->headers->set('X-Content-Type-Options', 'nosniff');

        // Prevent clickjacking by restricting framing to same origin
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');

        // Referrer policy for privacy & security (strip referer completely on CMS & verification URLs)
        $referrerPolicy = ($request->user() !== null || $request->routeIs('verify', 'password.reset'))
            ? 'no-referrer'
            : 'strict-origin-when-cross-origin';
        $response->headers->set('Referrer-Policy', $referrerPolicy);

        // Isolate the browsing context and stop other origins from embedding our assets
        $response->headers->set('Cross-Origin-Opener-Policy', 'same-origin');
        $response->headers->set('Cross-Origin-Resource-Policy', 'same-origin');
        $response->headers->set('X-Permitted-Cross-Domain-Policies', 'none');

        // Permissions Policy restricts access to sensitive browser features
        $response->headers->set(
            'Permissions-Policy',
            'camera=(), microphone=(), geolocation=(), payment=(), usb=(), vr=()'
        );

        // Troika text and OCR run inside blob workers, and those workers rehydrate their
        // modules with importScripts(blob:), so blob: is required in script-src as well.
        // Google Tag Manager loads its container from googletagmanager.com and its tags
        // talk back over google-analytics.com, so both hosts must stay allow-listed.
        $scriptSources = ["'self'", "'nonce-{$nonce}'", 'https://cdn.jsdelivr.net', 'blob:', 'https://www.googletagmanager.com', 'https://www.google-analytics.com'];
        $styleSources = ["'self'", "'nonce-{$nonce}'", 'https://fonts.googleapis.com'];
        $fontSources = ["'self'", 'https://fonts.gstatic.com', 'data:'];
        $imgSources = ["'self'", 'data:', 'blob:', 'https:'];
        $connectSources = ["'self'", 'https://cdn.jsdelivr.net', 'https://tessdata.projectnaptha.com', 'https://www.googletagmanager.com', 'https://www.google-analytics.com', 'https://analytics.google.com', 'https://stats.g.doubleclick.net'];

        if (app()->isLocal()) {
            $viteOrigin = 'http://127.0.0.1:*';
            $viteSocket = 'ws://127.0.0.1:*';

            $scriptSources[] = "'unsafe-eval'";
            $scriptSources[] = $viteOrigin;
            $scriptSources[] = 'http://127.0.0.1:5173';
            $styleSources[] = $viteOrigin;
            $styleSources[] = 'http://127.0.0.1:5173';
            $fontSources[] = $viteOrigin;
            $fontSources[] = 'http://127.0.0.1:5173';
            $imgSources[] = $viteOrigin;
            $imgSources[] = 'http://127.0.0.1:5173';
            $connectSources[] = $viteOrigin;
            $connectSources[] = $viteSocket;
            $connectSources[] = 'http://127.0.0.1:5173';
            $connectSources[] = 'ws://127.0.0.1:5173';
        }

        $csp = implode('; ', [
            "default-src 'self'",
            'script-src '.implode(' ', array_unique($scriptSources)),
            'style-src '.implode(' ', array_unique($styleSources)),
            "style-src-attr 'unsafe-inline'",
            'font-src '.implode(' ', array_unique($fontSources)),
            'img-src '.implode(' ', array_unique($imgSources)),
            'connect-src '.implode(' ', array_unique($connectSources)),
            "worker-src 'self' blob:",
            "child-src 'self' https://www.googletagmanager.com",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'self'",
        ]);

        $response->headers->set('Content-Security-Policy', $csp);

        // Authenticated CMS responses carry private data and must never be stored
        // by a shared proxy or the browser back/forward cache.
        if ($request->user() !== null) {
            $response->headers->set('Cache-Control', 'no-store, private');
        }

        // Strict-Transport-Security if connection is secure
        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        }

        return $response;
    }
}
