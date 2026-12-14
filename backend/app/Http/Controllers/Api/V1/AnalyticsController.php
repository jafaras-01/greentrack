<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Models\PickupRequest;
use App\Models\PointTransaction;
use App\Models\Role;
use App\Models\User;
use App\Models\WasteDeposit;
use App\Models\WasteReport;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    public function adminSummary(): JsonResponse
    {
        $verifiedReportWeight = (float) WasteReport::where('verification_status', WasteReport::STATUS_VERIFIED)
            ->sum('estimated_weight');
        $completedPickupWeight = (float) PickupRequest::where('status', PickupRequest::STATUS_COMPLETED)
            ->sum('actual_weight');
        $verifiedDepositWeight = (float) WasteDeposit::where('status', WasteDeposit::STATUS_VERIFIED)
            ->sum('total_weight');

        return response()->json([
            'success' => true,
            'message' => 'Admin analytics retrieved.',
            'data' => [
                'total_users' => User::count(),
                'active_users' => User::where('is_active', true)->count(),
                'total_collectors' => User::whereHas('role', fn ($q) => $q->where('name', Role::COLLECTOR))->count(),
                'total_waste_banks' => Facility::where('type', 'BANK_SAMPAH')->count(),
                'total_pickups' => PickupRequest::count(),
                'completed_pickups' => PickupRequest::where('status', PickupRequest::STATUS_COMPLETED)->count(),
                'total_deposits' => WasteDeposit::count(),
                'total_verified_waste_weight' => round($verifiedReportWeight + $completedPickupWeight + $verifiedDepositWeight, 2),
                'total_points_distributed' => (int) PointTransaction::sum('points'),
            ],
            'meta' => null,
        ]);
    }
}
