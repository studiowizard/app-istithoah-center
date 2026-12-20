<?php

namespace App\Modules\Pimpinan\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Member;
use App\Models\Partner;
use App\Models\Referral;
use App\Models\Rombongan;
use Illuminate\Http\JsonResponse;

/** Ringkasan agregat Pimpinan & Mitra Lintas Sektor (tanpa detail member). */
class SummaryController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'members' => Member::count(),
            'rombongan' => Rombongan::count(),
            'belum_berombongan' => Member::whereNull('rombongan_id')->count(),
            'risiko' => Member::selectRaw('risk_level, count(*) as total')
                ->groupBy('risk_level')->pluck('total', 'risk_level'),
            'estimasi_berangkat' => Member::whereNotNull('estimated_departure_year')
                ->selectRaw('estimated_departure_year, count(*) as total')
                ->groupBy('estimated_departure_year')->pluck('total', 'estimated_departure_year'),
            'mitra_per_tingkat' => Partner::selectRaw('tier, count(*) as total')
                ->groupBy('tier')->pluck('total', 'tier'),
            'rujukan_belum_selesai' => Referral::whereNotIn('status', ['selesai', 'batal'])->count(),
            'tagihan' => [
                'total' => (int) Invoice::sum('total'),
                'lunas' => (int) Invoice::where('status', 'lunas')->sum('total'),
                'belum_dibayar' => (int) Invoice::where('status', '!=', 'lunas')->sum('total'),
            ],
        ]]);
    }
}
