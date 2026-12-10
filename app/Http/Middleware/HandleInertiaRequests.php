<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Services\ContentTranslationService;
use App\Services\SiteCustomizationService;
use App\Services\SiteSettingsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    public function __construct(
        private readonly SiteSettingsService $settingsService,
        private readonly SiteCustomizationService $customizationService,
        private readonly ContentTranslationService $translator,
    ) {}

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        if ($user) {
            $user->loadMissing(['roles', 'permissions']);
        }

        return [
            ...parent::share($request),
            'locale' => App::getLocale(),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'is_active' => $user->is_active,
                    'roles' => $user->roles->map(fn ($role) => [
                        'id' => $role->id,
                        'name' => $role->name,
                    ])->values(),
                    'permissions' => $user->getAllPermissions()->pluck('name')->values(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'settings' => fn () => $this->settingsForRequest($this->settingsService->publicSettings()),
            'customizations' => fn () => $this->customizationsForRequest($request),
            'canCustomize' => fn () => $user?->can('settings.update') ?? false,
        ];
    }

    /**
     * English visitors receive automatic translations of copy the editor has
     * changed; the CMS itself always receives the original Indonesian values so
     * saving never persists machine-translated text.
     *
     * @return array<string, mixed>
     */
    private function customizationsForRequest(Request $request): array
    {
        $pages = $this->customizationService->all();

        if (App::getLocale() !== 'en' || $request->is('admin') || $request->is('admin/*')) {
            return $pages;
        }

        return $this->translator->localizeCustomizations($pages);
    }

    /**
     * @param  array<string, mixed>  $settings
     * @return array<string, mixed>
     */
    private function settingsForRequest(array $settings): array
    {
        if (App::getLocale() !== 'en') {
            return $settings;
        }

        $translated = $this->translator->translateMany([
            'meta_description' => $settings['meta_description'] ?? null,
        ]);

        if (isset($translated['meta_description'])) {
            $settings['meta_description'] = $translated['meta_description'];
        }

        return $settings;
    }
}
