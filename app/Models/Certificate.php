<?php

namespace App\Models;

use App\Models\Concerns\HasOpaqueRouteKey;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Certificate extends Model
{
    use HasFactory, HasOpaqueRouteKey;

    protected $guarded = ['id'];

    /**
     * Secret material never leaves the server.
     *
     * @var list<string>
     */
    protected $hidden = [
        'private_file_path',
        'locked_file_path',
        'app_credential_secret_hash',
    ];

    /**
     * @var list<string>
     */
    protected $appends = [
        'has_locked_archive',
        'credential_thumbnail_url',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'issue_date' => 'date',
            'expiration_date' => 'date',
            'does_not_expire' => 'boolean',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
            'app_credential_generated_at' => 'datetime',
        ];
    }

    public function verifications(): HasMany
    {
        return $this->hasMany(CertificateVerification::class);
    }

    public function getHasLockedArchiveAttribute(): bool
    {
        return filled($this->locked_file_path);
    }

    public function getCredentialThumbnailUrlAttribute(): ?string
    {
        return filled($this->credential_thumbnail_path)
            ? Storage::disk('public')->url($this->credential_thumbnail_path)
            : null;
    }
}
