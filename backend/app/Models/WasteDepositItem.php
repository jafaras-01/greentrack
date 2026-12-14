<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WasteDepositItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'deposit_id',
        'category_id',
        'weight',
        'unit_price',
        'subtotal',
    ];

    protected function casts(): array
    {
        return [
            'weight' => 'decimal:2',
            'unit_price' => 'decimal:2',
            'subtotal' => 'decimal:2',
        ];
    }

    public function deposit(): BelongsTo
    {
        return $this->belongsTo(WasteDeposit::class, 'deposit_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(WasteCategory::class, 'category_id');
    }
}
