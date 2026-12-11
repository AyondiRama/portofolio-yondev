<?php

declare(strict_types=1);

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Certificate;
use App\Models\Project;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

/**
 * SitemapController dynamically generates Google-compliant XML sitemaps
 * indexing all published projects, articles, credentials, and showcase routes.
 */
class SitemapController extends Controller
{
    public function index(): Response
    {
        // Cache sitemap for 6 hours to maintain ultra-fast crawler response times
        $xml = Cache::remember('seo_sitemap_xml_v3', 60 * 6, function () {
            $projects = Project::where('status', 'published')
                ->where('visibility', 'public')
                ->latest('updated_at')
                ->get(['slug', 'title', 'cover_image_path', 'updated_at']);

            $articles = Article::where('status', 'published')
                ->latest('updated_at')
                ->get(['slug', 'title', 'updated_at', 'published_at']);

            $certificates = Certificate::where('status', 'active')
                ->latest('updated_at')
                ->get(['verification_code', 'title', 'updated_at']);

            $now = now()->toIso8601String();

            $entries = [];

            // 1. Static Core Public Pages
            $staticPages = [
                ['loc' => route('home'), 'priority' => '1.0', 'changefreq' => 'daily', 'lastmod' => $now],
                ['loc' => route('about'), 'priority' => '0.8', 'changefreq' => 'monthly', 'lastmod' => $now],
                ['loc' => route('experience.index'), 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $now],
                ['loc' => route('organizations.index'), 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $now],
                ['loc' => route('projects.index'), 'priority' => '0.9', 'changefreq' => 'weekly', 'lastmod' => $now],
                ['loc' => route('certificates.index'), 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $now],
                ['loc' => route('documentation.index'), 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $now],
                ['loc' => route('verify'), 'priority' => '0.6', 'changefreq' => 'monthly', 'lastmod' => $now],
                ['loc' => route('blog.index'), 'priority' => '0.9', 'changefreq' => 'daily', 'lastmod' => $now],
                ['loc' => route('contact'), 'priority' => '0.7', 'changefreq' => 'monthly', 'lastmod' => $now],
            ];

            foreach ($staticPages as $page) {
                $safeLoc = htmlspecialchars($page['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $entries[] = "    <url>\n"
                    ."        <loc>{$safeLoc}</loc>\n"
                    ."        <lastmod>{$page['lastmod']}</lastmod>\n"
                    ."        <changefreq>{$page['changefreq']}</changefreq>\n"
                    ."        <priority>{$page['priority']}</priority>\n"
                    .'    </url>';
            }

            // 2. Published Project Detail Pages
            foreach ($projects as $project) {
                $loc = htmlspecialchars(route('projects.show', $project->slug), ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $lastmod = ($project->updated_at ?? now())->toIso8601String();

                $imageTag = '';
                if ($project->cover_image_path) {
                    $rawImgUrl = str_starts_with($project->cover_image_path, 'http')
                        ? $project->cover_image_path
                        : url($project->cover_image_path);
                    $imgUrl = htmlspecialchars($rawImgUrl, ENT_XML1 | ENT_QUOTES, 'UTF-8');

                    $safeTitle = htmlspecialchars($project->title, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                    $imageTag = "\n        <image:image>\n"
                        ."            <image:loc>{$imgUrl}</image:loc>\n"
                        ."            <image:title>{$safeTitle}</image:title>\n"
                        .'        </image:image>';
                }

                $entries[] = "    <url>\n"
                    ."        <loc>{$loc}</loc>\n"
                    ."        <lastmod>{$lastmod}</lastmod>\n"
                    ."        <changefreq>monthly</changefreq>\n"
                    ."        <priority>0.8</priority>{$imageTag}\n"
                    .'    </url>';
            }

            // 3. Published Technical Articles
            foreach ($articles as $article) {
                $loc = route('blog.show', $article->slug);
                $lastmod = ($article->updated_at ?? $article->published_at ?? now())->toIso8601String();

                $entries[] = "    <url>\n"
                    ."        <loc>{$loc}</loc>\n"
                    ."        <lastmod>{$lastmod}</lastmod>\n"
                    ."        <changefreq>weekly</changefreq>\n"
                    ."        <priority>0.8</priority>\n"
                    .'    </url>';
            }

            $body = implode("\n", $entries);

            return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                ."<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"\n"
                ."        xmlns:image=\"http://www.google.com/schemas/sitemap-image/1.1\">\n"
                ."{$body}\n"
                .'</urlset>';
        });

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=utf-8',
            'X-Robots-Tag' => 'noindex, follow', // Do not index the XML file itself as HTML
        ]);
    }

    /**
     * Sitemap index so SEO tools and Search Console submissions that request
     * /sitemap_index.xml receive a valid index pointing at the full URL set.
     */
    public function sitemapIndex(): Response
    {
        $loc = htmlspecialchars(url('/sitemap.xml'), ENT_XML1 | ENT_QUOTES, 'UTF-8');
        $lastmod = now()->toIso8601String();

        $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
            ."<sitemapindex xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n"
            ."    <sitemap>\n"
            ."        <loc>{$loc}</loc>\n"
            ."        <lastmod>{$lastmod}</lastmod>\n"
            ."    </sitemap>\n"
            .'</sitemapindex>';

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=utf-8',
            'X-Robots-Tag' => 'noindex, follow',
        ]);
    }
}
