<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (!$user || !$user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated or inactive account.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        if (!empty($roles) && !$user->hasRole($roles)) {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: insufficient role permissions.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
