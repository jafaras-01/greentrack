<?php

use App\Http\Controllers\Api\V1\AnalyticsController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ClassificationController;
use App\Http\Controllers\Api\V1\DepositController;
use App\Http\Controllers\Api\V1\FacilityController;
use App\Http\Controllers\Api\V1\PickupController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\RewardsController;
use App\Http\Controllers\Api\V1\WasteCategoryController;
use App\Http\Controllers\Api\V1\WasteReportController;
use App\Http\Middleware\EnsureUserHasRole;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', function () {
        return response()->json([
            'success' => true,
            'message' => 'GreenTrack API v1 is running',
            'data' => [
                'service' => 'greentrack-backend',
                'version' => '1.0.0',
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

    // Protected Routes (Sanctum)
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        Route::get('/profile', [ProfileController::class, 'show']);
        Route::put('/profile', [ProfileController::class, 'update']);

        // AI Waste Classification
        Route::get('/classifications', [ClassificationController::class, 'index']);
        Route::post('/classifications', [ClassificationController::class, 'store']);
        Route::patch('/classifications/{classification}/correction', [ClassificationController::class, 'correction']);
        Route::delete('/classifications/{classification}', [ClassificationController::class, 'destroy']);

        // Waste Reports (Full CRUD)
        Route::get('/waste-reports', [WasteReportController::class, 'index']);
        Route::post('/waste-reports', [WasteReportController::class, 'store']);
        Route::get('/waste-reports/{wasteReport}', [WasteReportController::class, 'show']);
        Route::put('/waste-reports/{wasteReport}', [WasteReportController::class, 'update']);
        Route::delete('/waste-reports/{wasteReport}', [WasteReportController::class, 'destroy']);

        // Waste Pickups (Full CRUD)
        Route::get('/pickups', [PickupController::class, 'index']);
        Route::post('/pickups', [PickupController::class, 'store']);
        Route::put('/pickups/{pickup}', [PickupController::class, 'update']);
        Route::delete('/pickups/{pickup}', [PickupController::class, 'destroy']);
        Route::patch('/pickups/{pickup}/cancel', [PickupController::class, 'cancel']);
        Route::patch('/pickups/{pickup}/status', [PickupController::class, 'updateStatus']);
        Route::post('/pickups/{pickup}/evidence', [PickupController::class, 'uploadEvidence']);

        // Waste Deposits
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
            Route::get('/admin/analytics', [AnalyticsController::class, 'adminSummary']);
            Route::patch('/pickups/{pickup}/assign', [PickupController::class, 'assign']);
            Route::patch('/waste-reports/{wasteReport}/verify', [WasteReportController::class, 'verify']);
            Route::get('/admin/ping', fn () => response()->json(['success' => true, 'message' => 'Admin access verified']));
        });
    });
});
