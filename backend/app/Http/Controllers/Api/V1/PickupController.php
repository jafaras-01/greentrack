<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PickupAssignment;
use App\Models\PickupRequest;
use App\Models\PickupStatusHistory;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class PickupController extends Controller
{
    private const ALLOWED_TRANSITIONS = [
        PickupRequest::STATUS_PENDING => [PickupRequest::STATUS_APPROVED, PickupRequest::STATUS_ASSIGNED, PickupRequest::STATUS_CANCELLED, PickupRequest::STATUS_REJECTED],
        PickupRequest::STATUS_APPROVED => [PickupRequest::STATUS_ASSIGNED, PickupRequest::STATUS_CANCELLED],
        PickupRequest::STATUS_ASSIGNED => [PickupRequest::STATUS_ON_THE_WAY, PickupRequest::STATUS_CANCELLED],
        PickupRequest::STATUS_ON_THE_WAY => [PickupRequest::STATUS_COLLECTED],
        PickupRequest::STATUS_COLLECTED => [PickupRequest::STATUS_COMPLETED],
    ];

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = PickupRequest::with(['category', 'user:id,name,email', 'assignments.collector:id,name'])
            ->latest();

        if ($user->hasRole(Role::USER)) {
            $query->where('user_id', $user->id);
        } elseif ($user->hasRole(Role::COLLECTOR)) {
            $query->whereHas('assignments', fn ($q) => $q->where('collector_id', $user->id));
        }

        if ($request->filled('status')) {
            $query->where('status', strtoupper($request->string('status')));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('search')) {
            $query->where('pickup_address', 'ILIKE', '%' . trim($request->string('search')) . '%');
        }

        $pickups = $query->paginate(15);

        return response()->json([
            'success' => true,
            'message' => 'Pickups retrieved.',
            'data' => $pickups->items(),
            'meta' => [
                'current_page' => $pickups->currentPage(),
                'last_page' => $pickups->lastPage(),
                'per_page' => $pickups->perPage(),
                'total' => $pickups->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:waste_categories,id'],
            'estimated_weight' => ['required', 'numeric', 'gt:0', 'max:10000'],
            'pickup_address' => ['required', 'string', 'max:500'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'scheduled_at' => ['required', 'date', 'after:now'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $pickup = DB::transaction(function () use ($request, $validated) {
            $created = PickupRequest::create([
                'user_id' => $request->user()->id,
                'category_id' => $validated['category_id'],
                'estimated_weight' => $validated['estimated_weight'],
                'pickup_address' => $validated['pickup_address'],
                'latitude' => $validated['latitude'],
                'longitude' => $validated['longitude'],
                'scheduled_at' => $validated['scheduled_at'],
                'notes' => $validated['notes'] ?? null,
                'status' => PickupRequest::STATUS_PENDING,
            ]);

            PickupStatusHistory::create([
                'pickup_request_id' => $created->id,
                'changed_by' => $request->user()->id,
                'old_status' => null,
                'new_status' => PickupRequest::STATUS_PENDING,
                'notes' => 'Pickup request created.',
            ]);

            return $created->load('category');
        });

        return response()->json([
            'success' => true,
            'message' => 'Pickup request created.',
            'data' => $pickup,
            'meta' => null,
        ], Response::HTTP_CREATED);
    }

    public function update(Request $request, PickupRequest $pickup): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $pickup->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:waste_categories,id'],
            'estimated_weight' => ['required', 'numeric', 'gt:0', 'max:10000'],
            'pickup_address' => ['required', 'string', 'min:5', 'max:500'],
            'scheduled_at' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $pickup->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Pickup updated.',
            'data' => $pickup->fresh('category'),
            'meta' => null,
        ]);
    }

    public function destroy(Request $request, PickupRequest $pickup): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $pickup->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
        }

        $pickup->delete();

        return response()->json([
            'success' => true,
            'message' => 'Pickup deleted.',
            'data' => null,
            'meta' => null,
        ]);
    }

    public function cancel(Request $request, PickupRequest $pickup): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $pickup->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
        }

        if (!in_array($pickup->status, [PickupRequest::STATUS_PENDING, PickupRequest::STATUS_APPROVED], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Pickup tidak dapat dibatalkan pada status saat ini.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($pickup, $user, $validated) {
            $old = $pickup->status;
            $pickup->update(['status' => PickupRequest::STATUS_CANCELLED]);
            PickupStatusHistory::create([
                'pickup_request_id' => $pickup->id,
                'changed_by' => $user->id,
                'old_status' => $old,
                'new_status' => PickupRequest::STATUS_CANCELLED,
                'notes' => $validated['reason'],
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Pickup cancelled.',
            'data' => $pickup->fresh('category'),
            'meta' => null,
        ]);
    }

    public function assign(Request $request, PickupRequest $pickup): JsonResponse
    {
        $validated = $request->validate([
            'collector_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        DB::transaction(function () use ($pickup, $request, $validated) {
            $old = $pickup->status;
            PickupAssignment::create([
                'pickup_request_id' => $pickup->id,
                'collector_id' => $validated['collector_id'],
                'assigned_by' => $request->user()->id,
                'assigned_at' => now(),
                'assignment_status' => 'ASSIGNED',
            ]);

            $pickup->update(['status' => PickupRequest::STATUS_ASSIGNED]);

            PickupStatusHistory::create([
                'pickup_request_id' => $pickup->id,
                'changed_by' => $request->user()->id,
                'old_status' => $old,
                'new_status' => PickupRequest::STATUS_ASSIGNED,
                'notes' => 'Collector assigned.',
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Collector assigned.',
            'data' => $pickup->fresh(['category', 'assignments.collector:id,name']),
            'meta' => null,
        ]);
    }

    public function updateStatus(Request $request, PickupRequest $pickup): JsonResponse
    {
        $user = $request->user();
        $isAssignedCollector = $pickup->assignments()->where('collector_id', $user->id)->exists();

        if (!$user->hasRole(Role::ADMIN) && !$isAssignedCollector) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'status' => ['required', 'string'],
            'actual_weight' => ['nullable', 'numeric', 'gt:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $nextStatus = strtoupper($validated['status']);
        $allowed = self::ALLOWED_TRANSITIONS[$pickup->status] ?? [];
        if (!in_array($nextStatus, $allowed, true)) {
            return response()->json([
                'success' => false,
                'message' => "Transisi status dari {$pickup->status} ke {$nextStatus} tidak diizinkan.",
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $actualWeight = $validated['actual_weight'] ?? $pickup->actual_weight;
        if ($nextStatus === PickupRequest::STATUS_COMPLETED && (!$actualWeight || !$pickup->evidence_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Berat aktual dan bukti pengambilan wajib diisi sebelum status COMPLETED.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        DB::transaction(function () use ($pickup, $user, $nextStatus, $actualWeight, $validated) {
            $old = $pickup->status;
            $pickup->update([
                'status' => $nextStatus,
                'actual_weight' => $actualWeight,
                'completed_at' => $nextStatus === PickupRequest::STATUS_COMPLETED ? now() : $pickup->completed_at,
            ]);

            PickupStatusHistory::create([
                'pickup_request_id' => $pickup->id,
                'changed_by' => $user->id,
                'old_status' => $old,
                'new_status' => $nextStatus,
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Pickup status updated.',
            'data' => $pickup->fresh(['category', 'assignments.collector:id,name']),
            'meta' => null,
        ]);
    }

    public function uploadEvidence(Request $request, PickupRequest $pickup): JsonResponse
    {
        $request->validate([
            'evidence' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $disk = config('filesystems.default', 'public');
        $storedPath = $request->file('evidence')->store('greentrack/pickup-evidence', $disk);
        $url = Storage::disk($disk)->url($storedPath);

        $pickup->update(['evidence_path' => $url]);

        return response()->json([
            'success' => true,
            'message' => 'Pickup evidence uploaded.',
            'data' => $pickup->fresh(),
            'meta' => null,
        ]);
    }
}
