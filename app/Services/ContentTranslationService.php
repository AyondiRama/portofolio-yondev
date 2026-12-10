<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Translates Indonesian portfolio copy on demand for English visitors.
 *
 * The CMS stores content once, in Indonesian. This service is the only place
 * that produces English text, so editors never maintain a second copy. Results
 * are cached per string to keep repeat page views fast, and failed batches are
 * retried and completed string by string so a single bad segment never leaves a
 * whole page in Indonesian.
 */
class ContentTranslationService
{
    private const CACHE_PREFIX = 'content-translation:en:';

    private const CACHE_TTL_DAYS = 30;

    private const MAX_BATCH_LENGTH = 1800;

    private const MAX_BATCH_ITEMS = 12;

    private const MAX_ATTEMPTS = 2;

    private const SEGMENT_MARKER = '[[[AYONDEV_SEG_%d]]]';

    private const TERM_MARKER = '[[[TRM_%d]]]';

    private const FALLBACK_ENDPOINT = 'https://api.mymemory.translated.net/get';

    /**
     * Names that must survive translation unchanged. Brand and institution
     * names read as errors when a machine translator localises them.
     *
     * @var list<string>
     */
    private const GLOSSARY = [
        'BEM KEMA Telkom University Surabaya',
        'Telkom University Surabaya',
        'Universitas Telkom Surabaya',
        'Muhammad Ayondi Ramadhan',
        'PT Weza Punya Cerita',
        'Weza Punya Cerita',
        'SMK Telkom Sidoarjo',
        'Telkom University',
        'PT Wowrack Indonesia',
        'Wowrack Indonesia',
        'SEFEST 2025',
        'Weza Group',
        'Aras ITC',
        'BEM KEMA',
        'UKM Coder',
        'Cerita Acara',
        'YouthConnect',
        'Konselink',
        'GrandPix',
        'AYONDEV',
        'Commonwealth Bank',
        'Datacom',
        'Forage',
        'Universitas Muhammadiyah Sidoarjo',
        'HIMATIKA UMSIDA',
        'HIMATIKA',
        'NGINX',
        'Docker',
    ];

    /**
     * Translations resolved earlier in this request, keyed by source text.
     *
     * @var array<string, string>
     */
    private array $resolved = [];

    /**
     * Translate a set of strings, keyed by caller-defined identifiers.
     *
     * Uncached strings are sent in batches so one page view costs a single
     * request per few thousand characters instead of one per field.
     *
     * @param  array<string, string|null>  $texts
     * @return array<string, string>
     */
    public function translateMany(array $texts): array
    {
        $result = [];
        $uncached = [];

        foreach ($texts as $key => $text) {
            if (! is_string($text) || ! $this->isTranslatable($text)) {
                continue;
            }

            if (array_key_exists($text, $this->resolved)) {
                $result[$key] = $this->resolved[$text];

                continue;
            }

            $cacheKey = $this->cacheKey($text);
            $cached = Cache::get($cacheKey);

            if (is_string($cached) && trim($cached) !== '') {
                $this->resolved[$text] = $cached;
                $result[$key] = $cached;

                continue;
            }

            $uncached[$key] = $text;
        }

        foreach ($this->chunks($uncached) as $chunk) {
            $translations = [];

            for ($attempt = 0; $attempt < self::MAX_ATTEMPTS; $attempt++) {
                $missing = array_diff_key($chunk, $translations);

                if ($missing === []) {
                    break;
                }

                $translations += $this->request($missing);
            }

            foreach (array_diff_key($chunk, $translations) as $key => $text) {
                $translated = $this->requestSingle($text);

                if ($translated !== '') {
                    $translations[$key] = $translated;
                }
            }

            foreach ($chunk as $key => $text) {
                $translated = $translations[$key] ?? null;

                if (! is_string($translated) || trim($translated) === '') {
                    $result[$key] = $text;

                    continue;
                }

                $result[$key] = $translated;
                $this->resolved[$text] = $translated;
                Cache::put($this->cacheKey($text), $translated, now()->addDays(self::CACHE_TTL_DAYS));
            }
        }

        return $result;
    }

    public function translate(string $text): string
    {
        return $this->translateMany(['text' => $text])['text'] ?? $text;
    }

    /**
     * Translate every stored customizer string, including the shipped
     * Indonesian defaults, so no Indonesian copy can leak into an English page
     * that reads the customizer payload directly.
     *
     * @param  array<string, array<string, mixed>>  $pages
     * @return array<string, array<string, mixed>>
     */
    public function localizeCustomizations(array $pages): array
    {
        $strings = [];

        foreach ($pages as $pageKey => $page) {
            if (! is_array($page) || ! is_array($page['content'] ?? null)) {
                continue;
            }

            // Legacy hand-written English copy is no longer maintained. Drop it
            // so English pages use the automatically translated Indonesian copy.
            unset($pages[$pageKey]['content']['en']);

            $this->collectStrings($page['content'], "{$pageKey}.content", $strings);
        }

        if ($strings === []) {
            return $pages;
        }

        $translations = $this->translateMany($strings);

        foreach ($pages as $pageKey => $page) {
            if (! is_array($page) || ! is_array($page['content'] ?? null)) {
                continue;
            }

            $pages[$pageKey]['content'] = $this->applyTranslations(
                $page['content'],
                $translations,
                "{$pageKey}.content",
            );
        }

        return $pages;
    }

    /**
     * @param  array<string, string>  $chunk
     * @return array<string, string>
     */
    private function request(array $chunk): array
    {
        $payload = '';
        $terms = [];

        foreach (array_values($chunk) as $index => $text) {
            $payload .= sprintf(self::SEGMENT_MARKER, $index + 1)."\n"
                .$this->protectTerms($text, $terms)."\n\n";
        }

        $translatedPayload = $this->fetch($payload);

        if ($translatedPayload === '') {
            return [];
        }

        $parts = preg_split(
            '/\[\[\[\s*AYONDEV_SEG_(\d+)\s*\]\]\]/',
            $translatedPayload,
            -1,
            PREG_SPLIT_DELIM_CAPTURE,
        );

        if (! is_array($parts)) {
            return [];
        }

        $keys = array_keys($chunk);
        $result = [];

        for ($i = 1; $i + 1 < count($parts); $i += 2) {
            $position = (int) $parts[$i];
            $key = $keys[$position - 1] ?? null;
            $translated = trim($parts[$i + 1]);

            if ($key === null || $translated === '') {
                continue;
            }

            $result[$key] = $this->restoreTerms($translated, $terms);
        }

        return $result;
    }

    private function fetch(string $payload): string
    {
        try {
            $response = Http::timeout(20)
                ->acceptJson()
                ->get($this->endpoint(), [
                    'client' => 'dict-chrome-ex',
                    'sl' => 'id',
                    'tl' => 'en',
                    'q' => $payload,
                ]);

            if (! $response->successful()) {
                Log::warning('Automatic content translation request was rejected.', [
                    'status' => $response->status(),
                ]);

                return '';
            }

            $decoded = $response->json();

            if (! is_array($decoded)) {
                return '';
            }

            $translatedPayload = '';

            if (array_is_list($decoded) && isset($decoded[0]) && is_string($decoded[0])) {
                foreach ($decoded as $segment) {
                    if (is_string($segment)) {
                        $translatedPayload .= $segment;
                    }
                }
            } elseif (isset($decoded[0]) && is_array($decoded[0])) {
                foreach ($decoded[0] as $segment) {
                    if (is_string($segment)) {
                        $translatedPayload .= $segment;
                    } elseif (is_array($segment) && isset($segment[0]) && is_string($segment[0])) {
                        $translatedPayload .= $segment[0];
                    }
                }
            }

            return trim($translatedPayload) === '' ? '' : $translatedPayload;
        } catch (Throwable $exception) {
            Log::warning('Automatic content translation failed.', [
                'message' => $exception->getMessage(),
            ]);

            return '';
        }
    }

    /**
     * Complete a failed batch with a per-string provider. The free MyMemory
     * endpoint has a per-request length limit, so long copy stays as written
     * rather than breaking the page.
     */
    private function requestSingle(string $text): string
    {
        if (mb_strlen($text) > 450) {
            return '';
        }

        try {
            $response = Http::timeout(15)
                ->acceptJson()
                ->get(self::FALLBACK_ENDPOINT, [
                    'q' => $text,
                    'langpair' => 'id|en',
                ]);

            if (! $response->successful() || (int) $response->json('responseStatus') !== 200) {
                return '';
            }

            $translated = $response->json('responseData.translatedText');

            return is_string($translated) ? trim($translated) : '';
        } catch (Throwable $exception) {
            Log::warning('Fallback content translation failed.', [
                'message' => $exception->getMessage(),
            ]);

            return '';
        }
    }

    /**
     * Replace glossary names with markers the translator leaves untouched.
     *
     * @param  array<string, string>  $terms
     */
    private function protectTerms(string $text, array &$terms): string
    {
        foreach (self::GLOSSARY as $index => $term) {
            if (! str_contains($text, $term)) {
                continue;
            }

            $marker = sprintf(self::TERM_MARKER, $index);
            $text = str_replace($term, $marker, $text);
            $terms[$marker] = $term;
        }

        return $text;
    }

    /**
     * @param  array<string, string>  $terms
     */
    private function restoreTerms(string $text, array $terms): string
    {
        $restored = preg_replace_callback(
            '/\[\[\[\s*TRM_(\d+)\s*\]\]\]/i',
            function (array $matches) use ($terms): string {
                $marker = sprintf(self::TERM_MARKER, (int) $matches[1]);

                return $terms[$marker] ?? $matches[0];
            },
            $text,
        );

        return is_string($restored) ? $restored : $text;
    }

    /**
     * Split strings into endpoint-sized batches without breaking a string.
     *
     * @param  array<string, string>  $texts
     * @return list<array<string, string>>
     */
    private function chunks(array $texts): array
    {
        $chunks = [];
        $current = [];
        $length = 0;

        foreach ($texts as $key => $text) {
            $size = mb_strlen($text) + 40;

            if ($current !== [] && ($length + $size > self::MAX_BATCH_LENGTH || count($current) >= self::MAX_BATCH_ITEMS)) {
                $chunks[] = $current;
                $current = [];
                $length = 0;
            }

            $current[$key] = $text;
            $length += $size;
        }

        if ($current !== []) {
            $chunks[] = $current;
        }

        return $chunks;
    }

    /**
     * Skip values that must never be machine translated: links, e-mail
     * addresses, dates, verification codes, symbol-only labels, and brand
     * names that have no English form.
     */
    private function isTranslatable(string $text): bool
    {
        $trimmed = trim($text);

        if ($trimmed === '' || mb_strlen($trimmed) < 2) {
            return false;
        }

        if (in_array($trimmed, self::GLOSSARY, true)) {
            return false;
        }

        if (! preg_match('/\p{L}/u', $trimmed)) {
            return false;
        }

        if (preg_match('#^(https?://|mailto:|/|www\.)#i', $trimmed)) {
            return false;
        }

        if (preg_match('/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i', $trimmed)) {
            return false;
        }

        if (preg_match('/^\d{4}-\d{2}-\d{2}/', $trimmed)) {
            return false;
        }

        if (preg_match('/^[A-Z0-9]+(?:[-_][A-Z0-9]+)+$/', $trimmed)) {
            return false;
        }

        return true;
    }

    private function cacheKey(string $text): string
    {
        return self::CACHE_PREFIX.sha1($text);
    }

    private function endpoint(): string
    {
        return (string) config(
            'services.translation.endpoint',
            'https://clients5.google.com/translate_a/t',
        );
    }

    /**
     * @param  array<string, string>  $strings
     */
    private function collectStrings(mixed $value, string $path, array &$strings): void
    {
        if (is_string($value)) {
            if ($this->isTranslatable($value)) {
                $strings[$path] = $value;
            }

            return;
        }

        if (! is_array($value)) {
            return;
        }

        foreach ($value as $key => $item) {
            // Legacy per-locale maps are no longer edited or read.
            if ($key === 'en' && is_array($item)) {
                continue;
            }

            $this->collectStrings($item, "{$path}.{$key}", $strings);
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
