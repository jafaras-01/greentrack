<?php

namespace App\Services;

use App\Models\PointTransaction;

class RewardService
{
    public const POINTS_PICKUP_COMPLETED = 20;
    public const POINTS_DEPOSIT_VERIFIED = 15;
    public const POINTS_REPORT_VERIFIED = 5;

    /**
     * Award points idempotently using the unique (user_id, transaction_type, reference_type, reference_id) constraint.
     */
    public function awardPoints(
        int $userId,
        string $transactionType,
        string $referenceType,
        int $referenceId,
        int $points,
        ?string $description = null
    ): PointTransaction {
        return PointTransaction::firstOrCreate(
            [
                'user_id' => $userId,
                'transaction_type' => $transactionType,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
            ],
            [
                'points' => $points,
                'description' => $description,
            ]
        );
    }
}
