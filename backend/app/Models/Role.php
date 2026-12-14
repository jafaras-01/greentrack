<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    public const USER = 'USER';
    public const COLLECTOR = 'COLLECTOR';
    public const WASTE_BANK = 'WASTE_BANK';
    public const ADMIN = 'ADMIN';

    protected $fillable = ['name', 'description'];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}
