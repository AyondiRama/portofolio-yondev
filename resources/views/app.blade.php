<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta property="csp-nonce" nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
        <title inertia>{{ config('app.name', 'Ayondev Portofolio') }}</title>

        <!-- Synchronize initial theme before first paint to prevent light/dark flash -->
        <script nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
            (function () {
                try {
                    var stored = localStorage.getItem('ayondev_theme');
                    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                    var isDark = stored ? stored === 'dark' : prefersDark;
                    document.documentElement.classList.toggle('dark', isDark);
                    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
                } catch (e) {}
            })();
        </script>

        <!-- Resolve the interface language before first paint so `lang` never flickers -->
        <script nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
            (function () {
                try {
                    var supported = { id: 'id-ID', en: 'en-US' };
                    var locale = null;
                    var stored = localStorage.getItem('ayondev_locale');
                    if (stored && supported[stored]) {
                        locale = stored;
                    } else {
                        var match = document.cookie.match(/(?:^|;\s*)ayondev_locale=([^;]+)/);
                        if (match && supported[decodeURIComponent(match[1])]) {
                            locale = decodeURIComponent(match[1]);
                        }
                    }
                    if (!locale) {
                        locale = (navigator.language || '').toLowerCase().indexOf('en') === 0 ? 'en' : 'id';
                    }
                    document.documentElement.lang = supported[locale];
                    document.documentElement.dataset.locale = locale;
                } catch (e) {}
            })();
        </script>

        <!-- PWA Web App Manifest & Dual-Theme Metadata -->
        <link rel="manifest" href="/manifest.webmanifest">
        <meta name="theme-color" content="#f3ecdd" media="(prefers-color-scheme: light)">
        <meta name="theme-color" content="#0c1410" media="(prefers-color-scheme: dark)">
        <meta name="color-scheme" content="light dark">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="apple-mobile-web-app-title" content="AYONDEV">

        <!-- Icons -->
        <link rel="icon" type="image/svg+xml" href="/icons/icon.svg">
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png">
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">

        <!-- Search Engine & Feed Auto-Discovery -->
        <link rel="alternate" type="application/rss+xml" title="AYONDEV Technical Feed" href="/feed.xml">
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Jost:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-[var(--bg-canvas)] text-[var(--text-ink)] transition-colors duration-200 selection:bg-[var(--accent)] selection:text-[var(--accent-ink,#FFFFFF)]">
        @inertia
    </body>
</html>
