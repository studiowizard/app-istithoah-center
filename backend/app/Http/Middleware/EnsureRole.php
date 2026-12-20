<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Batasi endpoint untuk peran tertentu: ->middleware('role:super_admin,wali_kelas') */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        if (! $user || ! $user->is_active) {
            abort(403, 'Akun tidak aktif.');
        }
        if ($roles && ! $user->hasRole(...$roles)) {
            abort(403, 'Peran Anda tidak berwenang mengakses data ini.');
        }
        return $next($request);
    }
}
