<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta property="csp-nonce" nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">

        @php
            // WhatsApp, Telegram, Instagram and other chat clients do not run
            // JavaScript, so the link-preview tags must exist in the server HTML.
            // Every tag carries an `inertia` key so the React <Head> component
            // replaces it in place instead of adding a second, conflicting tag.
            $seo = is_array($page['props']['seo'] ?? null) ? $page['props']['seo'] : [];
            $seoTitle = $seo['title'] ?? config('app.name', 'AYONDEV');
            $seoDescription = $seo['description'] ?? 'Portofolio Muhammad Ayondi Ramadhan (AYONDEV, dikenal juga sebagai Yondev), Full Stack Developer dan UI/UX Enthusiast.';
            $seoCanonical = $seo['canonical'] ?? url()->current();
            $seoImage = $seo['og']['image'] ?? url('/images/og-cover.jpg');
            $seoRobots = $seo['robots'] ?? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
        @endphp
        <title inertia>{{ $seoTitle }}</title>

        <!-- Link previews: OpenGraph & Twitter Cards -->
        <meta name="description" inertia="description" content="{{ $seoDescription }}">
        <meta name="keywords" inertia="keywords" content="{{ $seo['keywords'] ?? '' }}">
        <meta name="author" inertia="author" content="{{ $seo['author'] ?? 'Muhammad Ayondi Ramadhan' }}">
        <meta name="robots" inertia="robots" content="{{ $seoRobots }}">
        <meta name="googlebot" inertia="googlebot" content="{{ $seoRobots }}">
        <link rel="canonical" inertia="canonical" href="{{ $seoCanonical }}">

        <meta property="og:site_name" inertia="og:site_name" content="{{ $seo['og']['site_name'] ?? 'AYONDEV Portofolio' }}">
        <meta property="og:title" inertia="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" inertia="og:description" content="{{ $seoDescription }}">
        <meta property="og:type" inertia="og:type" content="{{ $seo['og']['type'] ?? 'website' }}">
        <meta property="og:url" inertia="og:url" content="{{ $seoCanonical }}">
        <meta property="og:image" inertia="og:image" content="{{ $seoImage }}">
        <meta property="og:image:secure_url" inertia="og:image:secure_url" content="{{ $seoImage }}">
        <meta property="og:image:alt" inertia="og:image:alt" content="{{ $seoTitle }}">

        <meta name="twitter:card" inertia="twitter:card" content="{{ $seo['twitter']['card'] ?? 'summary_large_image' }}">
        <meta name="twitter:title" inertia="twitter:title" content="{{ $seoTitle }}">
        <meta name="twitter:description" inertia="twitter:description" content="{{ $seoDescription }}">
        <meta name="twitter:image" inertia="twitter:image" content="{{ $seoImage }}">
        <meta name="twitter:creator" inertia="twitter:creator" content="{{ $seo['twitter']['creator'] ?? '@ayondev' }}">

        <!-- Google Tag Manager -->
        <script nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}">
            (function (w, d, s, l, i) {
                w[l] = w[l] || [];
                w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
                var f = d.getElementsByTagName(s)[0],
                    j = d.createElement(s),
                    dl = l != 'dataLayer' ? '&l=' + l : '';
                j.async = true;
                j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
                f.parentNode.insertBefore(j, f);
            })(window, document, 'script', 'dataLayer', 'GTM-N34J6VJF');
        </script>
        <!-- End Google Tag Manager -->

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

        <!-- Google Search Console site verification -->
        <meta name="google-site-verification" content="tZOEY9fWixCuKkbq6sXjfWEjQaZ5K84jAFGaVlWFVZg">
        <meta name="google-site-verification" content="OBi1hXYRmH7UEU9iDSxb3T9-VSO7NgKU_jHER3LtDGc">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Jost:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-[var(--bg-canvas)] text-[var(--text-ink)] transition-colors duration-200 selection:bg-[var(--accent)] selection:text-[var(--accent-ink,#FFFFFF)]">
        <!-- Google Tag Manager (noscript) -->
        <noscript>
            <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-N34J6VJF"
                    height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>
        </noscript>
        <!-- End Google Tag Manager (noscript) -->

        @inertia
    </body>
</html>
