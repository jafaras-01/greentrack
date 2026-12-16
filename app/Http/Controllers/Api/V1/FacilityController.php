<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class FacilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Facility::with('wasteCategories')->latest();

        if ($request->filled('type')) {
            $query->where('type', strtoupper($request->string('type')));
        }

        if ($request->filled('search')) {
            $term = '%' . trim($request->string('search')) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'LIKE', $term)
                    ->orWhere('address', 'LIKE', $term);
            });
        }

        $facilities = $query->paginate(50);

        return response()->json([
            'success' => true,
            'message' => 'Facilities retrieved.',
            'data' => $facilities->items(),
            'meta' => [
                'current_page' => $facilities->currentPage(),
                'last_page' => $facilities->lastPage(),
                'total' => $facilities->total(),
            ],
        ]);
    }

    public function show(Facility $facility): JsonResponse
    {
        $facility->load('wasteCategories');

        return response()->json([
            'success' => true,
            'message' => 'Facility detail retrieved.',
            'data' => $facility,
            'meta' => null,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:200'],
            'type' => ['required', 'in:BANK_SAMPAH,TPS,TPS_3R,RECYCLING_CENTER,COMPOSTING_CENTER'],
            'address' => ['required', 'string', 'min:5', 'max:500'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'phone' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:1000'],
            'category_ids' => ['nullable', 'array'],
            'category_ids.*' => ['integer', 'exists:waste_categories,id'],
        ]);

        $facility = Facility::create([
            'owner_user_id' => $request->user()->id,
            'name' => $validated['name'],
            'type' => $validated['type'],
            'address' => $validated['address'],
            'latitude' => $validated['latitude'],
            'longitude' => $validated['longitude'],
            'phone' => $validated['phone'] ?? null,
            'description' => $validated['description'] ?? null,
            'operational_status' => 'ACTIVE',
            'verification_status' => 'VERIFIED',
        ]);

        if (!empty($validated['category_ids'])) {
            $facility->wasteCategories()->sync($validated['category_ids']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Fasilitas berhasil ditambahkan.',
            'data' => $facility->load('wasteCategories'),
            'meta' => null,
        ], Response::HTTP_CREATED);
    }

    public function update(Request $request, Facility $facility): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:200'],
            'type' => ['required', 'in:BANK_SAMPAH,TPS,TPS_3R,RECYCLING_CENTER,COMPOSTING_CENTER'],
            'address' => ['required', 'string', 'min:5', 'max:500'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'phone' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $facility->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Fasilitas berhasil diperbarui.',
            'data' => $facility->fresh('wasteCategories'),
            'meta' => null,
        ]);
    }

    public function destroy(Facility $facility): JsonResponse
    {
        $facility->delete();

        return response()->json([
            'success' => true,
            'message' => 'Fasilitas berhasil dihapus.',
            'data' => null,
            'meta' => null,
        ]);
    }
}
