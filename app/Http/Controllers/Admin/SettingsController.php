<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAppearanceRequest;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Models\SiteSetting;
use App\Services\AuditLogger;
use App\Services\SiteSettingsService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function __construct(
        private readonly SiteSettingsService $settingsService,
        private readonly AuditLogger $auditLogger,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Index', [
            'settings' => $this->settingsService->all(),
        ]);
    }

    public function update(UpdateSettingsRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $oldValues = $this->settingsService->all();

        foreach ($validated as $key => $value) {
            SiteSetting::updateOrCreate(
                ['key' => $key],
                ['value' => is_bool($value) ? ($value ? '1' : '0') : (string) ($value ?? '')]
            );
        }

        $this->settingsService->flush();

        $this->auditLogger->log(
            event: 'updated',
            auditableType: SiteSetting::class,
            auditableId: 0,
            oldValues: $oldValues,
            newValues: $validated,
            request: $request,
        );

        return back()->with('success', 'Pengaturan sistem berhasil diperbarui.');
    }

    public function updateAppearance(UpdateAppearanceRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $oldValues = $this->settingsService->appearance();

        $this->settingsService->saveAppearance($validated);

        $this->auditLogger->log(
            event: 'updated',
            auditableType: SiteSetting::class,
            auditableId: 0,
            oldValues: $oldValues,
            newValues: $validated,
            request: $request,
        );

        return back()->with('success', 'Kustomisasi tampilan berhasil diperbarui.');
    }
}
