<?php

namespace App\Support;

use App\Models\User;

class ApiToken
{
    public static function issue(User $user): string
    {
        $payload = base64_encode(json_encode([
            'uid' => $user->id,
            'role' => $user->role?->name ?? 'USER',
            'exp' => time() + (7 * 86400),
        ], JSON_THROW_ON_ERROR));

        $sig = hash_hmac('sha256', $payload, (string) config('app.key'));

        return "{$payload}.{$sig}";
    }

    public static function verify(?string $token): ?int
    {
        if (!$token || !str_contains($token, '.')) {
            return null;
        }

        [$payload, $sig] = explode('.', $token, 2);
        $expected = hash_hmac('sha256', $payload, (string) config('app.key'));

        if (!hash_equals($expected, $sig)) {
            return null;
        }

        $decoded = base64_decode($payload, true);
        if ($decoded === false) {
            return null;
        }

        $data = json_decode($decoded, true);
        if (!is_array($data) || empty($data['uid'])) {
            return null;
        }

        if (!empty($data['exp']) && time() > (int) $data['exp']) {
            return null;
        }

        return (int) $data['uid'];
    }
}
