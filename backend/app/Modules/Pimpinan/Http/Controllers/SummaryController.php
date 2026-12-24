<?php

namespace App\Modules\Pimpinan\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Member;
use App\Models\Partner;
use App\Models\Referral;
use App\Models\Rombongan;
use App\Models\Screening;
use Illuminate\Http\JsonResponse;

/** Ringkasan agregat Pimpinan & Mitra Lintas Sektor (tanpa detail member). */
class SummaryController extends Controller
{
    public function __invoke(): JsonResponse
    {
        // Rekap skala prioritas pelayanan dari screening terakhir tiap member.
        $members = Member::with('latestScreening')->get();
        $prioritas = ['1' => 0, '2' => 0, '3' => 0, '4' => 0, 'belum_screening' => 0];
        $prioritasPerPilar = [];
        foreach (Screening::PILLARS as $pillar) $prioritasPerPilar[$pillar] = ['1' => 0, '2' => 0, '3' => 0, '4' => 0];
        foreach ($members as $member) {
            $priority = $member->service_priority;
            if (! $priority) { $prioritas['belum_screening']++; continue; }
            $prioritas[(string) $priority['level']]++;
            foreach (Screening::PILLARS as $pillar) {
                $level = $priority['per_pillar'][$pillar]['level'] ?? null;
                if ($level) $prioritasPerPilar[$pillar][(string) $level]++;
            }
        }
        return response()->json(['data' => [
            'prioritas' => $prioritas,
            'prioritas_per_pilar' => $prioritasPerPilar,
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
