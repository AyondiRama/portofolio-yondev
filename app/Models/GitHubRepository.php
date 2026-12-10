<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GitHubRepository extends Model
{
    protected $table = 'github_repositories';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'stars_count' => 'integer',
            'forks_count' => 'integer',
            'is_private' => 'boolean',
            'synced_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
