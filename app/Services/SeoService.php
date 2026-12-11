<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Article;
use App\Models\Certificate;
use App\Models\Project;
use App\Models\UserProfile;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Str;

/**
 * Constructs canonical URLs, OpenGraph/Twitter metadata,
 * and Schema.org JSON-LD structured data for search indexing.
 */
class SeoService
{
    public function __construct(
        private readonly ContentTranslationService $translator,
    ) {}

    /**
     * Build base OpenGraph and Twitter metadata array.
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    public function buildMeta(array $overrides = []): array
    {
        $defaultTitle = 'Muhammad Ayondi Ramadhan | AYONDEV, Full Stack Developer';
        $defaultDesc = 'Portofolio Muhammad Ayondi Ramadhan (AYONDEV, dikenal juga sebagai Yondev), Full Stack Developer dan UI/UX Enthusiast yang membangun aplikasi web, desain antarmuka, dan solusi infrastruktur IT.';
        // Chat clients render a wide preview card, so the default share image
        // is the 1200x630 cover rather than the square PWA icon.
        $defaultImage = url('/images/og-cover.jpg');

        $meta = array_merge([
            'title' => $defaultTitle,
            'description' => $defaultDesc,
            'canonical' => url()->current(),
            'keywords' => 'Muhammad Ayondi Ramadhan, Ayondi, Ayondev, AYONDEV, Yondev, Ayondi Rama, Full Stack Developer, UI/UX, Laravel, React, TypeScript, MySQL, PHP, Three.js, Web Development Indonesia',
            'author' => 'Muhammad Ayondi Ramadhan',
            'robots' => 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
            'og' => [
                'site_name' => 'AYONDEV Portofolio',
                'title' => $defaultTitle,
                'description' => $defaultDesc,
                'url' => url()->current(),
                'type' => 'website',
                'image' => $defaultImage,
            ],
            'twitter' => [
                'card' => 'summary_large_image',
                'title' => $defaultTitle,
                'description' => $defaultDesc,
                'image' => $defaultImage,
                'creator' => '@ayondev',
            ],
            'schemas' => [
                $this->getPersonSchema(),
                $this->getOrganizationSchema(),
                $this->getWebsiteSchema(),
            ],
        ], $overrides);

        return $this->localizeMeta($meta);
    }

    /**
     * English visitors receive translated titles, descriptions, and breadcrumb
     * labels so the browser tab and search snippets match the page language.
     *
     * @param  array<string, mixed>  $meta
     * @return array<string, mixed>
     */
    private function localizeMeta(array $meta): array
    {
        if (App::getLocale() !== 'en') {
            return $meta;
        }

        $texts = [
            'title' => is_string($meta['title'] ?? null) ? $meta['title'] : null,
            'description' => is_string($meta['description'] ?? null) ? $meta['description'] : null,
            'og_title' => is_string($meta['og']['title'] ?? null) ? $meta['og']['title'] : null,
            'og_description' => is_string($meta['og']['description'] ?? null) ? $meta['og']['description'] : null,
            'twitter_title' => is_string($meta['twitter']['title'] ?? null) ? $meta['twitter']['title'] : null,
            'twitter_description' => is_string($meta['twitter']['description'] ?? null) ? $meta['twitter']['description'] : null,
        ];

        foreach ($meta['schemas'] ?? [] as $schemaIndex => $schema) {
            if (! is_array($schema) || ($schema['@type'] ?? null) !== 'BreadcrumbList') {
                continue;
            }

            foreach ($schema['itemListElement'] ?? [] as $itemIndex => $item) {
                if (is_array($item) && is_string($item['name'] ?? null)) {
                    $texts["crumb_{$schemaIndex}_{$itemIndex}"] = $item['name'];
                }
            }
        }

        foreach ($meta['schemas'] ?? [] as $schemaIndex => $schema) {
            if (! is_array($schema)) {
                continue;
            }

            $type = $schema['@type'] ?? null;

            if (in_array($type, ['Person', 'WebSite', 'SoftwareApplication', 'TechArticle'], true) && is_string($schema['description'] ?? null)) {
                $texts["schema_{$schemaIndex}_description"] = $schema['description'];
            }

            if ($type === 'SoftwareApplication' && is_string($schema['name'] ?? null)) {
                $texts["schema_{$schemaIndex}_name"] = $schema['name'];
            }

            if ($type === 'TechArticle' && is_string($schema['headline'] ?? null)) {
                $texts["schema_{$schemaIndex}_headline"] = $schema['headline'];
            }
        }

        $translated = $this->translator->translateMany($texts);

        if (isset($translated['title'])) {
            $meta['title'] = $translated['title'];
        }

        if (isset($translated['description'])) {
            $meta['description'] = $translated['description'];
        }

        if (isset($translated['og_title'])) {
            $meta['og']['title'] = $translated['og_title'];
        }

        if (isset($translated['og_description'])) {
            $meta['og']['description'] = $translated['og_description'];
        }

        if (isset($translated['twitter_title'])) {
            $meta['twitter']['title'] = $translated['twitter_title'];
        }

        if (isset($translated['twitter_description'])) {
            $meta['twitter']['description'] = $translated['twitter_description'];
        }

        foreach ($meta['schemas'] ?? [] as $schemaIndex => $schema) {
            if (! is_array($schema) || ($schema['@type'] ?? null) !== 'BreadcrumbList') {
                continue;
            }

            foreach ($schema['itemListElement'] ?? [] as $itemIndex => $item) {
                $key = "crumb_{$schemaIndex}_{$itemIndex}";

                if (isset($translated[$key])) {
                    $meta['schemas'][$schemaIndex]['itemListElement'][$itemIndex]['name'] = $translated[$key];
                }
            }
        }

        foreach ($meta['schemas'] ?? [] as $schemaIndex => $schema) {
            if (! is_array($schema)) {
                continue;
            }

            $descriptionKey = "schema_{$schemaIndex}_description";
            $nameKey = "schema_{$schemaIndex}_name";
            $headlineKey = "schema_{$schemaIndex}_headline";

            if (isset($translated[$descriptionKey])) {
                $meta['schemas'][$schemaIndex]['description'] = $translated[$descriptionKey];
            }

            if (isset($translated[$nameKey])) {
                $meta['schemas'][$schemaIndex]['name'] = $translated[$nameKey];
            }

            if (isset($translated[$headlineKey])) {
                $meta['schemas'][$schemaIndex]['headline'] = $translated[$headlineKey];
            }
        }

        return $meta;
    }

    /**
     * Schema.org Person & ProfilePage for Muhammad Ayondi Ramadhan.
     *
     * @return array<string, mixed>
     */
    public function getPersonSchema(?UserProfile $profile = null): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'Person',
            '@id' => url('/#person'),
            'name' => 'Muhammad Ayondi Ramadhan',
            'givenName' => 'Muhammad Ayondi',
            'additionalName' => 'Ayondi',
            'familyName' => 'Ramadhan',
            'alternateName' => [
                'AYONDEV',
                'Ayondi',
                'Yondev',
                'Ayondi Rama',
                'Muhammad Ayondi',
                'Ayondi Ramadhan',
            ],
            'jobTitle' => $profile?->headline ?? 'Full Stack Developer & UI/UX Enthusiast',
            'description' => $profile?->bio_short ?? 'Full Stack Developer dan UI/UX Enthusiast yang membangun aplikasi web, desain antarmuka, dan solusi infrastruktur IT.',
            'url' => url('/'),
            'image' => url('/images/ayondev.jpeg'),
            'sameAs' => [
                'https://github.com/AyondiRama',
                'https://www.linkedin.com/in/muhammadayondiramadhan',
            ],
            'knowsAbout' => [
                'Full Stack Web Development',
                'UI/UX Design',
                'Laravel',
                'React.js',
                'PHP',
                'MySQL',
                'Tailwind CSS',
                'Linux Administration',
                'Proxmox Virtualization',
                'Internet of Things',
            ],
            'nationality' => [
                '@type' => 'Country',
                'name' => 'Indonesia',
            ],
        ];
    }

    /**
     * Schema.org Organization for the AYONDEV brand, so search engines link the
     * portfolio brand and its aliases (Yondev, Ayondi) to the same entity.
     *
     * @return array<string, mixed>
     */
    public function getOrganizationSchema(): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            '@id' => url('/#organization'),
            'name' => 'AYONDEV',
            'alternateName' => [
                'Yondev',
                'Ayondi',
                'AYONDEV Engineering Studio',
                'AYONDEV Portofolio',
            ],
            'url' => url('/'),
            'logo' => [
                '@type' => 'ImageObject',
                'url' => url('/icons/icon-512x512.png'),
            ],
            'founder' => [
                '@id' => url('/#person'),
            ],
            'sameAs' => [
                'https://github.com/AyondiRama',
                'https://www.linkedin.com/in/muhammadayondiramadhan',
            ],
        ];
    }

    /**
     * Schema.org WebSite schema.
     *
     * @return array<string, mixed>
     */
    public function getWebsiteSchema(): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            '@id' => url('/#website'),
            'url' => url('/'),
            'name' => 'AYONDEV Portofolio',
            'alternateName' => [
                'AYONDEV',
                'Yondev',
                'Ayondi',
                'Portofolio Muhammad Ayondi Ramadhan',
            ],
            'description' => 'Portofolio dan Content Management System Muhammad Ayondi Ramadhan',
            'publisher' => [
                '@id' => url('/#person'),
            ],
            'inLanguage' => ['id-ID', 'en-US'],
        ];
    }

    /**
     * Resolves the image used for link previews. Chat clients and social
     * crawlers do not render SVG, so a vector or missing cover would leave the
     * shared link with no thumbnail at all; those fall back to the branded
     * 1200x630 share card.
     *
     * @param  string|null  $path  Raw cover path from the CMS or a public path.
     */
    public function shareImageUrl(?string $path): string
    {
        $fallback = url('/images/og-cover.jpg');

        if ($path === null || $path === '') {
            return $fallback;
        }

        if (Str::startsWith($path, ['http://', 'https://'])) {
            $absolute = $path;
        } elseif (Str::startsWith($path, '/')) {
            $absolute = url($path);
        } else {
            // Covers uploaded through the CMS live on the public disk, which is
            // served from /storage just like the frontend resolver expects.
            $absolute = url('/storage/'.$path);
        }

        $extension = strtolower(pathinfo((string) parse_url($absolute, PHP_URL_PATH), PATHINFO_EXTENSION));

        return in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true) ? $absolute : $fallback;
    }

    /**
     * Schema.org SoftwareApplication for a published Project.
     *
     * @return array<string, mixed>
     */
    public function getProjectSchema(Project $project): array
    {
        $coverImage = $project->cover_image_path
            ? (Str::startsWith($project->cover_image_path, 'http') ? $project->cover_image_path : url($project->cover_image_path))
            : url('/images/ayondev.jpeg');

        return [
            '@context' => 'https://schema.org',
            '@type' => 'SoftwareApplication',
            'name' => $project->title,
            'description' => $project->short_description,
            'applicationCategory' => 'DeveloperApplication',
            'operatingSystem' => 'Cross-platform, Web Browser',
            'url' => route('projects.show', $project->slug),
            'image' => $coverImage,
            'author' => [
                '@id' => url('/#person'),
            ],
            'softwareRequirements' => $project->technologies->pluck('name')->implode(', ') ?: 'Modern Web Browser',
        ];
    }

    /**
     * Schema.org TechArticle for a published Article.
     *
     * @return array<string, mixed>
     */
    public function getArticleSchema(Article $article): array
    {
        $publishedAt = $article->published_at ? $article->published_at->toIso8601String() : $article->created_at->toIso8601String();
        $updatedAt = $article->updated_at->toIso8601String();

        return [
            '@context' => 'https://schema.org',
            '@type' => 'TechArticle',
            'headline' => $article->title,
            'description' => $article->excerpt,
            'url' => route('blog.show', $article->slug),
            'mainEntityOfPage' => [
                '@type' => 'WebPage',
                '@id' => route('blog.show', $article->slug),
            ],
            'author' => [
                '@type' => 'Person',
                'name' => 'Muhammad Ayondi Ramadhan',
                'url' => url('/'),
            ],
            'publisher' => [
                '@type' => 'Organization',
                'name' => 'AYONDEV',
                'logo' => [
                    '@type' => 'ImageObject',
                    'url' => url('/icons/icon-512x512.png'),
                ],
            ],
            'datePublished' => $publishedAt,
            'dateModified' => $updatedAt,
            'inLanguage' => App::getLocale() === 'en' ? 'en-US' : 'id-ID',
            'articleSection' => $article->category?->name ?? 'Software Engineering',
            'keywords' => $article->tags->pluck('name')->implode(', '),
        ];
    }

    /**
     * Schema.org EducationalOccupationalCredential for a Certificate.
     *
     * @return array<string, mixed>
     */
    public function getCertificateSchema(Certificate $certificate): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'EducationalOccupationalCredential',
            'name' => $certificate->title,
            'credentialCategory' => 'Professional Certificate',
            'recognizedBy' => [
                '@type' => 'Organization',
                'name' => $certificate->issuer,
            ],
            'validIn' => [
                '@type' => 'Country',
                'name' => 'Global',
            ],
            'url' => route('verify', ['code' => $certificate->verification_code]),
        ];
    }

    /**
     * Schema.org BreadcrumbList for hierarchical search snippets.
     *
     * @param  array<int, array{name: string, url: string}>  $breadcrumbs
     * @return array<string, mixed>
     */
    public function getBreadcrumbsSchema(array $breadcrumbs): array
    {
        $items = [];
        foreach ($breadcrumbs as $index => $crumb) {
            $items[] = [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'name' => $crumb['name'],
                'item' => $crumb['url'],
            ];
        }

        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => $items,
        ];
    }
}
