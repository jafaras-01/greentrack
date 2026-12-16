<?php

use App\Http\Controllers\Api\V1\AnalyticsController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ClassificationController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\DepositController;
use App\Http\Controllers\Api\V1\FacilityController;
use App\Http\Controllers\Api\V1\PickupController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\RewardsController;
use App\Http\Controllers\Api\V1\WasteCategoryController;
use App\Http\Controllers\Api\V1\WasteReportController;
use App\Http\Middleware\ApiTokenAuth;
use App\Http\Middleware\AutoMigrateMySql;
use App\Http\Middleware\EnsureUserHasRole;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware(AutoMigrateMySql::class)->group(function () {
    Route::get('/health', function () {
        return response()->json([
            'success' => true,
            'message' => 'GreenTrack Laravel MVC + MySQL API v1 is running',
            'data' => [
                'service' => 'greentrack-laravel-mysql',
                'framework' => 'Laravel ' . app()->version(),
                'database' => config('database.default'),
                'timezone' => config('app.timezone', 'UTC'),
            ],
            'meta' => null,
        ]);
    });

    // Public Master Data & Auth
    Route::get('/waste-categories', [WasteCategoryController::class, 'index']);
    Route::get('/facilities', [FacilityController::class, 'index']);
    Route::get('/facilities/{facility}', [FacilityController::class, 'show']);

    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    // Protected Routes (Bearer Token Auth)
    Route::middleware(ApiTokenAuth::class)->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);

        // Live Dashboard Statistics
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // AI Waste Classification
        Route::get('/classifications', [ClassificationController::class, 'index']);
        Route::post('/classifications', [ClassificationController::class, 'store']);
        Route::patch('/classifications/{classification}/correction', [ClassificationController::class, 'correction']);
        Route::delete('/classifications/{classification}', [ClassificationController::class, 'destroy']);

        // Modul CRUD 1: Waste Reports
        Route::get('/waste-reports', [WasteReportController::class, 'index']);
        Route::post('/waste-reports', [WasteReportController::class, 'store']);
        Route::get('/waste-reports/{wasteReport}', [WasteReportController::class, 'show']);
        Route::put('/waste-reports/{wasteReport}', [WasteReportController::class, 'update']);
        Route::delete('/waste-reports/{wasteReport}', [WasteReportController::class, 'destroy']);

        // Modul CRUD 2: Waste Pickups
        Route::get('/pickups', [PickupController::class, 'index']);
        Route::post('/pickups', [PickupController::class, 'store']);
        Route::put('/pickups/{pickup}', [PickupController::class, 'update']);
        Route::delete('/pickups/{pickup}', [PickupController::class, 'destroy']);
        Route::patch('/pickups/{pickup}/cancel', [PickupController::class, 'cancel']);
        Route::patch('/pickups/{pickup}/status', [PickupController::class, 'updateStatus']);

        // Waste Deposits & Modul CRUD 3: Facilities
        Route::get('/deposits', [DepositController::class, 'index']);
        Route::middleware(EnsureUserHasRole::class . ':WASTE_BANK,ADMIN')->group(function () {
            Route::post('/facilities', [FacilityController::class, 'store']);
            Route::put('/facilities/{facility}', [FacilityController::class, 'update']);
            Route::delete('/facilities/{facility}', [FacilityController::class, 'destroy']);
            Route::post('/deposits', [DepositController::class, 'store']);
            Route::patch('/deposits/{deposit}/verify', [DepositController::class, 'verify']);
            Route::patch('/deposits/{deposit}/reject', [DepositController::class, 'reject']);
        });

        // Green Points & Leaderboard
        Route::get('/points/balance', [RewardsController::class, 'balance']);
        Route::get('/points/history', [RewardsController::class, 'history']);
        Route::get('/leaderboard', [RewardsController::class, 'leaderboard']);

        // Admin-only Routes
        Route::middleware(EnsureUserHasRole::class . ':ADMIN')->group(function () {
            Route::patch('/waste-reports/{wasteReport}/verify', [WasteReportController::class, 'verify']);
            Route::patch('/pickups/{pickup}/assign', [PickupController::class, 'assign']);
            Route::get('/admin/analytics', [AnalyticsController::class, 'adminSummary']);
            Route::get('/admin/users', [AnalyticsController::class, 'users']);
            Route::patch('/admin/users/{user}/role', [AnalyticsController::class, 'updateUserRole']);
        });
    });
});
