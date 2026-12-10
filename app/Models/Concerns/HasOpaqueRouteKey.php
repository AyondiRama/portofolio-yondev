<?php

declare(strict_types=1);

namespace App\Models\Concerns;

use App\Support\OpaqueRouteKey;
use Illuminate\Database\Eloquent\Model;

/**
 * Exposes a scope-bound encrypted route key for URL binding instead of raw IDs.
 */
trait HasOpaqueRouteKey
{
    public function initializeHasOpaqueRouteKey(): void
    {
        if (! in_array('route_key', $this->appends, true)) {
            $this->appends[] = 'route_key';
        }
    }

    public function routeKey(): string
    {
        $key = $this->getKey();
        if ($key === null || (int) $key <= 0) {
            return '';
        }

        return OpaqueRouteKey::encode(static::class, (int) $key);
    }

    public function getRouteKeyAttribute(): string
    {
        return $this->routeKey();
    }

    public function getRouteKey(): mixed
    {
        return $this->routeKey();
    }

    public function resolveRouteBinding($value, $field = null): ?Model
    {
        if ($field !== null) {
            return parent::resolveRouteBinding($value, $field);
        }

        if (! is_string($value)) {
            return null;
        }

        $id = OpaqueRouteKey::decode(static::class, $value);
        if ($id === null) {
            return null;
        }

        return static::query()->whereKey($id)->first();
    }
}
