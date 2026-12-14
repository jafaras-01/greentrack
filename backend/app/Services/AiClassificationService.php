<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class AiClassificationService
{
    /**
     * Call FastAPI POST /predict with service-to-service API key.
     *
     * @return array{category: string, confidence: float, model_version: string}
     */
    public function predict(string $imageUrl): array
    {
        $baseUrl = rtrim((string) env('AI_SERVICE_URL', 'http://localhost:8001'), '/');
        $apiKey = (string) env('AI_SERVICE_API_KEY', 'change-me-service-secret');
        $timeout = (int) env('AI_SERVICE_TIMEOUT', 15);

        try {
            $response = Http::timeout($timeout)
                ->withHeaders(['X-API-Key' => $apiKey])
                ->post("{$baseUrl}/predict", [
                    'image_url' => $imageUrl,
                ]);

            if (!$response->successful()) {
                Log::warning('AI Classification Service returned error', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                throw new RuntimeException('Layanan AI sedang tidak dapat memproses gambar.');
            }

            $prediction = $response->json('prediction');
            if (!is_array($prediction) || empty($prediction['category'])) {
                throw new RuntimeException('Respons layanan AI tidak valid.');
            }

            return [
                'category' => (string) $prediction['category'],
                'confidence' => (float) ($prediction['confidence'] ?? 0),
                'model_version' => (string) ($prediction['model_version'] ?? 'unknown'),
            ];
        } catch (\Throwable $e) {
            Log::error('AI Classification Service request failed', [
                'message' => $e->getMessage(),
            ]);
            throw new RuntimeException(
                'Klasifikasi AI sedang tidak tersedia. Anda tetap dapat memilih kategori secara manual.'
            );
        }
    }
}
