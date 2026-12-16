<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\WasteReport;
use App\Services\RewardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class WasteReportController extends Controller
{
    public function __construct(
        private readonly RewardService $rewardService
    ) {}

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
            $query->where('description', 'LIKE', '%' . trim($request->string('search')) . '%');
        }

        $reports = $query->paginate(50);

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
        if ($request->user()->hasRole(Role::ADMIN)) {
            return response()->json([
                'success' => false,
                'message' => 'Administrator hanya bertugas memverifikasi laporan warga.',
            ], Response::HTTP_FORBIDDEN);
        }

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
            $file = $request->file('image');
            $imagePath = 'uploaded://' . $file->getClientOriginalName();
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
            'message' => 'Laporan sampah berhasil dibuat.',
            'data' => $report,
            'meta' => null,
        ], Response::HTTP_CREATED);
    }

    public function show(Request $request, WasteReport $wasteReport): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $wasteReport->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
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
            'message' => 'Laporan sampah berhasil diperbarui.',
            'data' => $wasteReport,
            'meta' => null,
        ]);
    }

    public function destroy(Request $request, WasteReport $wasteReport): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole(Role::ADMIN) && $wasteReport->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
        }

        $wasteReport->delete();

        return response()->json([
            'success' => true,
            'message' => 'Laporan sampah berhasil dihapus.',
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

        if ($validated['status'] === WasteReport::STATUS_VERIFIED) {
            $this->rewardService->awardPoints(
                $wasteReport->user_id,
                'REPORT_VERIFIED',
                'waste_report',
                $wasteReport->id,
                RewardService::POINTS_REPORT_VERIFIED,
                "Verifikasi laporan sampah #{$wasteReport->id} ({$wasteReport->estimated_weight} kg)"
            );
        }

        $wasteReport->load(['category', 'user:id,name,email', 'verifier:id,name']);

        return response()->json([
            'success' => true,
            'message' => 'Status verifikasi laporan diperbarui.',
            'data' => $wasteReport,
            'meta' => null,
        ]);
    }
}
