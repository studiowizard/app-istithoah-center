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
    protected $appends = ['age', 'service_priority', 'priority_level'];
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
    /** 1–4 untuk filter/urut; 0 = belum screening. */
    public function getPriorityLevelAttribute(): int
    {
        return $this->service_priority['level'] ?? 0;
    }
}
