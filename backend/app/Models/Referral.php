<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Referral extends Model
{
    protected $table = 'referrals';
    protected $guarded = ['id'];
    protected $fillable = ['member_id', 'partner_id', 'parent_referral_id', 'origin', 'reason_category', 'referred_at', 'scheduled_at', 'status', 'result', 'pic'];
    protected $casts = ['referred_at' => 'date', 'scheduled_at' => 'datetime'];
    public function member() { return $this->belongsTo(Member::class); }
    public function partner() { return $this->belongsTo(Partner::class); }
}
