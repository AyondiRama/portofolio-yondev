<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\AuditLog;
use App\Models\Certificate;
use App\Models\Project;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $projectStats = Project::query()
            ->selectRaw("COUNT(*) as total, COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) as published")
            ->first();

        $certificateStats = Certificate::query()
            ->selectRaw("COUNT(*) as total, COALESCE(SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END), 0) as active")
            ->first();

        $articleStats = Article::query()
            ->selectRaw("COUNT(*) as total, COALESCE(SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END), 0) as published, COALESCE(SUM(view_count), 0) as views")
            ->first();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_projects' => (int) ($projectStats?->total ?? 0),
                'published_projects' => (int) ($projectStats?->published ?? 0),
                'total_certificates' => (int) ($certificateStats?->total ?? 0),
                'active_certificates' => (int) ($certificateStats?->active ?? 0),
                'total_articles' => (int) ($articleStats?->total ?? 0),
                'published_articles' => (int) ($articleStats?->published ?? 0),
                'total_views' => (int) ($articleStats?->views ?? 0),
                'total_users' => User::count(),
            ],
            'recentActivities' => AuditLog::with('user:id,name')
                ->select(['id', 'user_id', 'event', 'auditable_type', 'auditable_id', 'created_at'])
                ->latest('created_at')
                ->take(10)
                ->get(),
        ]);
    }
}
