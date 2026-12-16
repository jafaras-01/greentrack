<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PointTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RewardsController extends Controller
{
    public function balance(Request $request): JsonResponse
    {
        $total = (int) PointTransaction::where('user_id', $request->user()->id)->sum('points');

        return response()->json([
            'success' => true,
            'message' => 'Point balance retrieved.',
            'data' => [
                'balance' => $total,
            ],
            'meta' => null,
        ]);
    }

    public function history(Request $request): JsonResponse
    {
        $items = PointTransaction::where('user_id', $request->user()->id)
            ->latest('created_at')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'message' => 'Point history retrieved.',
            'data' => $items->items(),
            'meta' => [
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
                'total' => $items->total(),
            ],
        ]);
    }

    public function leaderboard(): JsonResponse
    {
        $leaders = PointTransaction::query()
            ->join('users', 'users.id', '=', 'point_transactions.user_id')
            ->select('users.id', 'users.name', DB::raw('SUM(point_transactions.points) as total_points'))
            ->groupBy('users.id', 'users.name')
            ->orderByDesc('total_points')
            ->limit(20)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Leaderboard retrieved.',
            'data' => $leaders,
            'meta' => null,
        ]);
    }
}
