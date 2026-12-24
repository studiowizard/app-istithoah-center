<?php

namespace App\Modules\Auth\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\OtpCode;
use App\Models\User;
use App\Modules\Notifikasi\StarsenderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email', 'password' => 'required|string',
            'device_name' => 'nullable|string',
        ]);
        $user = User::where('email', $data['email'])->first();
        if (! $user || ! $user->is_active || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Email atau password tidak sesuai.'], 422);
        }
        return response()->json([
            'token' => $user->createToken($data['device_name'] ?? 'api')->plainTextToken,
            'user' => $this->present($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Sampai jumpa.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->present($request->user())]);
    }

    /** OTP WhatsApp via Starsender (modular). */
    public function requestOtp(Request $request, StarsenderService $wa): JsonResponse
    {
        $data = $request->validate(['whatsapp' => 'required|string']);
        $user = User::where('whatsapp', $data['whatsapp'])->where('is_active', true)->first();
        abort_unless($user, 422, 'Nomor WhatsApp tidak terdaftar.');
        $code = (string) random_int(100000, 999999);
        OtpCode::create([
            'whatsapp' => $data['whatsapp'], 'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(5),
        ]);
        $wa->sendText($data['whatsapp'], "Kode masuk Istithoah Center: {$code} (berlaku 5 menit).");
        return response()->json(['message' => 'Kode OTP dikirim via WhatsApp.']);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $data = $request->validate(['whatsapp' => 'required|string', 'code' => 'required|string']);
        $otp = OtpCode::where('whatsapp', $data['whatsapp'])->whereNull('consumed_at')
            ->where('expires_at', '>', now())->latest()->first();
        if (! $otp || ! Hash::check($data['code'], $otp->code_hash)) {
            return response()->json(['message' => 'Kode OTP tidak sesuai atau kedaluwarsa.'], 422);
        }
        $otp->update(['consumed_at' => now()]);
        $user = User::where('whatsapp', $data['whatsapp'])->where('is_active', true)->firstOrFail();
        return response()->json([
            'token' => $user->createToken('whatsapp-otp')->plainTextToken,
            'user' => $this->present($user),
        ]);
    }

    /** SSO Google modular: aktif hanya bila GOOGLE_CLIENT_ID diisi. */
    public function google(Request $request): JsonResponse
    {
        abort_unless(config('istithoah.google.client_id'), 503, 'SSO Google belum diaktifkan.');
        $data = $request->validate(['id_token' => 'required|string']);
        $info = Http::get('https://oauth2.googleapis.com/tokeninfo', ['id_token' => $data['id_token']])
            ->throw()->json();
        abort_unless(($info['aud'] ?? null) === config('istithoah.google.client_id'), 422, 'Token Google tidak valid.');
        $user = User::where('email', $info['email'] ?? '')->where('is_active', true)->first();
        abort_unless($user, 403, 'Email Google belum terdaftar sebagai pengguna.');
        return response()->json([
            'token' => $user->createToken('google-sso')->plainTextToken,
            'user' => $this->present($user),
        ]);
    }

    private function present(User $user): array
    {
        return [
            'id' => $user->id, 'name' => $user->name, 'email' => $user->email,
            'role' => $user->role->value, 'role_label' => $user->role->label(),
            'whatsapp' => $user->whatsapp, 'member_id' => $user->member_id,
            'partner_id' => $user->partner_id, 'institution' => $user->institution,
            'birth_date' => $user->member?->birth_date?->format('Y-m-d'), 'age' => $user->member?->age,
        ];
    }
}
