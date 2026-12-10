<?php

declare(strict_types=1);

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

/**
 * RssFeedController generates an RSS 2.0 / Atom syndication feed
 * for technical articles, boosting Google Discover & feed aggregators.
 */
class RssFeedController extends Controller
{
    public function index(): Response
    {
        $feed = Cache::remember('seo_articles_rss_feed', 60 * 6, function () {
            $articles = Article::with('category')
                ->where('status', 'published')
                ->latest('published_at')
                ->take(25)
                ->get();

            $siteUrl = htmlspecialchars(url('/'), ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $feedUrl = htmlspecialchars(route('feed'), ENT_XML1 | ENT_QUOTES, 'UTF-8');
            $now = now()->toRfc2822String();

            $items = [];
            foreach ($articles as $article) {
                $title = htmlspecialchars($article->title, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $link = htmlspecialchars(route('blog.show', $article->slug), ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $desc = htmlspecialchars($article->excerpt, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                $pubDate = ($article->published_at ?? $article->created_at)->toRfc2822String();
                $category = htmlspecialchars($article->category?->name ?? 'Technology', ENT_XML1 | ENT_QUOTES, 'UTF-8');

                $items[] = "    <item>\n"
                    ."        <title>{$title}</title>\n"
                    ."        <link>{$link}</link>\n"
                    ."        <guid isPermaLink=\"true\">{$link}</guid>\n"
                    ."        <pubDate>{$pubDate}</pubDate>\n"
                    ."        <description>{$desc}</description>\n"
                    ."        <category>{$category}</category>\n"
                    .'    </item>';
            }

            $itemsXml = implode("\n", $items);

            return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                ."<rss version=\"2.0\" xmlns:atom=\"http://www.w3.org/2005/Atom\">\n"
                ."<channel>\n"
                ."    <title>AYONDEV | Rekayasa Perangkat Lunak & Riset Arsitektur</title>\n"
                ."    <link>{$siteUrl}</link>\n"
                ."    <description>Artikel, wawasan teknis, dan kajian arsitektur sistem modular oleh Muhammad Ayondi Ramadhan.</description>\n"
                ."    <language>id-ID</language>\n"
                ."    <lastBuildDate>{$now}</lastBuildDate>\n"
                ."    <atom:link href=\"{$feedUrl}\" rel=\"self\" type=\"application/rss+xml\" />\n"
                ."{$itemsXml}\n"
                ."</channel>\n"
                .'</rss>';
        });

        return response($feed, 200, [
            'Content-Type' => 'application/xml; charset=utf-8',
        ]);
    }
}
