<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WasteClassification extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'image_path',
        'predicted_category_id',
        'corrected_category_id',
        'confidence_score',
        'model_version',
        'classification_status',
    ];

    protected function casts(): array
    {
        return [
            'confidence_score' => 'decimal:4',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function predictedCategory(): BelongsTo
    {
        return $this->belongsTo(WasteCategory::class, 'predicted_category_id');
    }

    public function correctedCategory(): BelongsTo
    {
        return $this->belongsTo(WasteCategory::class, 'corrected_category_id');
    }
}
