<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Screening extends Model
{
    protected $table = 'screenings';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'filled_by', 'source', 'answers', 'scores', 'overall_score',
        'category', 'recommendation', 'flags', 'follow_up_status', 'follow_up_notes', 'assessed_at', 'kind', 'next_due_at'];
    protected $casts = ['answers' => 'array', 'scores' => 'array', 'flags' => 'array', 'assessed_at' => 'date:Y-m-d', 'next_due_at' => 'date:Y-m-d'];
    protected $appends = ['priority', 'kind_label'];
    public const KIND_LABELS = ['asesmen_awal' => 'Asesmen Awal', 'skrining_ulang' => 'Skrining Ulang'];
    public function getKindLabelAttribute(): string { return self::KIND_LABELS[$this->kind] ?? 'Skrining Ulang'; }

    public const PILLARS = ['wal_aafiyah', 'bilbarokah', 'fii_amanillah', 'al_mabrur'];
    public const PRIORITY_LABELS = [1 => 'Prioritas 1 — Segera', 2 => 'Prioritas 2 — Tinggi',
        3 => 'Prioritas 3 — Sedang', 4 => 'Prioritas 4 — Rutin'];

    /** Skala prioritas pelayanan dari skor pilar: <55 Segera, 55–69 Tinggi, 70–79 Sedang, ≥80 Rutin. */
    public static function levelForScore(int $score): int
    {
        return $score < 55 ? 1 : ($score < 70 ? 2 : ($score < 80 ? 3 : 4));
    }

    /**
     * Prioritas pelayanan keseluruhan mengikuti pilar terendah;
     * tanda bahaya kesehatan (flag segera_kesehatan) memaksa Prioritas 1.
     */
    public function getPriorityAttribute(): array
    {
        $scores = $this->scores ?: [];
        $danger = in_array('segera_kesehatan', $this->flags ?: [], true);
        $perPillar = [];
        foreach (self::PILLARS as $pillar) {
            $score = isset($scores[$pillar]) ? (int) $scores[$pillar] : null;
            $level = $score === null ? null : self::levelForScore($score);
            if ($pillar === 'wal_aafiyah' && $danger) $level = 1;
            $perPillar[$pillar] = ['score' => $score, 'level' => $level,
                'label' => $level ? self::PRIORITY_LABELS[$level] : null];
        }
        $levels = array_filter(array_column($perPillar, 'level'));
        $level = $danger ? 1 : ($levels ? min($levels) : 4);
        $lowestPillars = array_keys(array_filter($perPillar, fn ($p) => $p['level'] === $level));
        return [
            'level' => $level,
            'label' => self::PRIORITY_LABELS[$level],
            'danger' => $danger,
            'lowest_score' => $scores ? min(array_map('intval', $scores)) : null,
            'lowest_pillars' => $lowestPillars,
            'per_pillar' => $perPillar,
        ];
    }

    public function member() { return $this->belongsTo(Member::class); }
    public function filler() { return $this->belongsTo(User::class, 'filled_by'); }
}
