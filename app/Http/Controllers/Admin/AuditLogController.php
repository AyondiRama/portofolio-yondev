<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/AuditLogs/Index', [
            'logs' => AuditLog::with('user:id,name')
                ->select([
                    'id',
                    'user_id',
                    'event',
                    'auditable_type',
                    'auditable_id',
                    'old_values',
                    'new_values',
                    'ip_address',
                    'user_agent',
                    'created_at',
                ])
                ->latest('created_at')
                ->take(50)
                ->get(),
        ]);
    }
}
