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
use Illuminate\Http\Request;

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
                'total_facilities' => Facility::count(),
                'total_reports' => WasteReport::count(),
                'verified_reports' => WasteReport::where('verification_status', WasteReport::STATUS_VERIFIED)->count(),
                'total_pickups' => PickupRequest::count(),
                'completed_pickups' => PickupRequest::where('status', PickupRequest::STATUS_COMPLETED)->count(),
                'total_deposits' => WasteDeposit::count(),
                'total_verified_waste_weight' => round($verifiedReportWeight + $completedPickupWeight + $verifiedDepositWeight, 2),
                'total_points_distributed' => (int) PointTransaction::sum('points'),
            ],
            'meta' => null,
        ]);
    }

    public function users(): JsonResponse
    {
        $users = User::with('role')->orderBy('id')->get()->map(fn (User $u) => [
            'id' => $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'role' => $u->role?->name ?? 'USER',
            'is_active' => $u->is_active,
            'created_at' => $u->created_at,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Users retrieved.',
            'data' => $users,
            'meta' => null,
        ]);
    }

    public function updateUserRole(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['required', 'string', 'in:USER,COLLECTOR,WASTE_BANK,ADMIN'],
        ]);

        $role = Role::where('name', $validated['role'])->firstOrFail();
        $user->update(['role_id' => $role->id]);

        return response()->json([
            'success' => true,
            'message' => 'Role pengguna berhasil diperbarui.',
            'data' => [
                'id' => $user->id,
                'role' => $role->name,
            ],
            'meta' => null,
        ]);
    }
}
