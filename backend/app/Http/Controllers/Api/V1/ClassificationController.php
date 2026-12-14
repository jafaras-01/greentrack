<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\WasteCategory;
use App\Models\WasteClassification;
use App\Services\AiClassificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class ClassificationController extends Controller
{
    public function __construct(
        private readonly AiClassificationService $aiService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $items = WasteClassification::with(['predictedCategory', 'correctedCategory'])
            ->where('user_id', $request->user()->id)
            ->latest('created_at')
            ->paginate(15);

        return response()->json([
            'success' => true,
            'message' => 'Classification history retrieved.',
            'data' => $items->items(),
            'meta' => [
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
                'per_page' => $items->perPage(),
                'total' => $items->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $disk = config('filesystems.default', 'public');
        $storedPath = $request->file('image')->store('greentrack/classifications', $disk);
        $imageUrl = Storage::disk($disk)->url($storedPath);

        try {
            $prediction = $this->aiService->predict($imageUrl);
            $category = WasteCategory::where('code', strtoupper($prediction['category']))->first();

            $classification = WasteClassification::create([
                'user_id' => $request->user()->id,
                'image_path' => $imageUrl,
                'predicted_category_id' => $category?->id,
                'confidence_score' => $prediction['confidence'],
                'model_version' => $prediction['model_version'],
                'classification_status' => 'COMPLETED',
            ]);

            $classification->load(['predictedCategory', 'correctedCategory']);

            return response()->json([
                'success' => true,
                'message' => 'Classification completed.',
                'data' => $classification,
                'meta' => null,
            ], Response::HTTP_CREATED);
        } catch (\RuntimeException $e) {
            // Keep uploaded image record with FAILED status so user can manually select category
            $classification = WasteClassification::create([
                'user_id' => $request->user()->id,
                'image_path' => $imageUrl,
                'classification_status' => 'FAILED',
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => $classification,
                'meta' => null,
            ], Response::HTTP_SERVICE_UNAVAILABLE);
        }
    }

    public function correction(Request $request, WasteClassification $classification): JsonResponse
    {
        if ($classification->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'corrected_category_id' => ['required', 'integer', 'exists:waste_categories,id'],
        ]);

        $classification->update([
            'corrected_category_id' => $validated['corrected_category_id'],
            'classification_status' => 'CORRECTED',
        ]);

        $classification->load(['predictedCategory', 'correctedCategory']);

        return response()->json([
            'success' => true,
            'message' => 'Classification category updated.',
            'data' => $classification,
            'meta' => null,
        ]);
    }

    public function destroy(Request $request, WasteClassification $classification): JsonResponse
    {
        if ($classification->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden.',
            ], Response::HTTP_FORBIDDEN);
        }

        $classification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Classification history deleted.',
            'data' => null,
            'meta' => null,
        ]);
    }
}
