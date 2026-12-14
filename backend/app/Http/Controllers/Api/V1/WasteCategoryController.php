<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\WasteCategory;
use Illuminate\Http\JsonResponse;

class WasteCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = WasteCategory::where('is_active', true)
            ->orderBy('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Waste categories retrieved.',
            'data' => $categories,
            'meta' => null,
        ]);
    }
}
