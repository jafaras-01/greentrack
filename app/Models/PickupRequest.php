<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class PickupRequest extends Model
{
    use SoftDeletes;

    public const STATUS_PENDING = 'PENDING';
    public const STATUS_APPROVED = 'APPROVED';
    public const STATUS_ASSIGNED = 'ASSIGNED';
    public const STATUS_ON_THE_WAY = 'ON_THE_WAY';
    public const STATUS_COLLECTED = 'COLLECTED';
    public const STATUS_COMPLETED = 'COMPLETED';
    public const STATUS_CANCELLED = 'CANCELLED';
    public const STATUS_REJECTED = 'REJECTED';

    protected $fillable = [
        'user_id',
        'category_id',
        'estimated_weight',
        'actual_weight',
        'pickup_address',
        'latitude',
        'longitude',
        'scheduled_at',
        'status',
        'notes',
        'evidence_path',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'estimated_weight' => 'decimal:2',
            'actual_weight' => 'decimal:2',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'scheduled_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WasteCategory::class, 'category_id');
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(PickupAssignment::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(PickupStatusHistory::class);
    }
}
