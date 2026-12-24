<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    protected $table = 'members';
    protected $guarded = ['id'];
    protected $hidden = ['service_package'];
    protected $fillable = ['member_number', 'name', 'portion_number', 'whatsapp', 'email', 'kecamatan', 'kbihu', 'risk_level', 'estimated_departure_year', 'rombongan_id', 'photo_path', 'card_status', 'card_valid_until', 'status', 'old_group', 'blood_type', 'emergency_contact', 'notes', 'birth_date'];
    protected $casts = ['birth_date' => 'date:Y-m-d'];
    protected $appends = ['age', 'service_priority', 'priority_level', 'screening_cycle'];
    /** Umur terhitung dari tanggal lahir; null bila belum diisi. */
    public function getAgeAttribute(): ?int { return $this->birth_date?->age; }
    public function rombongan() { return $this->belongsTo(Rombongan::class); }
    public function user() { return $this->hasOne(User::class); }
    public function reportCards() { return $this->hasMany(ReportCard::class); }
    public function invoices() { return $this->hasMany(Invoice::class); }
    public function screenings() { return $this->hasMany(Screening::class); }
    public function latestScreening() { return $this->hasOne(Screening::class)->latestOfMany('id'); }
    /** Skala prioritas pelayanan dari screening terakhir; null bila belum screening. */
    public function getServicePriorityAttribute(): ?array
    {
        $screening = $this->relationLoaded('latestScreening')
            ? $this->getRelation('latestScreening')
            : $this->latestScreening()->first();
        if (! $screening) return null;
        return $screening->priority + ['screening_id' => $screening->id,
            'assessed_at' => $screening->assessed_at?->format('Y-m-d'),
            'category' => $screening->category, 'scores' => $screening->scores,
            'overall_score' => $screening->overall_score];
    }
    /**
     * Siklus skrining: skrining pertama = asesmen awal, skrining ulang
     * dijadwalkan otomatis 6 bulan setelah skrining terakhir.
     * Status: belum_asesmen_awal | terjadwal | jatuh_tempo (<=30 hari) | terlambat.
     * comparison: asesmen awal vs skrining ulang terakhir (null bila baru sekali).
     */
    public function getScreeningCycleAttribute(): array
    {
        $list = $this->relationLoaded('screenings')
            ? $this->getRelation('screenings')->sortBy('id')->values()
            : $this->screenings()->orderBy('id')->get();
        if ($list->isEmpty()) {
            return ['status' => 'belum_asesmen_awal', 'label' => 'Belum Asesmen Awal', 'count' => 0,
                'initial_at' => null, 'latest_at' => null, 'latest_kind' => null, 'next_due_at' => null,
                'days_remaining' => null, 'comparison' => null];
        }
        $first = $list->first(); $latest = $list->last();
        $latestAt = $latest->assessed_at ?: $latest->created_at;
        $nextDue = $latest->next_due_at ?: $latestAt->copy()->addMonths(6);
        $days = (int) now()->startOfDay()->diffInDays($nextDue->copy()->startOfDay(), false);
        [$status, $label] = $days < 0 ? ['terlambat', 'Terlambat Skrining Ulang']
            : ($days <= 30 ? ['jatuh_tempo', 'Jatuh Tempo ≤30 Hari'] : ['terjadwal', 'Terjadwal']);
        $comparison = null;
        if ($list->count() >= 2) {
            $perPillar = [];
            foreach (Screening::PILLARS as $pillar) {
                $awal = isset($first->scores[$pillar]) ? (int) $first->scores[$pillar] : null;
                $ulang = isset($latest->scores[$pillar]) ? (int) $latest->scores[$pillar] : null;
                $perPillar[$pillar] = ['initial' => $awal, 'latest' => $ulang,
                    'delta' => ($awal !== null && $ulang !== null) ? $ulang - $awal : null];
            }
            $pAwal = $first->priority; $pUlang = $latest->priority;
            $comparison = [
                'initial_at' => ($first->assessed_at ?: $first->created_at)->format('Y-m-d'),
                'latest_at' => $latestAt->format('Y-m-d'),
                'per_pillar' => $perPillar,
                'overall_initial' => (int) $first->overall_score, 'overall_latest' => (int) $latest->overall_score,
                'overall_delta' => (int) $latest->overall_score - (int) $first->overall_score,
                'priority_initial' => $pAwal['level'], 'priority_initial_label' => $pAwal['label'],
                'priority_latest' => $pUlang['level'], 'priority_latest_label' => $pUlang['label'],
                'priority_change' => $pUlang['level'] > $pAwal['level'] ? 'membaik'
                    : ($pUlang['level'] < $pAwal['level'] ? 'menurun' : 'tetap'),
            ];
        }
        return ['status' => $status, 'label' => $label, 'count' => $list->count(),
            'initial_at' => ($first->assessed_at ?: $first->created_at)->format('Y-m-d'),
            'latest_at' => $latestAt->format('Y-m-d'), 'latest_kind' => $latest->kind_label,
            'next_due_at' => $nextDue->format('Y-m-d'), 'days_remaining' => $days,
            'comparison' => $comparison];
    }
    /** 1–4 untuk filter/urut; 0 = belum screening. */
    public function getPriorityLevelAttribute(): int
    {
        return $this->service_priority['level'] ?? 0;
    }
}
