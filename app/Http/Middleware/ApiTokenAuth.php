<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Support\ApiToken;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearer = $request->bearerToken();
        $uid = ApiToken::verify($bearer);

        if (!$uid) {
            return response()->json([
                'success' => false,
                'message' => 'Sesi tidak valid. Silakan login kembali.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $user = User::with(['role', 'profile'])->find($uid);
        if (!$user || !$user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Akun tidak ditemukan atau tidak aktif.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        Auth::setUser($user);
        $request->setUserResolver(fn () => $user);

        return $next($request);
    }
}
