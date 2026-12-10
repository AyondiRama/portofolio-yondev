<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreMediaRequest;
use App\Models\Media;
use App\Models\MediaFolder;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        $files = Media::select([
            'id',
            'original_name',
            'storage_name',
            'disk',
            'mime_type',
            'category',
            'size_bytes',
            'width',
            'height',
            'alt_text',
            'created_at',
        ])
            ->latest()
            ->get()
            ->map(fn (Media $media) => [
                'id' => $media->id,
                'route_key' => $media->routeKey(),
                'name' => $media->original_name,
                'size' => $media->size_bytes,
                'mime' => $media->mime_type,
                'category' => $media->category,
                'width' => $media->width,
                'height' => $media->height,
                'alt_text' => $media->alt_text,
                'url' => Storage::disk($media->disk)->url($media->storage_name),
                'created_at' => $media->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Media/Index', [
            'files' => $files,
            'folders' => MediaFolder::select(['id', 'name'])->orderBy('name')->get(),
        ]);
    }

    public function store(StoreMediaRequest $request): RedirectResponse
    {
        $uploaded = $request->file('file');
        $originalName = $uploaded->getClientOriginalName();
        $extension = $uploaded->guessExtension() ?: $uploaded->getClientOriginalExtension();
        $storagePath = 'media/'.Str::uuid().'.'.$extension;

        Storage::disk('public')->putFileAs(
            'media',
            $uploaded,
            basename($storagePath),
        );

        $dimensions = str_starts_with((string) $uploaded->getMimeType(), 'image/')
            ? @getimagesize($uploaded->getRealPath())
            : false;

        $media = Media::create([
            'original_name' => $originalName,
            'storage_name' => $storagePath,
            'disk' => 'public',
            'mime_type' => $uploaded->getMimeType() ?: 'application/octet-stream',
            'category' => $request->validated('category') ?? 'other',
            'size_bytes' => $uploaded->getSize(),
            'width' => is_array($dimensions) ? (int) $dimensions[0] : null,
            'height' => is_array($dimensions) ? (int) $dimensions[1] : null,
            'alt_text' => $request->validated('alt_text') ?? pathinfo($originalName, PATHINFO_FILENAME),
        ]);

        $this->auditLogger->log(
            event: 'created',
            auditableType: Media::class,
            auditableId: $media->id,
            newValues: $media->toArray(),
            request: $request,
        );

        return back()->with('success', "Berkas \"{$originalName}\" berhasil diunggah.");
    }

    public function destroy(Request $request, Media $media): RedirectResponse
    {
        $mediaId = $media->id;
        $oldData = $media->toArray();

        if (Storage::disk($media->disk)->exists($media->storage_name)) {
            Storage::disk($media->disk)->delete($media->storage_name);
        }

        $media->delete();

        $this->auditLogger->log(
            event: 'deleted',
            auditableType: Media::class,
            auditableId: $mediaId,
            oldValues: $oldData,
            request: $request,
        );

        return back()->with('success', 'Berkas media berhasil dihapus.');
    }
}
