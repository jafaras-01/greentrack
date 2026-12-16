<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\WasteReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class WasteReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = WasteReport::with(['category', 'user:id,name,email'])
            ->latest();

        if (!$user->hasRole(Role::ADMIN)) {
            $query->where('user_id', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('verification_status', strtoupper($request->string('status')));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        if ($request->filled('search')) {
            $query->where('description', 'ILIKE', '%' . trim($request->string('search')) . '%');
        }

        $reports = $query->paginate(15);

        return response()->json([
            'success' => true,
            'message' => 'Waste reports retrieved.',
            'data' => $reports->items(),
            'meta' => [
                'current_page' => $reports->currentPage(),
                'last_page' => $reports->lastPage(),
                'per_page' => $reports->perPage(),
                'total' => $reports->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:waste_categories,id'],
            'estimated_weight' => ['required', 'numeric', 'gt:0', 'max:10000'],
            'description' => ['nullable', 'string', 'max:1000'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $disk = config('filesystems.default', 'public');
            $storedPath = $request->file('image')->store('greentrack/waste-reports', $disk);
            $imagePath = Storage::disk($disk)->url($storedPath);
        }

        $report = WasteReport::create([
            'user_id' => $request->user()->id,
            'category_id' => $validated['category_id'],
            'estimated_weight' => $validated['estimated_weight'],
            'description' => $validated['description'] ?? null,
            'latitude' => $validated['latitude'] ?? null,
            'longitude' => $validated['longitude'] ?? null,
            'image_path' => $imagePath,
            'verification_status' => WasteReport::STATUS_PENDING,
        ]);

        $report->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Waste report created successfully.',
            'data' => $report,
            'meta' => null,
        ], Response::HTTP_CREATED);
    }

    public function show(Request $request, WasteReport $wasteReport): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $wasteReport->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden.',
            ], Response::HTTP_FORBIDDEN);
        }

        $wasteReport->load(['category', 'user:id,name,email', 'verifier:id,name']);

        return response()->json([
            'success' => true,
            'message' => 'Waste report retrieved.',
            'data' => $wasteReport,
            'meta' => null,
        ]);
    }

    public function update(Request $request, WasteReport $wasteReport): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $wasteReport->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
        }

        if (!$user->hasRole(Role::ADMIN) && $wasteReport->verification_status === WasteReport::STATUS_VERIFIED) {
            return response()->json([
                'success' => false,
                'message' => 'Laporan yang sudah diverifikasi tidak dapat diubah.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:waste_categories,id'],
            'estimated_weight' => ['required', 'numeric', 'gt:0', 'max:10000'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $wasteReport->update($validated);
        $wasteReport->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Waste report updated successfully.',
            'data' => $wasteReport,
            'meta' => null,
        ]);
    }

    public function destroy(Request $request, WasteReport $wasteReport): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $wasteReport->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden.',
            ], Response::HTTP_FORBIDDEN);
        }

        if ($wasteReport->verification_status === WasteReport::STATUS_VERIFIED && !$user->hasRole(Role::ADMIN)) {
            return response()->json([
                'success' => false,
                'message' => 'Verified reports cannot be deleted by user.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $wasteReport->delete();

        return response()->json([
            'success' => true,
            'message' => 'Waste report deleted.',
            'data' => null,
            'meta' => null,
        ]);
    }

    public function verify(Request $request, WasteReport $wasteReport): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:VERIFIED,REJECTED'],
        ]);

        $wasteReport->update([
            'verification_status' => $validated['status'],
            'verified_by' => $request->user()->id,
        ]);

        $wasteReport->load(['category', 'user:id,name,email', 'verifier:id,name']);

        return response()->json([
            'success' => true,
            'message' => 'Waste report verification updated.',
            'data' => $wasteReport,
            'meta' => null,
        ]);
    }
}
