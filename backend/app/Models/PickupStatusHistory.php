<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PickupStatusHistory extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'pickup_request_id',
        'changed_by',
        'old_status',
        'new_status',
        'notes',
    ];

    public function pickupRequest(): BelongsTo
    {
        return $this->belongsTo(PickupRequest::class);
    }

    public function changer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
