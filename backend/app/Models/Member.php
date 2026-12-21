<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    protected $table = 'members';
    protected $guarded = ['id'];
    protected $fillable = ['member_number', 'name', 'portion_number', 'whatsapp', 'email', 'kecamatan', 'kbihu', 'risk_level', 'estimated_departure_year', 'rombongan_id', 'photo_path', 'card_status', 'card_valid_until', 'status', 'old_group', 'blood_type', 'emergency_contact', 'notes', 'service_package'];
    public function rombongan() { return $this->belongsTo(Rombongan::class); }
    public function user() { return $this->hasOne(User::class); }
    public function reportCards() { return $this->hasMany(ReportCard::class); }
    public function invoices() { return $this->hasMany(Invoice::class); }
}
