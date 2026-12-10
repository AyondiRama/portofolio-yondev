<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Prepares portfolio content for the public pages.
 *
 * Editors write content once in Indonesian. For English visitors the
 * translatable copy fields are sent through auto-translation in a single batch,
 * so no manual translation step exists anywhere in the CMS.
 */
class PublicContentLocalizer
{
    /**
     * Content attributes that may be machine translated. Identifiers, slugs,
     * URLs, dates, statuses, and file paths are intentionally excluded.
     *
     * @var list<string>
     */
    private const TRANSLATABLE_ATTRIBUTES = [
        'title',
        'name',
        'short_description',
        'description',
        'role',
        'excerpt',
        'content',
        'headline',
        'bio_short',
        'bio_full',
        'issuer',
        'degree',
        'field_of_study',
        'institution',
        'company_name',
        'position',
        'location',
        'revoked_reason',
        'grade',
        'caption',
        'alt_text',
        'label',
        'platform',
        'summary',
        'responsibilities',
        'outcomes',
    ];

    public function __construct(
        private readonly ContentTranslationService $translator,
    ) {}

    public function localize(mixed $value): mixed
    {
        return $this->localizeMany(['value' => $value])['value'];
    }

    /**
     * Localize a full page payload in one translation batch.
     *
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    public function localizeMany(array $values): array
    {
        $payload = [];

        foreach ($values as $key => $value) {
            $payload[$key] = $this->toArray($value);
        }

        if (app()->getLocale() !== 'en') {
            return $payload;
        }

        $strings = [];

        foreach ($payload as $key => $value) {
            $this->collectTranslatableStrings($value, (string) $key, $strings);
        }

        if ($strings === []) {
            return $payload;
        }

        $translations = $this->translator->translateMany($strings);

        foreach ($payload as $key => $value) {
            $payload[$key] = $this->applyTranslations($value, $translations, (string) $key);
        }

        return $payload;
    }

    private function toArray(mixed $value): mixed
    {
        if ($value instanceof Model) {
            $attributes = $value->attributesToArray();
            unset($attributes['translations']);

            foreach ($value->getRelations() as $relation => $related) {
                $attributes[Str::snake($relation)] = $this->toArray($related);
            }

            return $attributes;
        }

        if ($value instanceof Collection) {
            return $value->map(fn (mixed $item): mixed => $this->toArray($item))->all();
        }

        if (is_array($value)) {
            foreach ($value as $key => $item) {
                $value[$key] = $this->toArray($item);
            }
        }

        return $value;
    }

    /**
     * @param  array<string, string>  $strings
     */
    private function collectTranslatableStrings(mixed $value, string $path, array &$strings): void
    {
        if (is_string($value)) {
            $attribute = Str::afterLast($path, '.');

            if (
                in_array($attribute, self::TRANSLATABLE_ATTRIBUTES, true)
                && trim($value) !== ''
            ) {
                $strings[$path] = $value;
            }

            return;
        }

        if (! is_array($value)) {
            return;
        }

        foreach ($value as $key => $item) {
            $this->collectTranslatableStrings($item, "{$path}.{$key}", $strings);
        }
    }

    /**
     * @param  array<string, string>  $translations
     */
    private function applyTranslations(mixed $value, array $translations, string $path): mixed
    {
        if (is_array($value)) {
            foreach ($value as $key => $item) {
                $value[$key] = $this->applyTranslations($item, $translations, "{$path}.{$key}");
            }

            return $value;
        }

        return $translations[$path] ?? $value;
    }
}
