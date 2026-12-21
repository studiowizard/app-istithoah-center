<?php

namespace App\Modules\Mitra\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\Partner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PartnerController extends CrudController
{
    protected string $model = Partner::class;
    protected array $rules = ['name'=>'required|string','tier'=>'required|in:rs,klinik,praktek_dokter','address'=>'nullable|string','kecamatan'=>'nullable|string','pic'=>'nullable|string','phone'=>'nullable|string','services'=>'nullable|string','service_hours'=>'nullable|string','cooperation_status'=>'nullable|in:calon,pembahasan,aktif,nonaktif','notes'=>'nullable|string'];
    protected array $with = [];

    /** Profil mitra milik akun Mitra Fasyankes yang login. */
    public function profilSaya(Request $request): JsonResponse
    {
        abort_unless($request->user()->partner, 404, 'Akun belum terhubung ke mitra fasyankes.');
        return response()->json(['data' => $request->user()->partner]);
    }

    public function updateProfilSaya(Request $request): JsonResponse
    {
        abort_unless($request->user()->partner, 404, 'Akun belum terhubung ke mitra fasyankes.');
        $data = $request->validate(['pic'=>'nullable|string','phone'=>'nullable|string','service_hours'=>'nullable|string','services'=>'nullable|string']);
        $request->user()->partner->update($data);
        return response()->json(['data' => $request->user()->partner->fresh()]);
    }
}
