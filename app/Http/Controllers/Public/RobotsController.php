<?php

declare(strict_types=1);

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use Illuminate\Http\Response;

/**
 * Serves robots.txt with a host-aware sitemap URL, so crawlers read the
 * sitemap from the domain actually serving the app instead of a hard-coded
 * host that may not resolve.
 */
class RobotsController extends Controller
{
    public function index(): Response
    {
        $lines = [
            'User-agent: *',
            'Disallow: /admin/',
            'Disallow: /login',
            'Disallow: /two-factor-challenge',
            'Disallow: /forgot-password',
            'Disallow: /reset-password/',
            '',
            'Allow: /',
            'Allow: /about',
            'Allow: /projects',
            'Allow: /certificates',
            'Allow: /verify',
            'Allow: /blog',
            'Allow: /contact',
            '',
            'Sitemap: '.url('/sitemap.xml'),
        ];

        return response(implode("\n", $lines)."\n", 200, [
            'Content-Type' => 'text/plain; charset=utf-8',
        ]);
    }
}
