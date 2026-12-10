<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    use HasFactory, HasOpaqueRouteKey;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'start_date' => 'date',
            'end_date' => 'date',
            'is_current' => 'boolean',
            'is_remote' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
