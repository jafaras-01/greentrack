<?php

use Database\Seeders\GreenTrackSeeder;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        (new GreenTrackSeeder())->run();
    }

    public function down(): void
    {
        // Seed data rollback handled by table drop
    }
};
