<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveProjectRequest;
use App\Models\Category;
use App\Models\Project;
use App\Models\Technology;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Projects/Index', [
            'projects' => Project::with(['category:id,name'])
                ->select([
                    'id',
                    'category_id',
                    'title',
                    'slug',
                    'status',
                    'visibility',
                    'is_featured',
                    'sort_order',
                    'published_at',
                    'created_at',
                ])
                ->orderBy('sort_order')
                ->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Projects/Form', [
            'categories' => Category::where('type', 'project')->get(),
            'technologies' => Technology::all(),
        ]);
    }

    public function store(SaveProjectRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $technologies = $validated['technologies'] ?? [];
        unset($validated['technologies'], $validated['cover_image']);

        $validated['cover_image_path'] = $request->hasFile('cover_image')
            ? $request->file('cover_image')->store('projects', 'public')
            : null;

        $project = Project::create([
            ...$validated,
            'slug' => $this->resolveUniqueSlug($validated['title']),
            'published_at' => $validated['status'] === 'published' ? now() : null,
        ]);

        if (! empty($technologies)) {
            $project->technologies()->sync($technologies);
        }

        $this->auditLogger->log(
            event: 'created',
            auditableType: Project::class,
            auditableId: $project->id,
            newValues: $project->toArray(),
            request: $request,
        );

        return redirect()->route('admin.projects.index')
            ->with('success', "Proyek \"{$project->title}\" berhasil ditambahkan.");
    }

    public function edit(Project $project): Response
    {
        $project->load(['category:id,name', 'technologies:id,name']);

        return Inertia::render('Admin/Projects/Form', [
            'project' => $project,
            'categories' => Category::select(['id', 'name'])->where('type', 'project')->get(),
            'technologies' => Technology::select(['id', 'name'])->get(),
        ]);
    }

    public function update(SaveProjectRequest $request, Project $project): RedirectResponse
    {
        $oldValues = $project->toArray();

        $validated = $request->validated();
        $technologies = $validated['technologies'] ?? [];
        unset($validated['technologies'], $validated['cover_image']);

        if ($request->hasFile('cover_image')) {
            if ($project->cover_image_path && Storage::disk('public')->exists($project->cover_image_path)) {
                Storage::disk('public')->delete($project->cover_image_path);
            }

            $validated['cover_image_path'] = $request->file('cover_image')->store('projects', 'public');
        }

        if ($validated['title'] !== $project->title) {
            $validated['slug'] = $this->resolveUniqueSlug($validated['title'], $project->id);
        }

        if ($validated['status'] === 'published' && ! $project->published_at) {
            $validated['published_at'] = now();
        }

        $project->update($validated);
        $project->technologies()->sync($technologies);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: Project::class,
            auditableId: $project->id,
            oldValues: $oldValues,
            newValues: $project->fresh()?->toArray(),
            request: $request,
        );

        return redirect()->route('admin.projects.index')
            ->with('success', "Proyek \"{$project->title}\" berhasil diperbarui.");
    }

    public function destroy(Request $request, Project $project): RedirectResponse
    {
        $projectId = $project->id;
        $oldData = $project->toArray();
        $title = $project->title;

        $project->technologies()->detach();
        $project->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: Project::class,
            auditableId: $projectId,
            oldValues: $oldData,
            request: $request,
        );

        return redirect()->route('admin.projects.index')
            ->with('success', "Proyek \"{$title}\" berhasil dihapus.");
    }

    private function resolveUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($title);
        $slug = $baseSlug;
        $counter = 1;

        while (
            Project::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
