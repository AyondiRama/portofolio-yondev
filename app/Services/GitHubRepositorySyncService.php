<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\GitHubRepository;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GitHubRepositorySyncService
{
    private const API_URL = 'https://api.github.com/user/repos';

    private const MAX_PAGES = 50;

    /**
     * @return array{
     *     status: 'success'|'failed'|'rate_limited',
     *     count: int,
     *     error_key: string|null,
     *     synced_at: Carbon|null
     * }
     */
    public function synchronizePublicRepositories(): array
    {
        $token = config('services.github.token');

        if (! is_string($token) || trim($token) === '') {
            return $this->failure('github_sync_token_missing');
        }

        $repositories = [];
        $page = 1;
        $syncedAt = now()->startOfSecond();

        try {
            do {
                $response = Http::withToken($token)
                    ->acceptJson()
                    ->withHeaders([
                        'X-GitHub-Api-Version' => '2022-11-28',
                        'User-Agent' => 'AYONDEV-Portfolio',
                    ])
                    ->connectTimeout(5)
                    ->timeout(20)
                    ->get(self::API_URL, [
                        'visibility' => 'public',
                        'affiliation' => 'owner',
                        'sort' => 'updated',
                        'direction' => 'desc',
                        'per_page' => 100,
                        'page' => $page,
                    ]);

                if (! $response->successful()) {
                    return $this->failureForResponse(
                        status: $response->status(),
                        rateLimitRemaining: $response->header('X-RateLimit-Remaining'),
                    );
                }

                $pageItems = $response->json();
                if (! is_array($pageItems) || ! array_is_list($pageItems)) {
                    return $this->failure('github_sync_invalid_response');
                }

                foreach ($pageItems as $repository) {
                    if (! is_array($repository) || ($repository['private'] ?? true) !== false) {
                        continue;
                    }

                    $attributes = $this->repositoryAttributes($repository, $syncedAt);
                    if ($attributes !== null) {
                        $repositories[] = $attributes;
                    }
                }

                $nextPage = $this->nextPage($response->header('Link'));
                if ($nextPage !== null && $page >= self::MAX_PAGES) {
                    return $this->failure('github_sync_too_many_pages');
                }

                $page = $nextPage;
            } while ($page !== null);
        } catch (ConnectionException $exception) {
            Log::warning('GitHub repository synchronization could not connect.', [
                'exception' => $exception::class,
            ]);

            return $this->failure('github_sync_connection_error');
        } catch (\Throwable $exception) {
            Log::warning('GitHub repository synchronization failed.', [
                'exception' => $exception::class,
            ]);

            return $this->failure('github_sync_failed');
        }

        try {
            if ($repositories !== []) {
                DB::transaction(static function () use ($repositories): void {
                    GitHubRepository::query()->upsert(
                        $repositories,
                        ['github_repo_id'],
                        [
                            'name',
                            'full_name',
                            'html_url',
                            'description',
                            'language',
                            'stars_count',
                            'forks_count',
                            'is_private',
                            'synced_at',
                            'updated_at',
                        ],
                    );
                });
            }
        } catch (\Throwable $exception) {
            Log::error('GitHub repository synchronization could not update local data.', [
                'exception' => $exception::class,
            ]);

            return $this->failure('github_sync_persist_failed');
        }

        return [
            'status' => 'success',
            'count' => count($repositories),
            'error_key' => null,
            'synced_at' => $syncedAt,
        ];
    }

    /**
     * @param  array<string, mixed>  $repository
     * @return array<string, mixed>|null
     */
    private function repositoryAttributes(array $repository, Carbon $syncedAt): ?array
    {
        $repositoryId = filter_var($repository['id'] ?? null, FILTER_VALIDATE_INT, [
            'options' => ['min_range' => 1],
        ]);
        $name = $repository['name'] ?? null;
        $fullName = $repository['full_name'] ?? null;
        $url = $repository['html_url'] ?? null;
        $urlParts = is_string($url) ? parse_url($url) : false;

        if (
            ! is_int($repositoryId)
            || ! is_string($name)
            || ! is_string($fullName)
            || ! is_array($urlParts)
            || ($urlParts['scheme'] ?? null) !== 'https'
            || ($urlParts['host'] ?? null) !== 'github.com'
        ) {
            return null;
        }

        return [
            'github_repo_id' => $repositoryId,
            'name' => $name,
            'full_name' => $fullName,
            'html_url' => $url,
            'description' => is_string($repository['description'] ?? null)
                ? $repository['description']
                : null,
            'language' => is_string($repository['language'] ?? null)
                ? $repository['language']
                : null,
            'stars_count' => max(0, (int) ($repository['stargazers_count'] ?? 0)),
            'forks_count' => max(0, (int) ($repository['forks_count'] ?? 0)),
            'is_private' => false,
            'synced_at' => $syncedAt,
            'created_at' => $syncedAt,
            'updated_at' => $syncedAt,
        ];
    }

    private function nextPage(?string $linkHeader): ?int
    {
        if (! is_string($linkHeader) || $linkHeader === '') {
            return null;
        }

        foreach (explode(',', $linkHeader) as $link) {
            if (! preg_match('/<([^>]+)>;\s*rel="next"/', trim($link), $matches)) {
                continue;
            }

            $queryString = parse_url($matches[1], PHP_URL_QUERY);
            if (! is_string($queryString)) {
                return null;
            }

            parse_str($queryString, $query);
            $page = filter_var($query['page'] ?? null, FILTER_VALIDATE_INT, [
                'options' => ['min_range' => 1],
            ]);

            return is_int($page) ? $page : null;
        }

        return null;
    }

    /**
     * @return array{
     *     status: 'failed'|'rate_limited',
     *     count: int,
     *     error_key: string,
     *     synced_at: null
     * }
     */
    private function failure(string $errorKey, string $status = 'failed'): array
    {
        return [
            'status' => $status,
            'count' => 0,
            'error_key' => $errorKey,
            'synced_at' => null,
        ];
    }

    /**
     * @return array{
     *     status: 'failed'|'rate_limited',
     *     count: int,
     *     error_key: string,
     *     synced_at: null
     * }
     */
    private function failureForResponse(int $status, mixed $rateLimitRemaining): array
    {
        if ($status === 401) {
            return $this->failure('github_sync_token_rejected');
        }

        if ($status === 403 || $status === 429) {
            if ($status === 429 || (string) $rateLimitRemaining === '0') {
                return $this->failure('github_sync_rate_limited', 'rate_limited');
            }

            return $this->failure('github_sync_permission_denied');
        }

        return $this->failure('github_sync_failed');
    }
}
