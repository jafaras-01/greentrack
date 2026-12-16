<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\WasteDeposit;
use App\Models\WasteDepositItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class DepositController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = WasteDeposit::with(['facility', 'user:id,name,email', 'items.category'])->latest();

        if ($user->hasRole(Role::USER)) {
            $query->where('user_id', $user->id);
        } elseif ($user->hasRole(Role::WASTE_BANK)) {
            $query->whereHas('facility', fn ($q) => $q->where('owner_user_id', $user->id));
        }

        $deposits = $query->paginate(15);

        return response()->json([
            'success' => true,
            'message' => 'Deposits retrieved.',
            'data' => $deposits->items(),
            'meta' => [
                'current_page' => $deposits->currentPage(),
                'last_page' => $deposits->lastPage(),
                'total' => $deposits->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'facility_id' => ['required', 'integer', 'exists:facilities,id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.category_id' => ['required', 'integer', 'exists:waste_categories,id'],
            'items.*.weight' => ['required', 'numeric', 'gt:0'],
            'items.*.unit_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        $deposit = DB::transaction(function () use ($request, $validated) {
            $totalWeight = 0;
            $totalValue = 0;

            foreach ($validated['items'] as $item) {
                $totalWeight += (float) $item['weight'];
                if (isset($item['unit_price'])) {
                    $totalValue += (float) $item['weight'] * (float) $item['unit_price'];
                }
            }

            $created = WasteDeposit::create([
                'user_id' => $validated['user_id'],
                'facility_id' => $validated['facility_id'],
                'transaction_code' => 'DEP-' . strtoupper(Str::random(8)),
                'total_weight' => $totalWeight,
                'transaction_value' => $totalValue > 0 ? $totalValue : null,
                'status' => WasteDeposit::STATUS_PENDING,
                'received_by' => $request->user()->id,
            ]);

            foreach ($validated['items'] as $item) {
                $unitPrice = $item['unit_price'] ?? null;
                WasteDepositItem::create([
                    'deposit_id' => $created->id,
                    'category_id' => $item['category_id'],
                    'weight' => $item['weight'],
                    'unit_price' => $unitPrice,
                    'subtotal' => $unitPrice !== null ? (float) $item['weight'] * (float) $unitPrice : null,
                ]);
            }

            return $created->load(['facility', 'user:id,name,email', 'items.category']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Deposit recorded.',
            'data' => $deposit,
            'meta' => null,
        ], Response::HTTP_CREATED);
    }

    public function verify(WasteDeposit $deposit): JsonResponse
    {
        $deposit->update([
            'status' => WasteDeposit::STATUS_VERIFIED,
            'verified_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Deposit verified.',
            'data' => $deposit->fresh(['facility', 'items.category']),
            'meta' => null,
        ]);
    }

    public function reject(WasteDeposit $deposit): JsonResponse
    {
        $deposit->update([
            'status' => WasteDeposit::STATUS_REJECTED,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Deposit rejected.',
            'data' => $deposit->fresh(['facility', 'items.category']),
            'meta' => null,
        ]);
    }
}
