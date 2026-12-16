<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PickupRequest;
use App\Models\PointTransaction;
use App\Models\Role;
use App\Models\WasteReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $isGlobal = $user->hasRole([Role::ADMIN, Role::COLLECTOR]);

        $reportsQuery = WasteReport::with('category')->latest();
        $pickupsQuery = PickupRequest::with('category')->latest();
        $pointsQuery = PointTransaction::query();

        if (!$isGlobal) {
            $reportsQuery->where('user_id', $user->id);
            $pickupsQuery->where('user_id', $user->id);
            $pointsQuery->where('user_id', $user->id);
        }

        $reports = $reportsQuery->get();
        $pickups = $pickupsQuery->get();
        $points = (int) $pointsQuery->sum('points');

        $verifiedReportWeight = (float) $reports
            ->where('verification_status', WasteReport::STATUS_VERIFIED)
            ->sum('estimated_weight');

        $completedPickupWeight = (float) $pickups
            ->where('status', PickupRequest::STATUS_COMPLETED)
            ->sum(fn ($p) => (float) ($p->actual_weight ?? $p->estimated_weight ?? 0));

        $catMap = [];
        foreach ($reports as $r) {
            $code = $r->category?->code ?? 'OTHER';
            $name = $r->category?->name ?? 'Lainnya';
            if (!isset($catMap[$code])) {
                $catMap[$code] = ['code' => $code, 'name' => $name, 'weight' => 0.0, 'count' => 0];
            }
            $catMap[$code]['weight'] = round($catMap[$code]['weight'] + (float) $r->estimated_weight, 2);
            $catMap[$code]['count']++;
        }

        foreach ($pickups as $p) {
            $code = $p->category?->code ?? 'OTHER';
            $name = $p->category?->name ?? 'Lainnya';
            if (!isset($catMap[$code])) {
                $catMap[$code] = ['code' => $code, 'name' => $name, 'weight' => 0.0, 'count' => 0];
            }
            $w = (float) ($p->actual_weight ?? $p->estimated_weight ?? 0);
            $catMap[$code]['weight'] = round($catMap[$code]['weight'] + $w, 2);
            $catMap[$code]['count']++;
        }

        $breakdown = array_values($catMap);
        usort($breakdown, fn ($a, $b) => $b['weight'] <=> $a['weight']);

        $activities = [];
        foreach ($reports->take(5) as $r) {
            $activities[] = [
                'id' => 'REP-' . $r->id,
                'type' => 'Laporan Sampah',
                'category' => $r->category?->name ?? '-',
                'weight' => (float) $r->estimated_weight,
                'status' => $r->verification_status,
                'detail' => $r->description ?: 'Laporan pemilahan sampah',
                'created_at' => $r->created_at?->toISOString(),
            ];
        }
        foreach ($pickups->take(5) as $p) {
            $activities[] = [
                'id' => 'PCK-' . $p->id,
                'type' => 'Penjemputan',
                'category' => $p->category?->name ?? '-',
                'weight' => (float) ($p->actual_weight ?? $p->estimated_weight ?? 0),
                'status' => $p->status,
                'detail' => $p->pickup_address,
                'created_at' => $p->created_at?->toISOString(),
            ];
        }

        usort($activities, fn ($a, $b) => strcmp((string) $b['created_at'], (string) $a['created_at']));

        return response()->json([
            'success' => true,
            'message' => 'Dashboard statistics retrieved.',
            'data' => [
                'scope' => $isGlobal ? 'GLOBAL' : 'PERSONAL',
                'verified_waste_weight' => round($verifiedReportWeight + $completedPickupWeight, 2),
                'total_reports' => $reports->count(),
                'verified_reports' => $reports->where('verification_status', WasteReport::STATUS_VERIFIED)->count(),
                'pending_reports' => $reports->where('verification_status', WasteReport::STATUS_PENDING)->count(),
                'total_pickups' => $pickups->count(),
                'completed_pickups' => $pickups->where('status', PickupRequest::STATUS_COMPLETED)->count(),
                'pending_pickups' => $pickups->where('status', PickupRequest::STATUS_PENDING)->count(),
                'green_points' => $points,
                'category_breakdown' => $breakdown,
                'recent_activities' => array_slice($activities, 0, 6),
            ],
            'meta' => null,
        ]);
    }
}
