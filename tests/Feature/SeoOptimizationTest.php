<?php

declare(strict_types=1);

use App\Models\Article;
use App\Models\Category;
use App\Models\Project;
use App\Models\User;
use App\Services\SeoService;

it('generates a valid XML sitemap with all published entities and images', function () {
    $user = User::factory()->create();
    $cat = Category::create([
        'name' => 'Engineering',
        'slug' => 'engineering',
        'type' => 'project',
    ]);

    Project::create([
        'title' => 'Sistem Verifikasi Kriptografis',
        'slug' => 'sistem-verifikasi-kriptografis',
        'short_description' => 'Sistem verifikasi sertifikat anti pemalsuan.',
        'description' => 'Dokumentasi detail proyek verifikasi.',
        'status' => 'published',
        'visibility' => 'public',
        'cover_image_path' => '/images/ayondev.jpeg',
    ]);

    Article::create([
        'author_id' => $user->id,
        'title' => 'Kajian Mendalam Skalabilitas Modular Monolith',
        'slug' => 'kajian-skalabilitas-modular-monolith',
        'excerpt' => 'Analisis performa arsitektur modular monolith.',
        'content' => 'Konten riset arsitektur perangkat lunak.',
        'status' => 'published',
        'published_at' => now(),
    ]);

    $response = $this->get('/sitemap.xml');

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'application/xml; charset=utf-8');

    $content = $response->getContent();
    expect($content)->toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect($content)->toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect($content)->toContain(route('home'));
    expect($content)->toContain(route('about'));
    expect($content)->toContain(route('projects.index'));
    expect($content)->toContain(route('projects.show', 'sistem-verifikasi-kriptografis'));
    expect($content)->toContain(route('blog.show', 'kajian-skalabilitas-modular-monolith'));
    expect($content)->toContain('<image:image>');
});

it('generates a valid RSS syndication feed for Google Discover and feed readers', function () {
    $user = User::factory()->create();
    $cat = Category::create([
        'name' => 'Architecture',
        'slug' => 'architecture',
        'type' => 'article',
    ]);

    Article::create([
        'author_id' => $user->id,
        'category_id' => $cat->id,
        'title' => 'Panduan Desain API Idempoten pada Sistem Keuangan',
        'slug' => 'desain-api-idempoten-sistem-keuangan',
        'excerpt' => 'Menghindari duplikasi transaksi dengan pola idempotency key.',
        'content' => 'Pembahasan idempotensi pada API modern.',
        'status' => 'published',
        'published_at' => now(),
    ]);

    $response = $this->get('/feed.xml');

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'application/xml; charset=utf-8');

    $content = $response->getContent();
    expect($content)->toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect($content)->toContain('<title>AYONDEV');
    expect($content)->toContain('Panduan Desain API Idempoten pada Sistem Keuangan');
    expect($content)->toContain(route('blog.show', 'desain-api-idempoten-sistem-keuangan'));
});

it('delivers Google Rich Results JSON-LD schemas and SEO metadata to Inertia props', function () {
    $user = User::factory()->create();

    $project = Project::create([
        'title' => 'Core Enterprise Engine',
        'slug' => 'core-enterprise-engine',
        'short_description' => 'Modular enterprise backend engine.',
        'description' => 'In-depth architecture details.',
        'status' => 'published',
        'visibility' => 'public',
    ]);

    $article = Article::create([
        'author_id' => $user->id,
        'title' => 'PostgreSQL Indexing Mastery',
        'slug' => 'postgresql-indexing-mastery',
        'excerpt' => 'Mastering PostgreSQL b-tree and brin indexes.',
        'content' => 'Detailed database tuning insights.',
        'status' => 'published',
        'published_at' => now(),
    ]);

    // Test Project Detail SEO Props
    $projResponse = $this->get(route('projects.show', $project->slug));
    $projResponse->assertStatus(200);
    $projResponse->assertInertia(fn ($page) => $page
        ->component('Public/Projects/Show')
        ->has('seo')
        ->where('seo.og.type', 'article')
        ->has('seo.schemas')
    );

    // Test Blog Detail SEO Props
    $artResponse = $this->get(route('blog.show', $article->slug));
    $artResponse->assertStatus(200);
    $artResponse->assertInertia(fn ($page) => $page
        ->component('Public/Blog/Show')
        ->has('seo')
        ->where('seo.og.type', 'article')
        ->has('seo.schemas')
    );
});

it('declares the AYONDEV identity and its name aliases in homepage structured data', function () {
    $response = $this->get(route('home'));

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Public/Home')
        ->has('seo.schemas')
        ->where('seo.schemas', function ($schemas) {
            $schemas = collect($schemas);

            $person = $schemas->firstWhere('@type', 'Person');
            expect($person)->not->toBeNull()
                ->and($person['name'])->toBe('Muhammad Ayondi Ramadhan')
                ->and($person['additionalName'])->toBe('Ayondi')
                ->and($person['alternateName'])->toContain('Ayondi', 'Ayondev', 'Yondev');

            $organization = $schemas->firstWhere('@type', 'Organization');
            expect($organization)->not->toBeNull()
                ->and($organization['name'])->toBe('AYONDEV')
                ->and($organization['alternateName'])->toContain('Yondev', 'Ayondi');

            $website = $schemas->firstWhere('@type', 'WebSite');
            expect($website)->not->toBeNull()
                ->and($website['alternateName'])->toContain('AYONDEV', 'Yondev');

            return true;
        })
    );
});

it('embeds the OpenGraph link-preview tags in the server HTML for chat crawlers', function () {
    // WhatsApp, Telegram and Instagram fetch the raw HTML without running
    // JavaScript, so the preview tags have to be present server-side.
    $response = $this->get(route('home'));

    $response->assertStatus(200);

    $html = $response->getContent();
    $cover = url('/images/og-cover.jpg');

    expect($html)->toContain('<meta property="og:image"')
        ->and($html)->toContain($cover)
        ->and($html)->toContain('<meta property="og:title"')
        ->and($html)->toContain('<meta property="og:description"')
        ->and($html)->toContain('<meta name="twitter:card"')
        ->and($html)->toContain('<meta name="twitter:image"');

    expect(substr_count($html, 'property="og:image"'))->toBe(1);
    expect(substr_count($html, 'name="twitter:image"'))->toBe(1);
});

it('falls back to the branded share card when a cover cannot be previewed', function () {
    $seo = app(SeoService::class);
    $cover = url('/images/og-cover.jpg');

    // Raster covers are previewed as-is, including CMS uploads and remote URLs.
    expect($seo->shareImageUrl('/uploads/projects/srs-thumbnail.png'))->toBe(url('/uploads/projects/srs-thumbnail.png'))
        ->and($seo->shareImageUrl('projects/cover.jpg'))->toBe(url('/storage/projects/cover.jpg'))
        ->and($seo->shareImageUrl('https://cdn.example.com/cover.webp'))->toBe('https://cdn.example.com/cover.webp');

    // Chat crawlers cannot render SVG, and a missing cover would leave the
    // shared link blank, so both fall back to the branded card.
    expect($seo->shareImageUrl('/uploads/projects/srs-thumbnail.svg'))->toBe($cover)
        ->and($seo->shareImageUrl(null))->toBe($cover)
        ->and($seo->shareImageUrl(''))->toBe($cover);
});

it('serves a robots.txt that advertises the sitemap on the request host', function () {
    $response = $this->get('/robots.txt');

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'text/plain; charset=utf-8');

    $content = $response->getContent();
    expect($content)->toContain('User-agent: *');
    expect($content)->toContain('Sitemap: '.url('/sitemap.xml'));
    expect($content)->not->toContain('ayondev.com');
});

it('serves a sitemap index that points at the main sitemap', function () {
    $response = $this->get('/sitemap_index.xml');

    $response->assertStatus(200);
    $response->assertHeader('Content-Type', 'application/xml; charset=utf-8');

    $content = $response->getContent();
    expect($content)->toContain('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect($content)->toContain('<loc>'.url('/sitemap.xml').'</loc>');
});
