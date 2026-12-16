<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\Response;

class AutoMigrateMySql
{
    private static bool $checked = false;

    public function handle(Request $request, Closure $next): Response
    {
        if (!self::$checked) {
            try {
                if (!Schema::hasTable('roles')) {
                    Artisan::call('migrate', ['--force' => true]);
                }
                self::$checked = true;
            } catch (\Throwable) {
                // Allow health endpoint or validation error handling to report cleanly
            }
        }

        return $next($request);
    }
}
