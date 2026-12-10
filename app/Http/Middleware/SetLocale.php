<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Applies the visitor's persisted interface language (stored by the client-side
 * language switcher as a cookie) to the current request.
 */
class SetLocale
{
    /**
     * Languages the application ships translations for.
     *
     * @var list<string>
     */
    private const SUPPORTED_LOCALES = ['id', 'en'];

    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->cookie('ayondev_locale', 'id');
        App::setLocale(
            is_string($locale) && in_array($locale, self::SUPPORTED_LOCALES, true)
                ? $locale
                : 'id',
        );

        return $next($request);
    }
}
