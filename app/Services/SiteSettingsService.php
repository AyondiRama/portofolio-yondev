<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

/**
 * Provides cached read/write access to global site settings stored in the database.
 */
class SiteSettingsService
{
    private const CACHE_KEY = 'ayondev.site_settings';

    private const APPEARANCE_KEY = 'appearance';

    /**
     * Canonical home section identifiers, in their default reading order.
     */
    public const HOME_SECTIONS = ['hero', 'expertise', 'projects', 'credentials', 'articles'];

    private const MOTION_INTENSITIES = ['off', 'subtle', 'full'];

    private const PORTRAIT_POSITIONS = ['right', 'left', 'hidden'];

    /**
     * Scalar text keys per content section, used when normalizing appearance.
     *
     * @var array<string, list<string>>
     */
    private const CONTENT_TEXT_KEYS = [
        'nav' => ['sub_label', 'home', 'about', 'projects', 'certificates', 'articles', 'contact', 'cta_verify', 'login', 'dashboard', 'menu'],
        'hero' => ['badge', 'name', 'headline', 'bio_short', 'availability_text', 'cta_primary', 'cta_secondary', 'cta_about', 'cta_resume', 'social_github', 'social_linkedin'],
        'expertise' => ['eyebrow', 'heading', 'description', 'loading_text'],
        'projects' => ['eyebrow', 'heading', 'view_all', 'empty_state', 'cta_study', 'cta_demo', 'cta_detail', 'fallback_category', 'fallback_role'],
        'credentials' => ['eyebrow', 'heading', 'description', 'cta_verify', 'cta_list', 'empty_state'],
        'articles' => ['eyebrow', 'heading', 'view_all', 'read_label', 'reading_suffix', 'empty_state'],
        'footer' => ['description', 'link_about', 'link_projects', 'link_certificates', 'link_verify', 'link_articles', 'link_contact', 'copyright'],
    ];

    /**
     * Retrieve normalized site settings with cache-aside storage.
     *
     * @return array{
     *     site_name: string,
     *     site_headline: string,
     *     contact_email: string,
     *     maintenance_mode: bool,
     *     allow_public_registration: bool,
     *     meta_title: string,
     *     meta_description: string,
     *     appearance: array<string, mixed>
     * }
     */
    public function all(): array
    {
        return Cache::remember(self::CACHE_KEY, 3600, function (): array {
            $rows = Schema::hasTable('site_settings')
                ? SiteSetting::query()->pluck('value', 'key')->toArray()
                : [];

            return [
                'site_name' => (string) ($rows['site_name'] ?? 'Ayondev Portofolio'),
                'site_headline' => (string) ($rows['site_headline'] ?? 'Senior Software Architect & Full-Stack Engineer'),
                'contact_email' => (string) ($rows['contact_email'] ?? 'contact@ayondev.com'),
                'maintenance_mode' => ($rows['maintenance_mode'] ?? '0') === '1',
                'allow_public_registration' => ($rows['allow_public_registration'] ?? '0') === '1',
                'meta_title' => (string) ($rows['meta_title'] ?? 'Ayondev | Portofolio & Blog Teknis'),
                'meta_description' => (string) ($rows['meta_description'] ?? 'Platform portofolio profesional dan publikasi arsitektur perangkat lunak.'),
                'appearance' => $this->normalizeAppearance($rows[self::APPEARANCE_KEY] ?? null),
            ];
        });
    }

    /**
     * Public subset safe to share across all Inertia pages.
     *
     * @return array<string, mixed>
     */
    public function publicSettings(): array
    {
        $settings = $this->all();

        return [
            'site_name' => $settings['site_name'],
            'site_headline' => $settings['site_headline'],
            'contact_email' => $settings['contact_email'],
            'meta_title' => $settings['meta_title'],
            'meta_description' => $settings['meta_description'],
            'appearance' => $settings['appearance'],
        ];
    }

    /**
     * Normalized appearance customization with defaults applied.
     *
     * @return array<string, mixed>
     */
    public function appearance(): array
    {
        return $this->all()['appearance'];
    }

    /**
     * Persist appearance customization as a single JSON setting.
     *
     * @param  array<string, mixed>  $data
     */
    public function saveAppearance(array $data): void
    {
        SiteSetting::updateOrCreate(
            ['key' => self::APPEARANCE_KEY],
            ['value' => json_encode($this->normalizeAppearance($data), JSON_UNESCAPED_UNICODE)],
        );

        $this->flush();
    }

    /**
     * Coerce raw stored or submitted appearance data into a known shape.
     *
     * @param  array<string, mixed>|string|null  $raw
     * @return array<string, mixed>
     */
    private function normalizeAppearance(array|string|null $raw): array
    {
        $decoded = [];
        if (is_string($raw) && $raw !== '') {
            $parsed = json_decode($raw, true);
            $decoded = is_array($parsed) ? $parsed : [];
        } elseif (is_array($raw)) {
            $decoded = $raw;
        }

        $intensity = $decoded['motion_intensity'] ?? 'full';
        $position = $decoded['hero_portrait_position'] ?? 'right';

        $order = is_array($decoded['section_order'] ?? null) ? $decoded['section_order'] : [];
        $order = array_values(array_intersect($order, self::HOME_SECTIONS));
        foreach (self::HOME_SECTIONS as $section) {
            if (! in_array($section, $order, true)) {
                $order[] = $section;
            }
        }

        $hidden = is_array($decoded['hidden_sections'] ?? null) ? $decoded['hidden_sections'] : [];
        $translations = is_array($decoded['translations'] ?? null) ? $decoded['translations'] : [];
        $english = is_array($translations['en'] ?? null) ? $translations['en'] : [];

        return [
            'motion_intensity' => in_array($intensity, self::MOTION_INTENSITIES, true) ? $intensity : 'full',
            'enable_ambient_3d' => (bool) ($decoded['enable_ambient_3d'] ?? true),
            'enable_section_3d' => (bool) ($decoded['enable_section_3d'] ?? true),
            'hero_portrait_position' => in_array($position, self::PORTRAIT_POSITIONS, true) ? $position : 'right',
            'section_order' => $order,
            'hidden_sections' => array_values(array_intersect($hidden, self::HOME_SECTIONS)),
            'content' => $this->normalizeContent($decoded['content'] ?? null),
            'translations' => [
                'en' => [
                    'content' => $this->normalizeContent($english['content'] ?? null),
                ],
            ],
        ];
    }

    /**
     * Coerce the editable landing page text into a complete, known shape.
     *
     * @return array<string, mixed>
     */
    private function normalizeContent(mixed $raw): array
    {
        $content = is_array($raw) ? $raw : [];
        $normalized = [];

        foreach (self::CONTENT_TEXT_KEYS as $section => $keys) {
            $sectionRaw = is_array($content[$section] ?? null) ? $content[$section] : [];
            $normalized[$section] = [];

            foreach ($keys as $key) {
                $normalized[$section][$key] = $this->stringOrEmpty($sectionRaw[$key] ?? null);
            }
        }

        $expertise = is_array($content['expertise'] ?? null) ? $content['expertise'] : [];
        $normalized['expertise']['tech_labels'] = $this->stringList($expertise['tech_labels'] ?? null);
        $normalized['expertise']['disciplines'] = $this->disciplineList($expertise['disciplines'] ?? null);

        return $normalized;
    }

    /**
     * @return list<string>
     */
    private function stringList(mixed $value): array
    {
        if (! is_array($value)) {
            return [];
        }

        return array_values(array_filter($value, static fn (mixed $item): bool => is_string($item)));
    }

    /**
     * @return list<array{title: string, description: string}>
     */
    private function disciplineList(mixed $value): array
    {
        if (! is_array($value)) {
            return [];
        }

        $result = [];
        foreach ($value as $item) {
            if (! is_array($item)) {
                continue;
            }

            $result[] = [
                'title' => $this->stringOrEmpty($item['title'] ?? null),
                'description' => $this->stringOrEmpty($item['description'] ?? null),
            ];
        }

        return $result;
    }

    private function stringOrEmpty(mixed $value): string
    {
        return is_string($value) ? $value : '';
    }

    public function flush(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
