<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateCustomizationRequest;
use App\Models\PageCustomization;
use App\Services\AuditLogger;
use App\Services\SiteCustomizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomizerController extends Controller
{
    public function __construct(
        private readonly SiteCustomizationService $customizationService,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Customizer/Index', [
            'customizations' => $this->customizationService->all(),
            'defaultCustomizations' => $this->customizationService->defaults(),
            'sectionSchemas' => $this->customizationService->sectionSchemas(),
        ]);
    }

    public function update(UpdateCustomizationRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        /** @var array<string, array<string, mixed>> $pages */
        $pages = $validated['pages'];
        $previousState = $this->customizationService->all();

        $this->customizationService->updatePages($pages, $request->user()?->id);

        $this->auditLogger->log(
            event: 'customization_updated',
            auditableType: PageCustomization::class,
            auditableId: 0,
            oldValues: [
                'updated_keys' => array_keys($pages),
                'previous_global' => $previousState['global'] ?? [],
            ],
            newValues: [
                'updated_keys' => array_keys($pages),
                'pages' => $pages,
            ],
            request: $request,
        );

        return back()->with('success', 'Tata letak, konfigurasi 3D, dan teks halaman berhasil disimpan.');
    }

    public function reset(Request $request): RedirectResponse
    {
        $pageKey = $request->input('page_key');
        $normalizedKey = is_string($pageKey) && in_array($pageKey, SiteCustomizationService::PAGE_KEYS, true)
            ? $pageKey
            : null;

        $this->customizationService->reset($normalizedKey);

        $this->auditLogger->log(
            event: 'customization_reset',
            auditableType: PageCustomization::class,
            auditableId: 0,
            oldValues: null,
            newValues: ['page_key' => $normalizedKey ?? 'all'],
            request: $request,
        );

        return back()->with('success', 'Konfigurasi kustomisasi telah dikembalikan ke setelan awal.');
    }
}
