<?php

namespace App\Modules\Auth\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/** Profil akun sendiri: ubah nama/WhatsApp dan ganti password. Email login terkunci. */
class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'whatsapp' => 'nullable|string',
            'birth_date' => 'sometimes|nullable|date|before_or_equal:today',
        ]);
        $birthDate = $data['birth_date'] ?? null;
        unset($data['birth_date']);
        $request->user()->update($data);
        if ($request->has('birth_date') && $request->user()->member) {
            $request->user()->member->update(['birth_date' => $birthDate]);
        }
        return response()->json(['message' => 'Profil tersimpan.']);
    }

    public function password(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);
        abort_unless(Hash::check($data['current_password'], $request->user()->password),
            422, 'Password saat ini tidak sesuai.');
        $request->user()->update(['password' => $data['password']]);
        $request->user()->tokens()->where('id', '!=', $request->user()->currentAccessToken()?->id)->delete();
        return response()->json(['message' => 'Password diganti. Sesi lain diakhiri.']);
    }
}
