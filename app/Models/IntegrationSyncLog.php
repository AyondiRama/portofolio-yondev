<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;

class IntegrationSyncLog extends Model
{
    use HasFactory, MassPrunable;

    public $timestamps = false;

    protected $guarded = ['id'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'items_synced' => 'integer',
            'executed_at' => 'datetime',
        ];
    }

    public function prunable(): Builder
    {
        return static::where('executed_at', '<=', now()->subDays(60));
    }
}
