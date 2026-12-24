<?php

namespace App\Modules\Screening\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\Screening;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Kuesioner Screening Awal 4 Pilar: 40 pertanyaan (10 per pilar), jawaban skor 0–3.
 * Skor pilar 0–100 dihitung server. Hasil pemetaan pembinaan, bukan diagnosis
 * dan bukan penetapan istitha'ah resmi (kewenangan pemerintah).
 */
class ScreeningController extends Controller
{
    private const PILLARS = ['wal_aafiyah', 'bilbarokah', 'fii_amanillah', 'al_mabrur'];
    private const PILLAR_LABELS = [
        'wal_aafiyah' => "WAL 'AAFIYAH", 'bilbarokah' => 'BILBAROKAH',
        'fii_amanillah' => 'FII AMANILLAH', 'al_mabrur' => 'AL MABRUR',
    ];

    public function index(Request $request): JsonResponse
    {
        $q = Screening::with(['member:id,name,member_number,rombongan_id', 'filler:id,name'])->latest('id');
        if ($request->query('member_id')) $q->where('member_id', (int) $request->query('member_id'));
        return response()->json(['data' => $q->paginate(100)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'member_id' => 'required|exists:members,id',
            'answers' => 'required|array|size:40',
            'answers.*' => 'required|integer|min:0|max:3',
            'assessed_at' => 'nullable|date',
        ]);
        return response()->json(['data' => $this->create($request, (int) $data['member_id'], $data['answers'], 'petugas', $data['assessed_at'] ?? null)->load('member')], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'follow_up_status' => 'sometimes|in:belum,dalam_proses,selesai',
            'follow_up_notes' => 'nullable|string',
        ]);
        $s = Screening::findOrFail($id);
        $s->update($data);
        return response()->json(['data' => $s->load('member')]);
    }

    public function destroy(int $id): JsonResponse
    {
        Screening::findOrFail($id)->delete();
        return response()->json(['message' => 'Hasil screening dihapus.']);
    }

    /** Portal Member: riwayat screening dirinya. */
    public function portalIndex(Request $request): JsonResponse
    {
        $member = $this->ownMember($request)->load('screenings');
        return response()->json(['data' => $member->screenings()->latest('id')->get(),
            'cycle' => $member->screening_cycle]);
    }

    /** Portal Member: mengisi kuesioner sendiri. */
    public function portalStore(Request $request): JsonResponse
    {
        $member = $this->ownMember($request);
        $data = $request->validate([
            'answers' => 'required|array|size:40',
            'answers.*' => 'required|integer|min:0|max:3',
        ]);
        return response()->json(['data' => $this->create($request, $member->id, $data['answers'], 'member', null)], 201);
    }

    private function ownMember(Request $request): Member
    {
        abort_unless($request->user()->member, 404, 'Akun belum terhubung ke data member.');
        return $request->user()->member;
    }

    private function create(Request $request, int $memberId, array $answers, string $source, ?string $assessedAt): Screening
    {
        $answers = array_values(array_map('intval', $answers));
        $scores = [];
        foreach (self::PILLARS as $i => $pillar) {
            $scores[$pillar] = (int) round(array_sum(array_slice($answers, $i * 10, 10)) / 30 * 100);
        }
        $overall = (int) round(array_sum($scores) / 4);
        $lowest = min($scores);
        $category = $lowest >= 80 ? 'siap' : ($lowest >= 55 ? 'perlu_pembinaan' : 'perlu_pendampingan_intensif');

        $flags = [];
        if ($scores['wal_aafiyah'] < 55) $flags[] = 'segera_kesehatan';
        elseif ($scores['wal_aafiyah'] < 80) $flags[] = 'perhatian_kesehatan';
        foreach (self::PILLARS as $pillar) {
            if ($scores[$pillar] < 55) $flags[] = 'intensif_'.$pillar;
        }

        $weak = array_keys(array_filter($scores, fn ($v) => $v < 80));
        $recommendation = $weak
            ? 'Fokus pembinaan: '.implode(', ', array_map(fn ($p) => self::PILLAR_LABELS[$p].' ('.$scores[$p].')', $weak))
                .'. Ikuti kelas pilar terkait'.($lowest < 55 ? ' dan kelas intensif/pendampingan khusus' : '')
                .($scores['wal_aafiyah'] < 55 ? '; konsultasi dokter/RS PMC sebelum kegiatan fisik berat' : '').'.'
            : 'Pertahankan kesiapan keempat pilar; lanjutkan simulasi terpadu dan evaluasi akhir.';

        $assessed = $assessedAt ? \Illuminate\Support\Carbon::parse($assessedAt) : now();
        $isFirst = ! Screening::where('member_id', $memberId)->exists();
        return Screening::create([
            'member_id' => $memberId,
            'filled_by' => $request->user()->id,
            'source' => $source,
            'answers' => $answers,
            'scores' => $scores,
            'overall_score' => $overall,
            'category' => $category,
            'recommendation' => $recommendation,
            'flags' => $flags,
            'follow_up_status' => 'belum',
            'assessed_at' => $assessed->toDateString(),
            // Skrining pertama = asesmen awal; berikutnya skrining ulang.
            'kind' => $isFirst ? 'asesmen_awal' : 'skrining_ulang',
            // Skrining ulang berikutnya otomatis +6 bulan.
            'next_due_at' => $assessed->copy()->addMonths(6)->toDateString(),
        ]);
    }
}
