<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\WasteCategory;
use App\Models\WasteClassification;
use App\Services\AiClassificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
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
            ->paginate(30);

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

        $file = $request->file('image');
        $imageRef = 'uploaded://' . $file->getClientOriginalName();
        $seed = $file->getClientOriginalName() . ':' . $file->getSize();

        $prediction = $this->aiService->predict($seed);
        $category = WasteCategory::where('code', strtoupper($prediction['category']))->first();

        $classification = WasteClassification::create([
            'user_id' => $request->user()->id,
            'image_path' => $imageRef,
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
    }

    public function correction(Request $request, WasteClassification $classification): JsonResponse
    {
        if ($classification->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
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
            return response()->json(['success' => false, 'message' => 'Forbidden.'], Response::HTTP_FORBIDDEN);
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
