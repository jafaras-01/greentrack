<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WasteCategory extends Model
{
    protected $fillable = [
        'code',
        'name',
        'description',
        'disposal_guide',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function wasteReports(): HasMany
    {
        return $this->hasMany(WasteReport::class, 'category_id');
    }
}
