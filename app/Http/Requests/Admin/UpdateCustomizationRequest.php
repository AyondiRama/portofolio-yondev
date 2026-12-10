<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Services\SiteCustomizationService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateCustomizationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('settings.update') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'pages' => ['required', 'array', 'min:1'],
            'pages.*' => ['required', 'array'],
            'pages.*.sections' => ['nullable', 'array', 'max:20'],
            'pages.*.sections.*.id' => ['required_with:pages.*.sections', 'string', 'max:64'],
            'pages.*.sections.*.label' => ['nullable', 'string', 'max:120'],
            'pages.*.sections.*.layout' => ['required_with:pages.*.sections', 'string', 'max:64'],
            'pages.*.sections.*.columns' => ['nullable', 'integer', 'in:1,2,3'],
            'pages.*.sections.*.visible' => ['nullable', 'boolean'],
            'pages.*.content' => ['nullable', 'array'],
            'pages.*.content.*' => ['nullable'],
            'pages.*.content.nav_items' => ['nullable', 'array', 'max:12'],
            'pages.*.content.nav_items.*.id' => ['required_with:pages.*.content.nav_items', 'string', 'max:32'],
            'pages.*.content.nav_items.*.label' => ['required_with:pages.*.content.nav_items', 'string', 'max:64'],
            'pages.*.content.nav_items.*.href' => ['required_with:pages.*.content.nav_items', 'string', 'max:120', 'regex:/^\/[a-zA-Z0-9\-\/_]*$/'],
            'pages.*.content.nav_items.*.visible' => ['nullable', 'boolean'],
            'pages.*.content.tech_labels' => ['nullable', 'array', 'max:16'],
            'pages.*.content.tech_labels.*' => ['string', 'max:40'],
            'pages.*.content.disciplines' => ['nullable', 'array', 'max:12'],
            'pages.*.content.disciplines.*.code' => ['required_with:pages.*.content.disciplines', 'string', 'max:16'],
            'pages.*.content.disciplines.*.title' => ['required_with:pages.*.content.disciplines', 'string', 'max:120'],
            'pages.*.content.disciplines.*.description' => ['required_with:pages.*.content.disciplines', 'string', 'max:500'],
            'pages.*.theme_config' => ['nullable', 'array'],
            'pages.*.theme_config.accent_preset' => ['nullable', 'string', Rule::in(['cobalt', 'emerald', 'amber', 'teal'])],
            'pages.*.theme_config.motion_level' => ['nullable', 'string', Rule::in(['subtle', 'standard', 'cinematic'])],
            'pages.*.theme_config.border_radius' => ['nullable', 'string', Rule::in(['sharp', 'studio', 'soft'])],
            'pages.*.theme_config.bloom_intensity' => ['nullable', 'numeric', 'min:0', 'max:1.5'],
            'pages.*.theme_config.enable_3d' => ['nullable', 'boolean'],
            'pages.*.theme_config.enable_3d_mobile' => ['nullable', 'boolean'],
            'pages.*.theme_config.smooth_scroll' => ['nullable', 'boolean'],
        ];
    }

    /**
     * Validate page keys, section IDs, and allowed layouts against schema definitions.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $pages = $this->input('pages', []);
                if (! is_array($pages)) {
                    return;
                }

                $schemas = app(SiteCustomizationService::class)->sectionSchemas();

                foreach ($pages as $key => $payload) {
                    $pageKey = (string) $key;
                    if (! in_array($pageKey, SiteCustomizationService::PAGE_KEYS, true)) {
                        $validator->errors()->add('pages', "Kunci halaman '{$pageKey}' tidak dikenali.");

                        continue;
                    }

                    if (! is_array($payload)) {
                        continue;
                    }

                    if (isset($payload['content']) && is_array($payload['content'])) {
                        $structuredKeys = ['nav_items', 'tech_labels', 'disciplines'];
                        foreach ($payload['content'] as $field => $val) {
                            if (in_array((string) $field, $structuredKeys, true) || $val === null) {
                                continue;
                            }
                            if (! is_string($val) || mb_strlen($val) > 2000) {
                                $validator->errors()->add(
                                    "pages.{$pageKey}.content.{$field}",
                                    "Teks pada field '{$field}' harus berupa string maksimal 2000 karakter."
                                );
                            }
                        }
                    }

                    if (! isset($payload['sections']) || ! is_array($payload['sections'])) {
                        continue;
                    }

                    $pageSchema = $schemas[$pageKey] ?? [];
                    foreach ($payload['sections'] as $index => $section) {
                        if (! is_array($section) || ! isset($section['id'])) {
                            continue;
                        }

                        $sectionId = (string) $section['id'];
                        if (! isset($pageSchema[$sectionId])) {
                            $validator->errors()->add(
                                "pages.{$pageKey}.sections.{$index}.id",
                                "Bagian '{$sectionId}' tidak terdaftar untuk halaman '{$pageKey}'."
                            );

                            continue;
                        }

                        $layout = (string) ($section['layout'] ?? '');
                        $allowedLayouts = array_keys($pageSchema[$sectionId]['layouts']);
                        if (! in_array($layout, $allowedLayouts, true)) {
                            $validator->errors()->add(
                                "pages.{$pageKey}.sections.{$index}.layout",
                                "Varian tata letak '{$layout}' tidak valid untuk bagian '{$sectionId}'."
                            );
                        }
                    }
                }
            },
        ];
    }
}
