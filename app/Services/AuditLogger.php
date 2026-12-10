<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Centralizes immutable change-data-capture audit trail entries across controllers.
 */
class AuditLogger
{
    private const REDACTED_KEY_PATTERN = '/password|secret|recovery_codes|remember_token|private_file_path|locked_file_path|^token$/i';

    /**
     * Record a persistent audit log entry for an administrative or public event.
     *
     * @param  array<string, mixed>|null  $oldValues
     * @param  array<string, mixed>|null  $newValues
     */
    public function log(
        string $event,
        string $auditableType,
        int $auditableId,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?Request $request = null,
        ?int $userId = null,
    ): AuditLog {
        $activeRequest = $request ?? request();

        return AuditLog::create([
            'user_id' => $userId ?? Auth::id(),
            'event' => $event,
            'auditable_type' => $auditableType,
            'auditable_id' => $auditableId,
            'old_values' => $this->sanitizePayload($oldValues),
            'new_values' => $this->sanitizePayload($newValues),
            'ip_address' => $activeRequest->ip(),
            'user_agent' => $activeRequest->userAgent(),
            'created_at' => now(),
        ]);
    }

    /**
     * Strip sensitive credential fields before persisting audit history.
     *
     * @param  array<string, mixed>|null  $payload
     * @return array<string, mixed>|null
     */
    private function sanitizePayload(?array $payload): ?array
    {
        if ($payload === null) {
            return null;
        }

        $sanitized = [];

        foreach ($payload as $key => $value) {
            if (is_string($key) && preg_match(self::REDACTED_KEY_PATTERN, $key) === 1) {
                $sanitized[$key] = '[REDACTED]';

                continue;
            }

            $sanitized[$key] = is_array($value) ? $this->sanitizePayload($value) : $value;
        }

        return $sanitized;
    }
}
