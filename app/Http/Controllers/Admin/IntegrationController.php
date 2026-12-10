<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\GitHubRepository;
use App\Models\IntegrationSyncLog;
use App\Services\AuditLogger;
use App\Services\GitHubRepositorySyncService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IntegrationController extends Controller
{
    public function __construct(
        private readonly AuditLogger $auditLogger,
        private readonly GitHubRepositorySyncService $githubRepositorySync,
    ) {}

    public function index(): Response
    {
        $latestSuccessfulSync = IntegrationSyncLog::query()
            ->where('service_name', 'github')
            ->where('status', 'success')
            ->latest('executed_at')
            ->first()?->executed_at;

        $repositoryQuery = GitHubRepository::query()->where('is_private', false);
        if ($latestSuccessfulSync !== null) {
            $repositoryQuery->where('synced_at', '>=', $latestSuccessfulSync);
        }

        $repos = $repositoryQuery->orderByDesc('stars_count')
            ->get()
            ->map(fn (GitHubRepository $repo) => [
                'id' => $repo->id,
                'name' => $repo->name,
                'full_name' => $repo->full_name,
                'description' => $repo->description,
                'lang' => $repo->language ?? '-',
                'stars' => $repo->stars_count,
                'forks' => $repo->forks_count,
                'url' => $repo->html_url,
                'updated' => $repo->synced_at?->diffForHumans() ?? 'Belum disinkronkan',
            ]);

        $recentLogs = IntegrationSyncLog::query()
            ->latest('executed_at')
            ->take(5)
            ->get()
            ->map(fn (IntegrationSyncLog $log) => [
                'id' => $log->id,
                'service_name' => $log->service_name,
                'status' => $log->status,
                'items_synced' => $log->items_synced,
                'error_message' => $log->error_message,
                'executed_at' => $log->executed_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Integrations/Index', [
            'repos' => $repos,
            'syncLogs' => $recentLogs,
            'hasToken' => ! empty(config('services.github.token')),
            'lastSyncedAt' => $latestSuccessfulSync?->toIso8601String(),
        ]);
    }

    public function sync(Request $request): RedirectResponse
    {
        $syncResult = $this->githubRepositorySync->synchronizePublicRepositories();
        $errorMessage = $syncResult['error_key'] !== null
            ? __('messages.'.$syncResult['error_key'])
            : null;

        IntegrationSyncLog::create([
            'service_name' => 'github',
            'status' => $syncResult['status'],
            'items_synced' => $syncResult['count'],
            'error_message' => $errorMessage,
            'executed_at' => $syncResult['synced_at'] ?? now(),
        ]);

        $this->auditLogger->log(
            event: 'synced',
            auditableType: GitHubRepository::class,
            auditableId: 0,
            newValues: [
                'items_synced' => $syncResult['count'],
                'success' => $syncResult['status'] === 'success',
            ],
            request: $request,
        );

        if ($errorMessage !== null) {
            return back()->with('error', $errorMessage);
        }

        return back()->with('success', __('messages.github_sync_success', [
            'count' => $syncResult['count'],
        ]));
    }
}
