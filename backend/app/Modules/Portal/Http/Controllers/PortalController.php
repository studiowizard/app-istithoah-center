<?php

namespace App\Modules\Portal\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\ClassSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Portal Member: hanya data dirinya. */
class PortalController extends Controller
{
    private function member(Request $request)
    {
        abort_unless($request->user()->member, 404, 'Akun belum terhubung ke data member.');
        return $request->user()->member->load('rombongan');
    }

    public function beranda(Request $request): JsonResponse
    {
        $member = $this->member($request);
        return response()->json(['data' => [
            'member' => $member,
            'jadwal_terdekat' => ClassSession::where('starts_at', '>=', now())
                ->orderBy('starts_at')->limit(5)->get(),
            'tagihan_belum_lunas' => $member->invoices()->where('status', '!=', 'lunas')->count(),
            'screening_terakhir' => $member->screenings()->latest('id')->first(),
            'screening_cycle' => $member->load('screenings')->screening_cycle,
        ]]);
    }

    public function jadwal(Request $request): JsonResponse
    {
        $this->member($request);
        return response()->json(['data' => ClassSession::where('starts_at', '>=', now()->subDay())
            ->orderBy('starts_at')->limit(50)->get()]);
    }

    public function rapor(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->member($request)->reportCards()->latest('id')->get()]);
    }

    public function kartu(Request $request): JsonResponse
    {
        $m = $this->member($request);
        return response()->json(['data' => [
            'name' => $m->name, 'member_number' => $m->member_number,
            'rombongan' => $m->rombongan?->name, 'card_status' => $m->card_status,
            'card_valid_until' => $m->card_valid_until,
            'portion_number' => $m->portion_number, 'whatsapp' => $m->whatsapp,
            'photo_path' => $m->photo_path, 'blood_type' => $m->blood_type,
            'birth_date' => $m->birth_date?->format('Y-m-d'), 'age' => $m->age,
        ]]);
    }

    public function tagihan(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->member($request)->invoices()->latest('id')->get()]);
    }
}
