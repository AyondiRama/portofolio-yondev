<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveArticleRequest;
use App\Models\Article;
use App\Models\Category;
use App\Models\Tag;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ArticleController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Articles/Index', [
            'articles' => Article::with(['category:id,name', 'author:id,name'])
                ->select([
                    'id',
                    'author_id',
                    'category_id',
                    'title',
                    'slug',
                    'status',
                    'reading_time_minutes',
                    'view_count',
                    'published_at',
                    'created_at',
                ])
                ->latest('created_at')
                ->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Articles/Form', [
            'categories' => Category::where('type', 'article')->get(),
            'tags' => Tag::all(),
        ]);
    }

    public function store(SaveArticleRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $tags = $validated['tags'] ?? [];
        unset($validated['tags'], $validated['featured_image']);

        $validated['featured_image_path'] = $request->hasFile('featured_image')
            ? $request->file('featured_image')->store('articles', 'public')
            : null;

        $wordCount = str_word_count(strip_tags($validated['content']));
        $readingTime = max(1, (int) ceil($wordCount / 200));

        $article = Article::create([
            ...$validated,
            'author_id' => Auth::id(),
            'slug' => $this->resolveUniqueSlug($validated['title']),
            'reading_time_minutes' => $readingTime,
            'published_at' => $validated['status'] === 'published' ? now() : null,
        ]);

        if (! empty($tags)) {
            $article->tags()->sync($tags);
        }

        $this->auditLogger->log(
            event: 'created',
            auditableType: Article::class,
            auditableId: $article->id,
            newValues: $article->toArray(),
            request: $request,
        );

        return redirect()->route('admin.articles.index')
            ->with('success', "Artikel \"{$article->title}\" berhasil disimpan.");
    }

    public function edit(Article $article): Response
    {
        $article->load(['category:id,name', 'tags:id,name']);

        return Inertia::render('Admin/Articles/Form', [
            'article' => $article,
            'categories' => Category::select(['id', 'name'])->where('type', 'article')->get(),
            'tags' => Tag::select(['id', 'name'])->get(),
        ]);
    }

    public function update(SaveArticleRequest $request, Article $article): RedirectResponse
    {
        $oldValues = $article->toArray();

        $validated = $request->validated();
        $tags = $validated['tags'] ?? [];
        unset($validated['tags'], $validated['featured_image']);

        if ($request->hasFile('featured_image')) {
            if ($article->featured_image_path && Storage::disk('public')->exists($article->featured_image_path)) {
                Storage::disk('public')->delete($article->featured_image_path);
            }

            $validated['featured_image_path'] = $request->file('featured_image')->store('articles', 'public');
        }

        if ($validated['title'] !== $article->title) {
            $validated['slug'] = $this->resolveUniqueSlug($validated['title'], $article->id);
        }

        $wordCount = str_word_count(strip_tags($validated['content']));
        $validated['reading_time_minutes'] = max(1, (int) ceil($wordCount / 200));

        if ($validated['status'] === 'published' && ! $article->published_at) {
            $validated['published_at'] = now();
        }

        $article->update($validated);
        $article->tags()->sync($tags);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: Article::class,
            auditableId: $article->id,
            oldValues: $oldValues,
            newValues: $article->fresh()?->toArray(),
            request: $request,
        );

        return redirect()->route('admin.articles.index')
            ->with('success', "Artikel \"{$article->title}\" berhasil diperbarui.");
    }

    public function destroy(Request $request, Article $article): RedirectResponse
    {
        $articleId = $article->id;
        $title = $article->title;
        $oldData = $article->toArray();

        $article->tags()->detach();
        $article->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: Article::class,
            auditableId: $articleId,
            oldValues: $oldData,
            request: $request,
        );

        return redirect()->route('admin.articles.index')
            ->with('success', "Artikel \"{$title}\" berhasil dihapus.");
    }

    private function resolveUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($title);
        $slug = $baseSlug;
        $counter = 1;

        while (
            Article::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
