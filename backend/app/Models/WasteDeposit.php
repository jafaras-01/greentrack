<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WasteDeposit extends Model
{
    public const STATUS_PENDING = 'PENDING';
    public const STATUS_RECEIVED = 'RECEIVED';
    public const STATUS_VERIFIED = 'VERIFIED';
    public const STATUS_REJECTED = 'REJECTED';

    protected $fillable = [
        'user_id',
        'facility_id',
        'transaction_code',
        'total_weight',
        'transaction_value',
        'status',
        'received_by',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'total_weight' => 'decimal:2',
            'transaction_value' => 'decimal:2',
            'verified_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function facility(): BelongsTo
    {
        return $this->belongsTo(Facility::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(WasteDepositItem::class, 'deposit_id');
    }
}
