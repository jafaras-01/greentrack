<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Facility extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'owner_user_id',
        'name',
        'type',
        'address',
        'latitude',
        'longitude',
        'phone',
        'operating_hours',
        'operational_status',
        'verification_status',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'operating_hours' => 'array',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function wasteCategories(): BelongsToMany
    {
        return $this->belongsToMany(WasteCategory::class, 'facility_waste_categories', 'facility_id', 'category_id')
            ->withPivot('acceptance_notes');
    }
}
